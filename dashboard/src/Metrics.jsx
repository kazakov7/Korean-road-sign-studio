import { useState } from 'react'
import { Database, Download, Layers3 } from 'lucide-react'
import content from './content.json'
import { asset } from './media.js'
import { number, percent, signStyles } from './ui.jsx'

const metrics = content.metrics
const comparisons = {
  test: metrics.test_metrics,
  validation: metrics.validation_metrics.filter((row) => ['baseline_val', 'staged_val', 'direct_val'].includes(row.run)),
}
const chartMeasures = [
  ['mAP50', 'mAP50'],
  ['mAP50–95', 'mAP50-95'],
  ['Precision', 'precision'],
  ['Recall', 'recall'],
]
const abbreviations = ['Burilish', 'Yo‘nalish', 'Majburiy', 'Cheklov', 'Tezlik', 'Ogohlant.', 'Yo‘l bering', 'Fon']

function ComparisonChart({ mode }) {
  const rows = comparisons[mode]
  return (
    <article className="panel chart-panel">
      <header className="chart-heading">
        <h3>Fine-tuning natijasi</h3>
        <span className="badge">{rows[0].imgsz} px</span>
      </header>
      <div className="chart-legend">
        <span><i className="key key--base"></i>COCO transfer</span>
        <span><i className="key key--trained"></i>Staged</span>
        {mode === 'validation' && <span><i className="key key--direct"></i>Direct</span>}
      </div>
      <div className="comparison-rows">
        {chartMeasures.map(([label, key]) => (
          <div className="comparison-row" key={key}>
            <h4>{label}</h4>
            <div className="comparison-bars">
              {rows.map((row, index) => (
                <div className={'comparison-bar comparison-bar--' + index} key={row.run}
                  title={row.run + ' ' + percent(row[key])}>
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
  return (
    <article className="panel chart-panel resolution-panel">
      <header className="chart-heading">
        <h3>Rasm o‘lchami</h3>
        <span className="badge">Validation</span>
      </header>
      <p className="chart-subtitle">mAP50–95 · bir xil checkpoint</p>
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
  const matrix = metrics.test_confusion_matrix
  const keys = [...content.model.labels, 'background']
  return (
    <article className="panel chart-panel matrix-panel">
      <header className="chart-heading"><h3>Confusion matrix</h3><span className="badge">Test</span></header>
      <p className="chart-subtitle">Ustunlar haqiqiy sinfni, qatorlar model bashoratini ko‘rsatadi.</p>
      <div className="table-overflow">
        <table className="matrix">
          <thead><tr><th scope="col">Bashorat</th>{abbreviations.map((name) => <th scope="col" key={name}>{name}</th>)}</tr></thead>
          <tbody>{matrix.map((row, i) => (
            <tr key={row['predicted / true']}>
              <th scope="row">{abbreviations[i]}</th>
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
  const [mode, setMode] = useState('test')
  return (
    <div className="page-metrics">
      <div className="section-heading section-heading--first">
        <div>
          <h1>Model natijalari</h1>
          <p>YOLOv8s · {mode === 'test' ? content.dataset.test + ' test kadr' : content.dataset.validation + ' validation kadr'}</p>
        </div>
        <div className="segmented" aria-label="Baholash to‘plami">
          <button aria-pressed={mode === 'test'} onClick={() => setMode('test')}>Test</button>
          <button aria-pressed={mode === 'validation'} onClick={() => setMode('validation')}>Validation</button>
        </div>
      </div>
      <div className="metrics-grid">
        <ComparisonChart mode={mode} />
        <ResolutionChart />
      </div>
      <ConfusionMatrix />
      <article className="panel chart-panel">
        <header className="chart-heading">
          <h3>Sinf bo‘yicha test</h3>
          <a className="button button--secondary button--small" href={asset('data/test_per_class.csv')} download><Download size={15} /> CSV</a>
        </header>
        <div className="table-overflow">
          <table className="class-table">
            <thead><tr><th scope="col">Sinf</th><th scope="col">Test bbox</th><th scope="col">AP50</th><th scope="col">AP50–95</th></tr></thead>
            <tbody>{metrics.test_per_class.map((row) => (
              <tr key={row.class_name}>
                <th scope="row"><i style={{ background: signStyles[row.yolo_id].color }}></i>{row.class_name}</th>
                <td>{row.test_boxes}</td><td>{percent(row.AP50)}</td><td>{percent(row['AP50-95'])}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </article>
      <article className="panel dataset-panel">
        <Database size={22} className="lime" />
        <div>
          <h3>Pilot dataset</h3>
          <p>{content.dataset.images} rasm · {content.dataset.boxes} bbox · {content.dataset.classes} sinf</p>
          <p>{content.dataset.train} train / {content.dataset.validation} validation / {content.dataset.test} test</p>
          <p className="dataset-source">{content.dataset.authors}</p>
        </div>
        <a className="button button--secondary button--small" href={content.dataset.source} target="_blank" rel="noreferrer"><Layers3 size={16} /> Asl dataset</a>
      </article>
    </div>
  )
}
