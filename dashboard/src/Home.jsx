import { lazy, Suspense } from 'react'
import { Activity, Aperture, ChartNoAxesCombined, CircleGauge, Film, Image as ImageIcon, ScanLine } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import content from './content.json'
import { DetectionList, MediaFrame, number, percent, sampleImage } from './ui.jsx'

const RoadScene = lazy(() => import('./RoadScene.jsx'))
const [baseline, trained] = content.metrics.test_metrics
const previewDetections = sampleImage.detections.filter(({ confidence }) => confidence >= content.model.confidence)

function KPIs() {
  const { t } = useTranslation()
  const metrics = [
    { name: t('common.map50'), value: number(trained.mAP50 * 100), suffix: '%', note: t('home.improvement', { value: number((trained.mAP50 - baseline.mAP50) * 100) }), highlight: true, Icon: Aperture, shade: 'lime' },
    { name: t('common.map5095'), value: number(trained['mAP50-95'] * 100), suffix: '%', note: t('home.improvement', { value: number((trained['mAP50-95'] - baseline['mAP50-95']) * 100) }), highlight: true, Icon: ChartNoAxesCombined, shade: 'blue' },
    { name: t('common.precision'), value: number(trained.precision * 100), suffix: '%', note: t('home.recallNote', { value: percent(trained.recall) }), Icon: ScanLine, shade: 'violet' },
    { name: t('home.cpuSpeed'), value: number(trained.FPS), suffix: 'FPS', note: t('home.batch', { size: content.model.input, batch: 1 }), Icon: CircleGauge, shade: 'amber' },
  ]
  return (
    <section className="kpi-grid" aria-label={t('home.pilotMetrics')}>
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
  const { t } = useTranslation()
  return (
    <div className="page-home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-light"></div>
        <div className="hero-copy">
          <div className="hero-tag"><ScanLine size={15} /> YOLOv8s <span></span> {t('home.classes', { count: content.dataset.classes })}</div>
          <h1 id="hero-title">{t('home.heroTitle')}<br /><em>{t('home.heroEmphasis')}</em></h1>
          <p>{t('home.heroDescription')}</p>
          <div className="hero-actions">
            <button className="button button--primary" onClick={() => openSample('image')}>
              <ScanLine size={18} /> {t('home.trySample')}
            </button>
            <button className="button button--secondary" onClick={() => openSample('video')}>
              <Film size={18} /> {t('common.sampleVideo')}
            </button>
          </div>
        </div>
        <div className="hero-art">
          <div className="hero-fallback"></div>
          <Suspense fallback={null}><RoadScene /></Suspense>
        </div>
      </section>

      <div className="section-heading">
        <h2>{t('home.performance')}</h2>
        <a className="text-link" href="#/metrics"><ChartNoAxesCombined size={16} /> {t('home.testFrames', { count: content.dataset.test })}</a>
      </div>
      <KPIs />

      <div className="section-heading">
        <h2>{t('page.studio')}</h2>
        <a className="text-link" href="#/studio"><ScanLine size={16} /> {t('home.openStudio')}</a>
      </div>
      <section className="home-detection">
        <article className="panel preview-panel">
          <header className="panel-heading">
            <div className="panel-label"><ImageIcon size={18} /><h3>{t('samples.image')}</h3></div>
            <span className="badge">KR-D 1560</span>
          </header>
          <MediaFrame media={sampleImage} detections={previewDetections} />
        </article>
        <article className="panel preview-results">
          <header className="panel-heading">
            <div className="panel-label"><ScanLine size={18} /><h3>{t('common.detected')}</h3></div>
            <span className="count">{previewDetections.length}</span>
          </header>
          <DetectionList detections={previewDetections} />
          <div className="preview-caption">{content.model.input} px <span></span> {t('home.minConfidence', { value: percent(content.model.confidence, 0) })}</div>
        </article>
      </section>
    </div>
  )
}
