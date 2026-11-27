import { decode } from './yolo.js'
import * as ort from 'onnxruntime-web/wasm'
import wasmUrl from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm?url'
import loaderUrl from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs?url'

ort.env.wasm.numThreads = 1
ort.env.wasm.wasmPaths = {
  wasm: new URL(wasmUrl, self.location.origin).href,
  mjs: new URL(loaderUrl, self.location.origin).href,
}

const assets = new URL(import.meta.env.BASE_URL, self.location.origin)
let model
let queue = Promise.resolve()

async function loadModel(id) {
  const response = await fetch(new URL('data/model.json', assets))
  if (!response.ok) throw new Error('Model konfiguratsiyasi ochilmadi.')
  const config = await response.json()
  const bytes = new Uint8Array(config.size)
  let offset = 0

  for (const part of config.parts) {
    const chunk = await fetch(new URL('model/' + part, assets))
    if (!chunk.ok) throw new Error('Model faylini yuklab bo‘lmadi. Qayta urinib ko‘ring.')
    const data = new Uint8Array(await chunk.arrayBuffer())
    if (offset + data.length > bytes.length) throw new Error('Model fayli hajmi mos kelmadi.')
    bytes.set(data, offset)
    offset += data.length
    self.postMessage({ id, type: 'loading', progress: offset / config.size })
  }
  if (offset !== bytes.length) throw new Error('Model fayli to‘liq yuklanmadi.')

  if (crypto.subtle) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
    const checksum = Array.from(hash, (value) => value.toString(16).padStart(2, '0')).join('')
    if (checksum !== config.sha256) throw new Error('Model fayli nazorat summasi mos kelmadi.')
  }
  self.postMessage({ id, type: 'initializing' })
  const session = await ort.InferenceSession.create(bytes, {
    executionProviders: ['wasm'],
    graphOptimizationLevel: 'all',
  })
  return { config, session }
}

async function predict(frame) {
  model ??= await loadModel(frame.id)
  const { config, session } = model
  const size = config.input
  const area = size * size
  const pixels = new Uint8ClampedArray(frame.pixels)
  const tensor = new Float32Array(area * 3)
  for (let i = 0, source = 0; i < area; i++, source += 4) {
    tensor[i] = pixels[source] / 255
    tensor[area + i] = pixels[source + 1] / 255
    tensor[area * 2 + i] = pixels[source + 2] / 255
  }
  const started = performance.now()
  const output = await session.run({
    [session.inputNames[0]]: new ort.Tensor('float32', tensor, [1, 3, size, size]),
  })
  self.postMessage({
    id: frame.id, type: 'result',
    detections: decode(output[session.outputNames[0]], frame, config),
    elapsed: performance.now() - started,
  })
}

self.addEventListener('message', ({ data }) => {
  queue = queue.then(() => predict(data)).catch((error) => {
    self.postMessage({ id: data.id, type: 'error', message: error.message })
  })
})
