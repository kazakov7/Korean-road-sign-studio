import { useEffect, useRef, useState } from 'react'
import { Download, Eye, EyeOff, Film, Image as ImageIcon, LoaderCircle, ScanLine, Upload, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import content from './content.json'
import { detectFrame } from './detector.js'
import { readImage, videoEvent } from './media.js'
import { DetectionList, MediaFrame, mediaName, number, percent, sampleImage, sampleVideo, signStyles } from './ui.jsx'

const fileLimit = 64 * 1024 * 1024
const maxDuration = 30
const frameInterval = 0.25
const sampleReport = { detections: sampleImage.detections, saved: true }

export default function Studio({ active, fileInput, sampleRequest }) {
  const { t, i18n } = useTranslation()
  const [media, setMedia] = useState(sampleImage)
  const [report, setReport] = useState(sampleReport)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')
  const [showBoxes, setShowBoxes] = useState(true)
  const [threshold, setThreshold] = useState(content.model.confidence)
  const [selected, setSelected] = useState(null)
  const [time, setTime] = useState(0)
  const operation = useRef(null)
  const handledRequest = useRef(0)
  const objectSrc = useRef(null)
  const previewVideo = useRef(null)

  useEffect(() => () => {
    operation.current?.abort()
    if (objectSrc.current) URL.revokeObjectURL(objectSrc.current)
  }, [])

  useEffect(() => {
    if (!active) previewVideo.current?.pause()
  }, [active])

  useEffect(() => {
    if (!sampleRequest || handledRequest.current === sampleRequest.id) return
    handledRequest.current = sampleRequest.id
    chooseSample(sampleRequest.kind, sampleRequest.kind === 'image')
  }, [sampleRequest])

  function releaseUpload() {
    if (objectSrc.current) URL.revokeObjectURL(objectSrc.current)
    objectSrc.current = null
  }

  function chooseSample(kind, analyze = false) {
    operation.current?.abort()
    operation.current = null
    releaseUpload()
    const sample = kind === 'video' ? sampleVideo : sampleImage
    setMedia(sample)
    setReport(kind === 'video' ? { frames: sampleVideo.frames, saved: true } : sampleReport)
    setSelected(null)
    setTime(0)
    setProgress(null)
    setError('')
    if (analyze) runAnalysis(sample)
  }

  function selectFile(file) {
    if (!file) return
    const image = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|avif|bmp)$/i.test(file.name)
    const video = file.type.startsWith('video/') || /\.(mp4|m4v|webm|mov)$/i.test(file.name)
    if (!image && !video) {
      setError('errors.fileType')
      return
    }
    if (file.size > fileLimit) {
      setError('errors.fileSize')
      return
    }
    const src = URL.createObjectURL(file)
    runAnalysis({ kind: video ? 'video' : 'image', src, name: file.name, uploaded: true })
  }

  async function runAnalysis(target) {
    operation.current?.abort()
    previewVideo.current?.pause()
    const controller = new AbortController()
    operation.current = controller
    const { signal } = controller
    setSelected(null)
    setProgress({ label: 'studio.progress.opening', amount: 0 })
    setError('')
    const onProgress = ({ type, progress: amount }) => {
      if (signal.aborted) return
      setProgress(type === 'loading'
        ? { label: 'studio.progress.downloading', amount }
        : { label: 'studio.progress.initializing', amount: null })
    }

    const display = (next) => {
      if (target.uploaded && objectSrc.current !== target.src) {
        releaseUpload()
        objectSrc.current = target.src
      }
      setMedia(next)
    }
    let video
    try {
      if (target.kind === 'image') {
        const image = await readImage(target.src, signal)
        const next = { ...target, width: image.naturalWidth, height: image.naturalHeight }
        display(next)
        if (!target.isSample) setReport(null)
        setProgress({ label: 'studio.progress.image', amount: null })
        const result = await detectFrame(image, next.width, next.height, { signal, onProgress })
        signal.throwIfAborted()
        setReport({ detections: result.detections, elapsed: result.elapsed })
      } else {
        video = document.createElement('video')
        video.preload = 'auto'
        video.muted = true
        video.playsInline = true
        await videoEvent(video, 'loadeddata', signal, () => { video.src = target.src })
        if (!Number.isFinite(video.duration) || video.duration <= 0 || video.duration > maxDuration) {
          throw new Error('errors.videoDuration')
        }
        const next = { ...target, width: video.videoWidth, height: video.videoHeight, duration: video.duration }
        display(next)
        setTime(0)
        if (!target.isSample) setReport(null)
        const total = Math.ceil(video.duration / frameInterval)
        const frames = []
        for (let index = 0; index < total; index++) {
          const at = index * frameInterval
          if (Math.abs(video.currentTime - at) > 0.001) {
            await videoEvent(video, 'seeked', signal, () => { video.currentTime = at })
          }
          signal.throwIfAborted()
          setProgress({ label: 'studio.progress.video', amount: index / total, frame: index + 1, total })
          const result = await detectFrame(video, next.width, next.height, { signal, onProgress })
          frames.push({ time: at, detections: result.detections })
        }
        signal.throwIfAborted()
        setReport({ frames })
      }
    } catch (cause) {
      if (!signal.aborted) setError(i18n.exists(cause?.message ?? '') ? cause.message : 'errors.analysis')
    } finally {
      if (video) {
        video.pause()
        video.removeAttribute('src')
        video.load()
      }
      if (target.uploaded && objectSrc.current !== target.src) URL.revokeObjectURL(target.src)
      if (operation.current === controller) {
        operation.current = null
        setProgress(null)
      }
    }
  }

  function cancel() {
    operation.current?.abort()
    operation.current = null
    setProgress(null)
  }

  const frame = report?.frames?.[Math.min(Math.round(time / frameInterval), report.frames.length - 1)]
  const detections = (frame?.detections ?? report?.detections ?? []).filter(({ confidence }) => confidence >= threshold)

  async function saveImage() {
    try {
      const image = await readImage(media.src)
      const canvas = document.createElement('canvas')
      canvas.width = media.width
      canvas.height = media.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image, 0, 0)
      const font = Math.max(13, Math.round(canvas.width / 66))
      ctx.font = 'bold ' + font + 'px "Noto Sans CJK KR", "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif'
      ctx.textBaseline = 'top'
      ctx.lineWidth = Math.max(2, canvas.width / 550)
      for (const { box: [left, top, right, bottom], label, confidence, classId } of detections) {
        const x = left * canvas.width
        const y = top * canvas.height
        const tag = t('classes.' + label) + ' ' + percent(confidence, 0)
        const textWidth = ctx.measureText(tag).width + 12
        const labelX = Math.max(0, Math.min(x, canvas.width - textWidth))
        const labelY = Math.max(0, y - font - 8)
        ctx.strokeStyle = signStyles[classId].color
        ctx.strokeRect(x, y, (right - left) * canvas.width, (bottom - top) * canvas.height)
        ctx.fillStyle = signStyles[classId].color
        ctx.fillRect(labelX, labelY, textWidth, font + 7)
        ctx.fillStyle = '#111822'
        ctx.fillText(tag, labelX + 6, labelY + 3)
      }
      canvas.toBlob((blob) => {
        if (!blob) return setError('errors.saveImage')
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = 'korean-traffic-detection.png'
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 1500)
      }, 'image/png')
    } catch (cause) {
      setError(i18n.exists(cause?.message ?? '') ? cause.message : 'errors.saveImage')
    }
  }

  const onFileChange = (event) => {
    selectFile(event.currentTarget.files?.[0])
    event.currentTarget.value = ''
  }

  return (
    <div className="page-studio">
      <input ref={fileInput} type="file" accept="image/*,video/*" hidden onChange={onFileChange} />
      <div className="section-heading section-heading--first">
        <div>
          <h1>{t('studio.title')}</h1>
          <p>{t('studio.description')}</p>
        </div>
        <button className="button button--primary" onClick={() => fileInput.current?.click()}><Upload size={18} /> {t('common.upload')}</button>
      </div>
      <div className="studio-grid">
        <article className="panel studio-player"
          onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy' }}
          onDrop={(event) => { event.preventDefault(); selectFile(event.dataTransfer.files?.[0]) }}>
          <header className="studio-toolbar">
            <div className="segmented sample-switch" aria-label={t('studio.sampleType')}>
              <button aria-pressed={media.kind === 'image'} onClick={() => chooseSample('image')}><ImageIcon size={15} /> {t('common.sampleImage')}</button>
              <button aria-pressed={media.kind === 'video'} onClick={() => chooseSample('video')}><Film size={15} /> {t('common.sampleVideo')}</button>
            </div>
            <button className="icon-button" aria-pressed={showBoxes} title={t('studio.showBoxes')}
              aria-label={t('studio.showBoxes')} onClick={() => setShowBoxes(!showBoxes)}>
              {showBoxes ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </header>

          <MediaFrame
            key={media.kind + media.src}
            media={media}
            detections={detections}
            showBoxes={showBoxes}
            selected={selected}
            videoRef={previewVideo}
            onTime={setTime}
            onMediaError={() => setError('errors.media')}
          />

          <div className="studio-meta">
            <div><strong>{mediaName(media, t)}</strong><small>
              {media.width} × {media.height}{media.source ? ' · ' + media.source : ''}
              {media.kind === 'video' && ' · ' + t('studio.interval', { value: number(frameInterval, 2) })}
            </small></div>
            <div className="studio-meta-actions">
              {media.kind === 'image' && report && (
                <button className="icon-button" title={t('studio.saveImage')} aria-label={t('studio.saveImage')}
                  disabled={!!progress} onClick={saveImage}><Download size={18} /></button>
              )}
              <button className="button button--secondary button--small" disabled={!!progress}
                onClick={() => runAnalysis(media)}><ScanLine size={17} /> {t('studio.analyze')}</button>
            </div>
          </div>

          {progress && (
            <div className="progress-panel" role="status">
              <div><LoaderCircle size={17} className="spinner" /><span>{t(progress.label)}</span>
                {progress.total && <strong>{progress.frame}/{progress.total}</strong>}
                {!progress.total && progress.amount !== null && <strong>{percent(progress.amount, 0)}</strong>}
                <button className="icon-button" aria-label={t('studio.cancel')} onClick={cancel}><X size={17} /></button>
              </div>
              <progress value={progress.amount ?? undefined} max={1}></progress>
            </div>
          )}
          {error && <p className="error-message" role="alert">{t(error, { maxSize: fileLimit / (1024 * 1024), maxDuration })}</p>}
        </article>

        <article className="panel studio-results">
          <header className="panel-heading">
            <div className="panel-label"><ScanLine size={19} /><h3>{t('common.detected')}</h3></div>
            <span className="count">{detections.length}</span>
          </header>
          <div className="confidence-control">
            <label htmlFor="confidence">{t('common.confidence')}</label>
            <output htmlFor="confidence">{percent(threshold, 0)}</output>
            <input id="confidence" type="range" min="0.05" max="0.95" step="0.01" value={threshold}
              onChange={(event) => { setThreshold(Number(event.currentTarget.value)); setSelected(null) }} />
          </div>
          <DetectionList detections={detections} selected={selected}
            onSelect={(index) => setSelected(selected === index ? null : index)}
            emptyText={progress ? t('studio.waiting') : undefined} />
          {report?.saved && <div className="result-note">{t('studio.savedResult')}</div>}
          {report?.elapsed != null && <div className="result-note">{t('studio.inferenceTime', { value: number(report.elapsed, 0) })}</div>}
          <div className="studio-settings"><span>YOLOv8s</span><i></i><span>{content.model.input} px</span><i></i><span>IoU {number(content.model.iou, 2)}</span></div>
        </article>
      </div>
    </div>
  )
}
