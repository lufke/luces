import { createReadStream, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), 'dist')
const port = Number(process.env.PORT) || 8080
const host = process.env.HOST || '0.0.0.0'
const bridgeTarget = (process.env.BRIDGE_TARGET || 'http://127.0.0.1:8765').replace(/\/$/, '')

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.map': 'application/json; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
}

const send = (res, status, body, headers = {}) => {
    res.writeHead(status, headers)
    res.end(body)
}

const proxyBridge = async (req, res, url) => {
    const target = `${bridgeTarget}${url.pathname.replace(/^\/bridge-api/, '')}${url.search}`
    const headers = { ...req.headers }
    delete headers.host
    delete headers['content-length']

    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    const body = chunks.length ? Buffer.concat(chunks) : undefined

    try {
        const response = await fetch(target, {
            method: req.method,
            headers,
            body,
            redirect: 'manual',
        })

        const responseHeaders = {}
        response.headers.forEach((value, key) => {
            if (!['content-encoding', 'transfer-encoding', 'content-length'].includes(key)) {
                responseHeaders[key] = value
            }
        })

        res.writeHead(response.status, responseHeaders)
        for await (const chunk of response.body) res.write(chunk)
        res.end()
    } catch (err) {
        send(
            res,
            502,
            JSON.stringify({ error: `No se pudo contactar el puente: ${err.message}` }),
            { 'content-type': 'application/json; charset=utf-8' },
        )
    }
}

const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)

    if (url.pathname.startsWith('/bridge-api')) {
        await proxyBridge(req, res, url)
        return
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
        send(res, 405, 'Method Not Allowed')
        return
    }

    const pathname = decodeURIComponent(url.pathname)
    let filePath = resolve(join(root, normalize(pathname)))
    if (filePath !== root && !filePath.startsWith(root + sep)) {
        send(res, 403, 'Forbidden')
        return
    }

    let info = null
    try {
        info = statSync(filePath)
    } catch {
        info = null
    }

    if (info?.isDirectory()) {
        filePath = join(filePath, 'index.html')
        try {
            info = statSync(filePath)
        } catch {
            info = null
        }
    }

    if (!info?.isFile()) {
        if (extname(pathname)) {
            send(res, 404, 'Not Found')
            return
        }
        filePath = join(root, 'index.html')
        try {
            info = statSync(filePath)
        } catch {
            send(res, 500, 'Falta dist/index.html. Ejecuta npm run build.')
            return
        }
    }

    const immutable = pathname.startsWith('/assets/')
    res.writeHead(200, {
        'content-type': MIME[extname(filePath).toLowerCase()] || 'application/octet-stream',
        'content-length': info.size,
        'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
    })

    if (req.method === 'HEAD') {
        res.end()
        return
    }

    createReadStream(filePath).pipe(res)
})

server.listen(port, host, () => {
    console.log(`KatNil en http://${host}:${port} (puente: ${bridgeTarget})`)
})
