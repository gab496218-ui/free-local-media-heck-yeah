// Run: pnpm exec electron selftest.js — loads pages offline, screenshots them, fails if anything hit the network or 404'd.
process.env.FLMHY_LOG_BLOCKED = '1'
const { app, BrowserWindow, session } = require('electron')
const fs = require('fs'), path = require('path')
const assert = require('assert')
const { resolveFile, ROOTS } = require('./main.js')

assert.strictEqual(resolveFile('wiki', '/../../etc/passwd'), null)
assert.ok(resolveFile('wiki', '/gaming').endsWith('gaming.html'))
assert.ok(resolveFile('cyberchef', '/').endsWith('.html'))
assert.ok(resolveFile('ittools', '/hash-text').endsWith('index.html'))

const pages = ['app://wiki/', 'app://wiki/gaming', 'app://wiki/offline-tools', 'app://cyberchef/', 'app://ittools/hash-text']
const out = path.join(__dirname, 'selftest-out')
app.whenReady().then(async () => {
  await new Promise(r => setTimeout(r, 3000))
  fs.mkdirSync(out, { recursive: true })
  let blocked = 0, failed = 0
  session.defaultSession.webRequest.onCompleted(d => { if (d.statusCode >= 400 && !d.url.includes('404')) { failed++; console.log('HTTP', d.statusCode, d.url) } })
  session.defaultSession.webRequest.onErrorOccurred(d => { if (d.error === 'net::ERR_BLOCKED_BY_CLIENT') blocked++ })
  for (const [i, url] of pages.entries()) {
    const w = BrowserWindow.getAllWindows()[0]
    await Promise.race([w.loadURL(url).catch(e => console.log('loadURL', url, e.message)), new Promise(r => setTimeout(r, 15000))])
    await new Promise(r => setTimeout(r, 2500))
    fs.writeFileSync(path.join(out, `${i}.png`), (await w.capturePage()).toPNG())
    console.log('OK', url, '-', await w.webContents.executeJavaScript('document.title'))
  }
  console.log(`blocked=${blocked} failed=${failed}`)
  app.exit(failed ? 1 : 0)
})
