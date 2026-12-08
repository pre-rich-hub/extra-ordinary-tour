# Extraordinary Ethiopia Tours

Public site and admin panel for https://extraordinaryethiopiatours.com.

| Folder | What it is |
|---|---|
| `frontend/` | Next.js 16 site and admin panel (see `frontend/README.md`) |
| `backend/` | Express + Prisma API (see `backend/README.md`) |
| `deploy/yegara/` | Startup files used on the production host |

## Production

Production runs on Yegara cPanel hosting (CloudLinux + LiteSpeed), not Vercel.
**Pushing to `main` does not deploy anything.** Follow the steps below to put a
change live.

| What | Where |
|---|---|
| Site | `https://extraordinaryethiopiatours.com` (canonical; `www` and `http` redirect here) |
| API | `https://api.extraordinaryethiopiatours.com` (the site proxies `/api/*` and `/assets/*` to it) |
| Server | `65.98.121.72`, cPanel user `extraordinaryeth` |
| Node | 22 (CloudLinux Node.js selector) |
| Database | Neon Postgres (external; the server connects directly on 5432) |
| Email | The backend sends through the server's local sendmail (`EMAIL_PROVIDER=sendmail`), so no mailbox password is stored. Alerts go to info@, which forwards to the client's phone mailbox. |
| SSL | cPanel AutoSSL (renews by itself) |

Layout on the server:

```
~/extraordinary/backend/          backend app root (Node.js selector app, domain api.)
    app.cjs                       startup file  (= deploy/yegara/backend-app.cjs)
    dist/                         compiled backend
    package.json, package-lock.json
    .env                          production secrets, chmod 600 (never commit)
~/extraordinary/frontend/         frontend app root (Node.js selector app, main domain)
    start.cjs                     startup file  (= deploy/yegara/frontend-app.cjs)
    package.json                  {"scripts":{"start":"node start.cjs"}}
    app/                          Next.js standalone build (server.js, .next, node_modules, public, .env.production)
~/nodevenv/extraordinary/backend/22/lib/node_modules/   backend node_modules (managed by the selector)
~/deploy-backups/                 backups of server files (never inside public_html)
public_html/.htaccess             redirects, security headers, Passenger block
```

### Host limits and quirks (read before deploying)

- **Build locally.** The account has 1 CPU, 2 GB RAM and a 100-thread limit
  (NPROC counts threads). It cannot build Next.js. Normal load is about 21
  threads; the startup files cap Prisma and libuv threads to keep it there.
- **Upload `.tar.gz`, never `.zip`.** The server's virus scanner rejects any
  zip containing JavaScript ("Sanesecurity.Foxhole.JS_Zip").
- **Uploads to this host are slow** (about 10 KB/s per connection from the
  developer's connection in December 2026). Split anything over a few MB into 2 MB chunks and upload them in
  parallel (see step 3). The repo is public, so the server can download
  `frontend/public` from GitHub itself instead of you uploading it.
- **`prisma generate` does not work on the server**, and the server has OpenSSL
  1.1 (no OpenSSL 3). The backend needs the `rhel-openssl-1.1.x` query engine.
- **Do not press "Run NPM Install" for the backend** in cPanel's Node.js page
  unless you redo step 2.4 afterwards: `@prisma/client`'s postinstall replaces
  the generated client with an empty stub, and the API stops working.
- Redirect and security-header rules live at the top of `public_html/.htaccess`.
  The old WordPress site is still on disk in `public_html`; `.htaccess` returns
  404 for every file that physically exists there (except `/.well-known/`).

## Redeploying

Always deploy what is on GitHub `main`, never an unpushed local folder.

```bash
git fetch origin
git clone --branch main git@github.com:pre-rich-hub/extra-ordinary-tour.git /tmp/eet && cd /tmp/eet
git log --oneline -1    # note this commit: it is what goes live
```

### 1. Frontend only (most content and design changes)

1. Build from a flat `npm install` copy, not the pnpm tree (pnpm breaks Next's
   file tracing in standalone mode):

   ```bash
   mkdir /tmp/fbuild && cd frontend && git ls-files | cpio -pdm /tmp/fbuild && cd /tmp/fbuild
   rm -f pnpm-lock.yaml pnpm-workspace.yaml
   npm install
   API_BASE_URL=https://api.extraordinaryethiopiatours.com NEXT_TELEMETRY_DISABLED=1 npx next build
   ```

2. Assemble the standalone folder:

   ```bash
   rm -rf /tmp/fship && cp -r .next/standalone /tmp/fship
   cp -r .next/static /tmp/fship/.next/static
   printf 'API_BASE_URL=https://api.extraordinaryethiopiatours.com\nNEXT_TELEMETRY_DISABLED=1\n' > /tmp/fship/.env.production
   ```

   Skip `public/` here if it did not change (the server keeps it, or fetches it
   from GitHub). Otherwise `cp -r public /tmp/fship/public`.

3. Test locally before uploading: `cd /tmp/fship && env -u HOSTNAME PORT=3311 node server.js`,
   then check `/en`, `/fr`, `/en/tours`, a tour page, `/sitemap.xml`,
   `/robots.txt` and a missing page (should be 404).

4. Package and upload as a new folder next to the live one:

   ```bash
   cd /tmp/fship && tar czf /tmp/fe-app.tar.gz server.js package.json .env.production node_modules .next
   split -b 2M -d -a 2 /tmp/fe-app.tar.gz /tmp/fe-app.part.
   sha256sum /tmp/fe-app.tar.gz
   ```

   Upload the parts to `~/extraordinary/upload-parts/` (cPanel File Manager, or
   UAPI `Fileman/upload_files`, several at a time). Then join, check and
   extract them on the server into `~/extraordinary/frontend/app-new`
   (Terminal, or a temporary script run through the Node.js selector, see
   below):

   ```bash
   cd ~/extraordinary/upload-parts && cat fe-app.part.* > fe-app.tar.gz
   sha256sum fe-app.tar.gz        # must match the local hash
   mkdir -p ../frontend/app-new && tar xzf fe-app.tar.gz -C ../frontend/app-new
   cp -r ../frontend/app/public ../frontend/app-new/public   # or fetch it from GitHub:
   # curl -sSL https://codeload.github.com/pre-rich-hub/extra-ordinary-tour/tar.gz/<commit> \
   #   | tar xz -C ../frontend/app-new/public --strip-components=3 --wildcards '*/frontend/public/*'
   ```

5. Swap and restart: rename `frontend/app` to `frontend/app-old` and
   `frontend/app-new` to `frontend/app`, then restart the frontend app (cPanel
   → Setup Node.js App → Restart). Check the live site, then delete `app-old`
   and `upload-parts`.

   Rollback: rename `app-old` back to `app` and restart.

### 2. Backend changes

1. Build:

   ```bash
   mkdir /tmp/bbuild && cp -r backend/{src,prisma,package.json,tsconfig.json} /tmp/bbuild && cd /tmp/bbuild
   jq 'del(.scripts.postinstall)' package.json > p && mv p package.json
   npm install --ignore-scripts
   npx prisma generate && npx tsc
   npm audit --omit=dev           # fix critical/high issues before shipping
   ```

2. Upload `dist/` as a `.tar.gz` to `~/extraordinary/backend/`, extract it
   there and delete the archive. Keep the server's `.env` and `app.cjs`.

3. Only if `package.json` dependencies changed: ship a `package.json` with just
   `name`, `version`, `type`, `"scripts": {"start": "node app.cjs"}` and
   `dependencies` (no `prisma`, no postinstall), plus a matching
   `package-lock.json`, then run NPM Install for the backend app.

4. After every NPM Install, or if `prisma/schema.prisma` changed, put the
   generated Prisma client back. It must go into the selector's node_modules,
   not the app folder:

   ```
   ~/nodevenv/extraordinary/backend/22/lib/node_modules/.prisma/client/
   ```

   Upload `/tmp/bbuild/node_modules/.prisma/client` without the
   `libquery_engine-*.so.node` files (as `.tar.gz`), then download the engine on
   the server instead of uploading 20 MB:

   ```bash
   H=$(jq -r .prisma.enginesVersion /tmp/bbuild/node_modules/@prisma/engines-version/package.json)
   # on the server, into the .prisma/client folder above:
   curl -sSL https://binaries.prisma.sh/all_commits/$H/rhel-openssl-1.1.x/libquery_engine.so.node.gz \
     | gunzip > libquery_engine-rhel-openssl-1.1.x.so.node
   sha256sum libquery_engine-rhel-openssl-1.1.x.so.node   # compare with the local file
   ```

   `app.cjs` points Prisma at this engine (Prisma misdetects the platform
   inside CageFS).

5. Restart the backend app and check
   `https://api.extraordinaryethiopiatours.com/health` and
   `https://extraordinaryethiopiatours.com/api/v1/tours?limit=1`.

6. Schema changes: run migrations from your machine against Neon
   (`DIRECT_URL`), not on the server.

### 3. After any deploy

- Load the homepage, a tour page, the contact form and the admin login.
- Check the thread count: cPanel → Resource Usage (NPROC) should stay well under 100.
- If NPROC is full and the site stops responding, add a temporary cron job
  `/usr/bin/pkill -u extraordinaryeth -f node`, wait a minute, then remove it.

## Running commands on the server without SSH

SSH is available on this account, but if you cannot use it, the Node.js
selector can run any `package.json` script in an app root. Log in to cPanel's
API (`POST https://cpanel.extraordinaryethiopiatours.com:2083/login/?login_only=1`
with `user` and `pass`, then use the returned `/cpsessNNNN` token), add a
temporary script to the backend's `package.json`, and call:

```
POST /cpsessNNNN/3rdparty/cloudlinux/cloudlinux-selector.cgi?cgiaction=sendRequest
  command=cloudlinux-selector
  method=run-script            (also: restart, install-modules)
  params[interpreter]=nodejs
  params[app-root]=extraordinary/backend
  params[script-name]=<script>
```

The output comes back base64-encoded in `data`. Remove the temporary script
afterwards. Keep cPanel API calls about 2 seconds apart (the host rate-limits
bursts), and log in again when a call returns 401 or an empty reply.

## Production environment variables

The backend `.env` on the server holds the real values; `backend/.env.example`
lists every key. Production-specific settings:

```
NODE_ENV=production
COOKIE_SECURE=true
FRONTEND_ORIGIN=https://extraordinaryethiopiatours.com,https://www.extraordinaryethiopiatours.com
DATABASE_URL=...&connection_limit=5
EMAIL_ENABLED=true
EMAIL_PROVIDER=sendmail
SMTP_FROM="Extraordinary Ethiopia Tours <info@extraordinaryethiopiatours.com>"
ADMIN_EMAIL=info@extraordinaryethiopiatours.com
STORAGE_DRIVER=database
ASSISTANT_ENABLED=false
```

No `PORT`: Passenger assigns it. Never put real values in `.env.example` or any
tracked file.
