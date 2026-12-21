import { classic } from './classic.mjs'
import { cpSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
rmSync('out', { recursive: true, force: true })
cpSync('garden', 'out', { recursive: true })
cpSync('public', 'out', { recursive: true })
for (const file of ['paper', 'face.jpg', 'cv_YoungminKim.pdf']) {
  cpSync('public/' + file, 'out/assets/' + file, { recursive: true })
}
for (const [path, url] of [['publications', '/#research'], ['projects', '/']]) {
  mkdirSync('out/' + path, { recursive: true })
  writeFileSync('out/' + path + '/index.html',
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${url}"><title>Youngmin Kim</title><a href="${url}">Youngmin Kim</a></html>`)
}

const profile = classic()
writeFileSync('out/index.html', profile)
writeFileSync('out/classic.html', profile)
