import { lazy, Suspense } from 'react'
import { Activity, Aperture, ChartNoAxesCombined, CircleGauge, Film, Image as ImageIcon, ScanLine } from 'lucide-react'
import content from './content.json'
import { DetectionList, MediaFrame, number, percent, sampleImage } from './ui.jsx'

const RoadScene = lazy(() => import('./RoadScene.jsx'))
const [baseline, trained] = content.metrics.test_metrics
const previewDetections = sampleImage.detections.filter(({ confidence }) => confidence >= content.model.confidence)

function KPIs() {
  const metrics = [
    { name: 'mAP50', value: number(trained.mAP50 * 100), suffix: '%', note: '+' + number((trained.mAP50 - baseline.mAP50) * 100) + ' punkt', highlight: true, Icon: Aperture, shade: 'lime' },
    { name: 'mAP50–95', value: number(trained['mAP50-95'] * 100), suffix: '%', note: '+' + number((trained['mAP50-95'] - baseline['mAP50-95']) * 100) + ' punkt', highlight: true, Icon: ChartNoAxesCombined, shade: 'blue' },
    { name: 'Precision', value: number(trained.precision * 100), suffix: '%', note: 'Recall ' + percent(trained.recall), Icon: ScanLine, shade: 'violet' },
    { name: 'CPU tezligi', value: number(trained.FPS), suffix: 'FPS', note: '640 px · batch 1', Icon: CircleGauge, shade: 'amber' },
  ]
  return (
    <section className="kpi-grid" aria-label="Pilot test metrikalari">
      {metrics.map(({ name, value, suffix, note, highlight, Icon, shade }) => (
        <article className="panel kpi" key={name}>
          <header><span>{name}</span><span className={'kpi-icon kpi-icon--' + shade}><Icon size={17} /></span></header>
          <div className="kpi-value">{value}<small>{suffix}</small></div>
          <p className={highlight ? 'kpi-note lime' : 'kpi-note'}>{highlight && <Activity size={13} />}{note}</p>
        </article>
      ))}
    </section>
  )
}

export default function Home({ openSample }) {
  return (
    <div className="page-home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-light"></div>
        <div className="hero-copy">
          <div className="hero-tag"><ScanLine size={15} /> YOLOv8s <span></span> 7 sinf</div>
          <h1 id="hero-title">Koreya yo‘l<br /><em>belgilari.</em></h1>
          <p>Rasm va videoda yo‘l belgilarini aniqlang, model natijalarini kuzating.</p>
          <div className="hero-actions">
            <button className="button button--primary" onClick={() => openSample('image')}>
              <ScanLine size={18} /> Namunani sinash
            </button>
            <button className="button button--secondary" onClick={() => openSample('video')}>
              <Film size={18} /> Video namuna
            </button>
          </div>
        </div>
        <div className="hero-art">
          <div className="hero-fallback"></div>
          <Suspense fallback={null}><RoadScene /></Suspense>
        </div>
      </section>

      <div className="section-heading">
        <h2>Model ko‘rsatkichlari</h2>
        <a className="text-link" href="#/metrics"><ChartNoAxesCombined size={16} /> Test · {content.dataset.test} kadr</a>
      </div>
      <KPIs />

      <div className="section-heading">
        <h2>Sinov studiyasi</h2>
        <a className="text-link" href="#/studio"><ScanLine size={16} /> Studiyani ochish</a>
      </div>
      <section className="home-detection">
        <article className="panel preview-panel">
          <header className="panel-heading">
            <div className="panel-label"><ImageIcon size={18} /><h3>Kunduzgi yo‘l</h3></div>
            <span className="badge">KR-D 1560</span>
          </header>
          <MediaFrame media={sampleImage} detections={previewDetections} />
        </article>
        <article className="panel preview-results">
          <header className="panel-heading">
            <div className="panel-label"><ScanLine size={18} /><h3>Topilgan belgilar</h3></div>
            <span className="count">{previewDetections.length}</span>
          </header>
          <DetectionList detections={previewDetections} />
          <div className="preview-caption">640 px <span></span> Confidence ≥ 25%</div>
        </article>
      </section>
    </div>
  )
}
