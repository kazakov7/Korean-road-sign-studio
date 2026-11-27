import { CircleGauge, CircleOff, CornerUpRight, Signpost, TrafficCone, TriangleAlert } from 'lucide-react'
import content from './content.json'
import { asset } from './media.js'

export const signStyles = [
  { name: 'Burilish ko‘rsatkichi', color: '#cbb1ff', Icon: CornerUpRight },
  { name: 'Yo‘l ko‘rsatkichi', color: '#83d9fa', Icon: Signpost },
  { name: 'Majburiy ko‘rsatma', color: '#91aaff', Icon: TrafficCone },
  { name: 'Cheklov belgisi', color: '#ffa39d', Icon: CircleOff },
  { name: 'Tezlik cheklovi', color: '#c9f583', Icon: CircleGauge },
  { name: 'Ogohlantirish', color: '#ffd488', Icon: TriangleAlert },
  { name: 'Yo‘l bering', color: '#eea8da', Icon: TriangleAlert },
]
export const number = (value, digits = 1) => Number(value).toFixed(digits).replace('.', ',')
export const percent = (value, digits = 1) => number(value * 100, digits) + '%'

export const sampleImage = {
  ...content.samples.image,
  kind: 'image',
  src: asset('media/sample-road.jpg'),
  name: 'Kunduzgi yo‘l',
  isSample: true,
}

export const sampleVideo = {
  ...content.samples.video,
  kind: 'video',
  src: asset('media/sample-road.mp4'),
  name: 'Koreya yo‘li',
  isSample: true,
}

export function MediaFrame({ media, detections = [], showBoxes = true, selected, videoRef, onTime, onMediaError }) {
  return (
    <div className="media-frame" style={{ aspectRatio: media.width + ' / ' + media.height }}>
      {media.kind === 'image' ? (
        <img src={media.src} alt={media.name} onError={onMediaError} />
      ) : (
        <video
          ref={videoRef}
          src={media.src}
          controls
          muted
          playsInline
          preload="metadata"
          aria-label={media.name}
          onTimeUpdate={(event) => onTime?.(event.currentTarget.currentTime)}
          onSeeked={(event) => onTime?.(event.currentTarget.currentTime)}
          onError={onMediaError}
          poster={media.isSample ? asset('media/video-poster.jpg') : undefined}
        />
      )}
      {showBoxes && (
        <div className="detections-overlay" aria-hidden="true">
          {detections.map(({ box: [x1, y1, x2, y2], label, confidence, classId }, index) => (
            <div
              key={label + index}
              className={'detection-box' + (selected === index ? ' detection-box--selected' : '') + (x1 > 0.66 ? ' detection-box--right' : '')}
              style={{
                left: x1 * 100 + '%',
                top: y1 * 100 + '%',
                width: (x2 - x1) * 100 + '%',
                height: (y2 - y1) * 100 + '%',
                '--sign-color': signStyles[classId].color,
              }}
            >
              <span className={y1 < 0.11 ? 'bbox-label bbox-label--inside' : 'bbox-label'}>
                {label} {percent(confidence, 0)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function DetectionList({ detections, selected, onSelect, emptyText }) {
  return (
    <div className="detected-signs">
      {detections.length === 0 && <p className="empty-copy">{emptyText ?? 'Bu kadrda tanlangan chegaradan yuqori belgi topilmadi.'}</p>}
      {detections.map(({ classId, label, confidence }, index) => {
        const { color, name, Icon } = signStyles[classId]
        const content = (
          <>
            <span className="result-icon"><Icon size={20} strokeWidth={1.8} /></span>
            <span className="result-text"><strong>{name}</strong><code>{label}</code></span>
            <span className="result-confidence">{percent(confidence, 0)}</span>
          </>
        )
        const style = { '--sign-color': color }
        return onSelect
          ? <button type="button" className={'result-row' + (selected === index ? ' is-selected' : '')}
              key={label + index} style={style} aria-pressed={selected === index} onClick={() => onSelect(index)}>
              {content}
            </button>
          : <div className="result-row" key={label + index} style={style}>{content}</div>
      })}
    </div>
  )
}
