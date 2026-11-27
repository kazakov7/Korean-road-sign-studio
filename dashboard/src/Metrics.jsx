import { useState } from 'react'
import { Database, Download, Layers3 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import content from './content.json'
import { asset } from './media.js'
import { number, percent, signStyles } from './ui.jsx'

const metrics = content.metrics
const comparisons = {
  test: metrics.test_metrics,
  validation: metrics.validation_metrics.filter((row) => ['baseline_val', 'staged_val', 'direct_val'].includes(row.run)),
}
const chartMeasures = [
  ['common.map50', 'mAP50'],
  ['common.map5095', 'mAP50-95'],
  ['common.precision', 'precision'],
  ['common.recall', 'recall'],
]
const runLabels = ['metrics.baseline', 'metrics.staged', 'metrics.direct']

function ComparisonChart({ mode }) {
  const { t } = useTranslation()
  const rows = comparisons[mode]
  return (
    <article className="panel chart-panel">
      <header className="chart-heading">
        <h3>{t('metrics.fineTuning')}</h3>
        <span className="badge">{rows[0].imgsz} px</span>
      </header>
      <div className="chart-legend">
        <span><i className="key key--base"></i>{t('metrics.baseline')}</span>
        <span><i className="key key--trained"></i>{t('metrics.staged')}</span>
        {mode === 'validation' && <span><i className="key key--direct"></i>{t('metrics.direct')}</span>}
      </div>
      <div className="comparison-rows">
        {chartMeasures.map(([label, key]) => (
          <div className="comparison-row" key={key}>
            <h4>{t(label)}</h4>
            <div className="comparison-bars">
              {rows.map((row, index) => (
                <div className={'comparison-bar comparison-bar--' + index} key={row.run}
                  title={t(runLabels[index]) + ' ' + percent(row[key])}>
                  <div className="bar-track"><i style={{ width: row[key] * 100 + '%' }}></i></div>
                  <span>{percent(row[key])}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </article>
  )
}

function ResolutionChart() {
  const { t } = useTranslation()
  return (
    <article className="panel chart-panel resolution-panel">
      <header className="chart-heading">
        <h3>{t('metrics.imageSize')}</h3>
        <span className="badge">{t('common.validation')}</span>
      </header>
      <p className="chart-subtitle">{t('metrics.sameCheckpoint')}</p>
      <div className="resolution-chart">
        {metrics.optimization_metrics.map((row) => (
          <div className={'resolution-item' + (row.imgsz === content.model.input ? ' resolution-item--picked' : '')} key={row.imgsz}>
            <strong>{percent(row['mAP50-95'])}</strong>
            <div className="resolution-track"><i style={{ height: Math.min(100, row['mAP50-95'] / 0.35 * 100) + '%' }}></i></div>
            <span>{row.imgsz} px</span>
            <small>{number(row.FPS)} FPS</small>
          </div>
        ))}
      </div>
    </article>
  )
}

function ConfusionMatrix() {
  const { t } = useTranslation()
  const matrix = metrics.test_confusion_matrix
  const keys = [...content.model.labels, 'background']
  return (
    <article className="panel chart-panel matrix-panel">
      <header className="chart-heading"><h3>{t('metrics.matrix')}</h3><span className="badge">{t('common.test')}</span></header>
      <p className="chart-subtitle">{t('metrics.matrixDescription')}</p>
      <div className="table-overflow">
        <table className="matrix">
          <thead><tr><th scope="col">{t('metrics.prediction')}</th>{keys.map((name) => <th scope="col" key={name}>{t('matrixClasses.' + name)}</th>)}</tr></thead>
          <tbody>{matrix.map((row, i) => (
            <tr key={row['predicted / true']}>
              <th scope="row">{t('matrixClasses.' + keys[i])}</th>
              {keys.map((key, j) => (
                <td key={key} data-diagonal={i === j} style={{ '--matrix-fill': Math.min(row[key] / 7, 1) }}>
                  {row[key]}
                </td>
              ))}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </article>
  )
}

export default function Metrics() {
  const { t } = useTranslation()
  const [mode, setMode] = useState('test')
  return (
    <div className="page-metrics">
      <div className="section-heading section-heading--first">
        <div>
          <h1>{t('metrics.title')}</h1>
          <p>{t(mode === 'test' ? 'metrics.testFrames' : 'metrics.validationFrames', { count: content.dataset[mode] })}</p>
        </div>
        <div className="segmented" aria-label={t('metrics.evaluationSplit')}>
          <button aria-pressed={mode === 'test'} onClick={() => setMode('test')}>{t('common.test')}</button>
          <button aria-pressed={mode === 'validation'} onClick={() => setMode('validation')}>{t('common.validation')}</button>
        </div>
      </div>
      <div className="metrics-grid">
        <ComparisonChart mode={mode} />
        <ResolutionChart />
      </div>
      <ConfusionMatrix />
      <article className="panel chart-panel">
        <header className="chart-heading">
          <h3>{t('metrics.perClass')}</h3>
          <a className="button button--secondary button--small" href={asset('data/test_per_class.csv')} download><Download size={15} /> CSV</a>
        </header>
        <div className="table-overflow">
          <table className="class-table">
            <thead><tr><th scope="col">{t('metrics.className')}</th><th scope="col">{t('metrics.testBoxes')}</th><th scope="col">AP50</th><th scope="col">AP50–95</th></tr></thead>
            <tbody>{metrics.test_per_class.map((row) => (
              <tr key={row.class_name}>
                <th scope="row"><i style={{ background: signStyles[row.yolo_id].color }}></i>{t('classes.' + row.class_name)}</th>
                <td>{row.test_boxes}</td><td>{percent(row.AP50)}</td><td>{percent(row['AP50-95'])}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </article>
      <article className="panel dataset-panel">
        <Database size={22} className="lime" />
        <div>
          <h3>{t('metrics.dataset')}</h3>
          <p>{t('metrics.datasetSize', content.dataset)}</p>
          <p>{t('metrics.datasetSplits', content.dataset)}</p>
          <p className="dataset-source">{content.dataset.authors}</p>
        </div>
        <a className="button button--secondary button--small" href={content.dataset.source} target="_blank" rel="noreferrer"><Layers3 size={16} /> {t('metrics.originalDataset')}</a>
      </article>
    </div>
  )
}
