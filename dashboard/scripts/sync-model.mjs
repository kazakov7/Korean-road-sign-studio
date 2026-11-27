import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'

const rootModel = new URL('../../korean_traffic_detector.onnx', import.meta.url)
const manifestPath = new URL('../public/data/model.json', import.meta.url)
const output = new URL('../public/model/', import.meta.url)
const chunkSize = 8 * 1024 * 1024

const language = new Intl.Locale(Intl.DateTimeFormat().resolvedOptions().locale).language === 'ko' ? 'ko' : 'en'
const localePath = new URL('../src/locales/' + language + '.json', import.meta.url)
const [model, manifestText, localeText] = await Promise.all([
  readFile(rootModel),
  readFile(manifestPath, 'utf8'),
  readFile(localePath, 'utf8'),
])
const messages = JSON.parse(localeText).build
const manifest = JSON.parse(manifestText)
const checksum = createHash('sha256').update(model).digest('hex')
if (model.length !== manifest.size || checksum !== manifest.sha256) {
  throw new Error(messages.checksum)
}

const expected = Array.from({ length: Math.ceil(model.length / chunkSize) }, (_, index) => 'detector-' + (index + 1) + '.bin')
if (expected.length !== manifest.parts.length || expected.some((name, index) => name !== manifest.parts[index])) {
  throw new Error(messages.parts)
}

await mkdir(output, { recursive: true })
for (const [index, name] of expected.entries()) {
  const destination = new URL(name, output)
  const temporary = new URL(name + '.' + process.pid + '.tmp', output)
  try {
    await writeFile(temporary, model.subarray(index * chunkSize, (index + 1) * chunkSize))
    await rename(temporary, destination)
  } finally {
    await rm(temporary, { force: true })
  }
}
console.log(messages.ready)
