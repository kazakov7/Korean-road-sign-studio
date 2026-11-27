import content from './content.json'

let worker
let nextId = 0
const requests = new Map()

function detectorWorker() {
  if (worker) return worker
  worker = new Worker(new URL('./detector.worker.js', import.meta.url), { type: 'module' })
  worker.addEventListener('message', ({ data }) => {
    const request = requests.get(data.id)
    if (!request) return
    if (data.type === 'result') request.resolve(data)
    else if (data.type === 'error') request.reject(new Error(data.message))
    else request.onProgress?.(data)
  })
  worker.addEventListener('error', () => {
    for (const request of requests.values()) {
      request.reject(new Error('Brauzer modelni ishga tushira olmadi. Yangilangan brauzerda qayta urinib ko‘ring.'))
    }
    worker.terminate()
    worker = undefined
  })
  return worker
}

export function detectFrame(source, width, height, { signal, onProgress } = {}) {
  signal?.throwIfAborted()
  const size = content.model.input
  const ratio = Math.min(size / width, size / height)
  const scaledWidth = Math.round(width * ratio)
  const scaledHeight = Math.round(height * ratio)
  const left = Math.round((size - scaledWidth) / 2 - 0.1)
  const top = Math.round((size - scaledHeight) / 2 - 0.1)
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.fillStyle = '#727272'
  context.fillRect(0, 0, size, size)
  context.drawImage(source, left, top, scaledWidth, scaledHeight)
  const pixels = context.getImageData(0, 0, size, size).data.buffer
  const id = ++nextId

  return new Promise((resolve, reject) => {
    const clear = () => {
      requests.delete(id)
      signal?.removeEventListener('abort', abort)
    }
    const abort = () => {
      clear()
      reject(signal.reason)
    }
    const fail = (error) => {
      clear()
      reject(error)
    }
    requests.set(id, {
      resolve: (value) => { clear(); resolve(value) },
      reject: fail,
      onProgress,
    })
    signal?.addEventListener('abort', abort, { once: true })
    try {
      detectorWorker().postMessage({ id, width, height, ratio, left, top, pixels }, [pixels])
    } catch (error) {
      fail(error)
    }
  })
}
