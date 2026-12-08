// Startup file for the Express backend under CloudLinux Node.js Selector
// (LiteSpeed). The backend is ESM, and the selector loads startup files with
// require(), so this CJS file imports the compiled server.
//
// Thread caps come first: the server reports 48 cores and Prisma's engine
// otherwise starts a worker thread per core, which fills the account's NPROC.
process.env.TOKIO_WORKER_THREADS = process.env.TOKIO_WORKER_THREADS || '2'
process.env.UV_THREADPOOL_SIZE = process.env.UV_THREADPOOL_SIZE || '2'

// Inside CageFS Prisma misdetects the platform, so point it at the engine that
// matches the OpenSSL actually installed (the client ships all three).
const fs = require('fs')
const path = require('path')
if (!process.env.PRISMA_QUERY_ENGINE_LIBRARY) {
  const lib = ['/usr/lib64', '/lib64']
  const has = (name) => lib.some((dir) => fs.existsSync(path.join(dir, name)))
  const target = has('libssl.so.3')
    ? 'rhel-openssl-3.0.x'
    : has('libssl.so.1.1')
      ? 'rhel-openssl-1.1.x'
      : 'rhel-openssl-1.0.x'
  const engine = path.join(
    __dirname,
    'node_modules/.prisma/client',
    `libquery_engine-${target}.so.node`,
  )
  if (fs.existsSync(engine)) process.env.PRISMA_QUERY_ENGINE_LIBRARY = engine
}

import('./dist/server.js').catch((error) => {
  console.error('Backend failed to start:', error)
  process.exit(1)
})
