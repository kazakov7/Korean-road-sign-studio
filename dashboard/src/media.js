export const asset = (path) => import.meta.env.BASE_URL + path

export async function readImage(src, signal) {
  const image = new Image()
  image.src = src
  try {
    await image.decode()
  } catch {
    throw new Error('errors.imageDecode')
  }
  signal?.throwIfAborted()
  return image
}

export function videoEvent(video, name, signal, action) {
  signal?.throwIfAborted()
  return new Promise((resolve, reject) => {
    const done = () => { cleanup(); resolve() }
    const failure = () => { cleanup(); reject(new Error('errors.videoDecode')) }
    const abort = () => { cleanup(); reject(signal.reason) }
    const timeout = window.setTimeout(failure, 18000)
    function cleanup() {
      window.clearTimeout(timeout)
      video.removeEventListener(name, done)
      video.removeEventListener('error', failure)
      signal?.removeEventListener('abort', abort)
    }
    video.addEventListener(name, done, { once: true })
    video.addEventListener('error', failure, { once: true })
    signal?.addEventListener('abort', abort, { once: true })
    action()
  })
}
