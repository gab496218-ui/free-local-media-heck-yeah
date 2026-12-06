// Free Local Media Heck Yeah: serves the built wiki and offline tools from disk; all network is blocked.
const { app, BrowserWindow, protocol, net, shell, session } = require('electron')
const path = require('path')
const fs = require('fs')
const { pathToFileURL } = require('url')

const ROOTS = {
  wiki: path.join(__dirname, '..', 'docs', '.vitepress', 'dist'),
  cyberchef: path.join(__dirname, 'tools', 'cyberchef'),
  ittools: path.join(__dirname, 'tools', 'ittools')
}
const INDEX = { cyberchef: 'CyberChef_v11.6.0.html' }

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }
])

function resolveFile(host, pathname) {
  const root = ROOTS[host]
  if (!root) return null
  const rel = decodeURIComponent(pathname).replace(/^\/+/, '')
  const base = path.normalize(path.join(root, rel))
  if (base !== root && !base.startsWith(root + path.sep)) return null // block ../ escapes
  const tries = rel === '' && INDEX[host] ? [path.join(root, INDEX[host])] : [base, base + '.html', path.join(base, 'index.html')]
  for (const f of tries) if (fs.existsSync(f) && fs.statSync(f).isFile()) return f
  // SPA fallback for IT-Tools' history routing; the wiki gets its own 404 page
  const fallback = host === 'wiki' ? path.join(root, '404.html') : path.join(root, INDEX[host] || 'index.html')
  return fs.existsSync(fallback) ? fallback : null
}

function isLocal(url) { return url.startsWith('app://') || url.startsWith('devtools://') }

function createWindow(url = 'app://wiki/') {
  const win = new BrowserWindow({
    width: 1280, height: 860, title: 'Free Local Media Heck Yeah', autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true }
  })
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isLocal(url)) createWindow(url)
    else if (/^https?:/.test(url)) shell.openExternal(url) // outside links go to the normal browser
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (e, url) => {
    if (!isLocal(url)) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url) }
  })
  win.loadURL(url)
  return win
}

app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    const u = new URL(req.url)
    const f = resolveFile(u.host, u.pathname)
    return f ? net.fetch(pathToFileURL(f).toString()) : new Response('Not found', { status: 404 })
  })
  // Offline guarantee: cancel every request that is not served from disk.
  session.defaultSession.webRequest.onBeforeRequest((d, cb) => {
    const blocked = !isLocal(d.url) && !d.url.startsWith('data:') && !d.url.startsWith('blob:')
    if (blocked && process.env.FLMHY_LOG_BLOCKED) console.log('BLOCKED', d.url)
    cb({ cancel: blocked })
  })
  createWindow()
  app.on('activate', () => BrowserWindow.getAllWindows().length || createWindow())
})
app.on('window-all-closed', () => app.quit())

module.exports = { resolveFile, ROOTS }
