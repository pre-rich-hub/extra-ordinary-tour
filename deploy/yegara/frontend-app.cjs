// Startup file for the Next.js standalone server under CloudLinux Node.js
// Selector (LiteSpeed). Deployed as ~/extraordinary/frontend/start.cjs, with the
// Next standalone build in ./app (the selector manages node_modules in the app
// root, so the standalone node_modules must live one level down).
// Set before anything loads.
//
// The server reports 48 cores, and NPROC on the account counts threads, so the
// libuv pool is capped to keep the process small.
process.env.UV_THREADPOOL_SIZE = process.env.UV_THREADPOOL_SIZE || '2'
process.env.TOKIO_WORKER_THREADS = process.env.TOKIO_WORKER_THREADS || '2'
process.env.NODE_ENV = 'production'
// The host sets HOSTNAME to the machine name; Next.js would bind to it instead
// of the address LiteSpeed proxies to.
delete process.env.HOSTNAME

require('./app/server.js')
