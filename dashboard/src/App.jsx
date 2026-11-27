import { useEffect, useRef, useState } from 'react'
import { ChartNoAxesCombined, ChevronDown, Languages, LayoutGrid, ScanLine, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Home from './Home.jsx'
import Metrics from './Metrics.jsx'
import Studio from './Studio.jsx'
import { asset } from './media.js'
import content from './content.json'

const navigation = [
  { page: 'home', url: '#/', Icon: LayoutGrid },
  { page: 'studio', url: '#/studio', Icon: ScanLine },
  { page: 'metrics', url: '#/metrics', Icon: ChartNoAxesCombined },
]

function currentPage() {
  return navigation.find(({ url }) => url === window.location.hash)?.page ?? 'home'
}

export default function App() {
  const { t, i18n } = useTranslation()
  const [page, setPage] = useState(currentPage)
  const [sampleRequest, setSampleRequest] = useState(null)
  const input = useRef(null)
  const sampleId = useRef(0)

  useEffect(() => {
    const navigate = () => {
      setPage(currentPage())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  function openSample(kind) {
    setSampleRequest({ kind, id: ++sampleId.current })
    window.location.hash = '/studio'
    setPage('studio')
  }

  function upload() {
    window.location.hash = '/studio'
    setPage('studio')
    input.current?.click()
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault()
        document.getElementById('main-content').focus()
      }}>{t('app.skip')}</a>
      <aside className="sidebar">
        <a className="brand" href="#/" aria-label={t('app.homeLink')}>
          <img width="37" height="37" src={asset('icon.png')} alt="" />
          <span><strong>{t('app.brand')}</strong><small>{t('app.brandSubtitle')}</small></span>
        </a>
        <nav aria-label={t('app.navigation')}>
          {navigation.map(({ page: id, url, Icon }) => (
            <a key={id} href={url} className={'nav-item' + (page === id ? ' nav-item--active' : '')}
              aria-current={page === id ? 'page' : undefined}>
              <Icon size={19} strokeWidth={1.85} /> <span>{t('nav.' + id)}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-model">
          <span className="sidebar-model-icon"><ScanLine size={21} /></span>
          <div><strong>YOLOv8s</strong><small>ONNX · 640 px</small></div>
        </div>
      </aside>
      <div className="app-workspace">
        <header className="topbar">
          <a className="brand mobile-brand" href="#/" aria-label={t('app.homeLink')}><img src={asset('icon.png')} alt="" /><span><strong>{t('app.brand')}</strong><small>{t('app.brandSubtitle')}</small></span></a>
          <div className="topbar-name">{t('page.' + page)}</div>
          <div className="topbar-actions">
            <span className="model-pill"><span></span> YOLOv8s</span>
            <label className="language-select">
              <Languages size={16} aria-hidden="true" />
              <select aria-label={t('app.language')} value={i18n.resolvedLanguage}
                onChange={(event) => i18n.changeLanguage(event.target.value)}>
                <option value="en" lang="en">English</option>
                <option value="ko" lang="ko">한국어</option>
              </select>
              <ChevronDown size={14} aria-hidden="true" className="language-chevron" />
            </label>
            <button className="button button--secondary button--small upload-top" onClick={upload}
              aria-label={t('common.upload')}><Upload size={16} /> <span>{t('common.upload')}</span></button>
          </div>
        </header>
        <main id="main-content" className="main-content" tabIndex={-1}>
          {page === 'home' && <Home openSample={openSample} />}
          <div hidden={page !== 'studio'}>
            <Studio active={page === 'studio'} fileInput={input} sampleRequest={sampleRequest} />
          </div>
          {page === 'metrics' && <Metrics />}
          <footer className="data-footer">
            <span>{t('app.datasetCredit')}</span>
            <span><a href={content.dataset.source} target="_blank" rel="noreferrer">{t('app.source')}</a><span> · </span><a href={content.dataset.license} target="_blank" rel="noreferrer">CC BY 4.0</a></span>
          </footer>
        </main>
      </div>
    </div>
  )
}
