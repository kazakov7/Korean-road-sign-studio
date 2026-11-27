import { useEffect, useRef, useState } from 'react'
import { ChartNoAxesCombined, LayoutGrid, ScanLine, Upload } from 'lucide-react'
import Home from './Home.jsx'
import Metrics from './Metrics.jsx'
import Studio from './Studio.jsx'
import { asset } from './media.js'
import content from './content.json'

const navigation = [
  { page: 'home', label: 'Umumiy', url: '#/', Icon: LayoutGrid },
  { page: 'studio', label: 'Aniqlash', url: '#/studio', Icon: ScanLine },
  { page: 'metrics', label: 'Natijalar', url: '#/metrics', Icon: ChartNoAxesCombined },
]
const pageNames = { home: 'Dashboard', studio: 'Sinov studiyasi', metrics: 'Baholash' }

function currentPage() {
  return navigation.find(({ url }) => url === window.location.hash)?.page ?? 'home'
}

export default function App() {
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
      }}>Asosiy bo‘limga o‘tish</a>
      <aside className="sidebar">
        <a className="brand" href="#/" aria-label="Korean Traffic Sign Detector bosh sahifasi">
          <img width="37" height="37" src={asset('icon.png')} alt="" />
          <span><strong>Korean Traffic</strong><small>Sign Detector</small></span>
        </a>
        <nav aria-label="Dashboard bo‘limlari">
          {navigation.map(({ page: id, label, url, Icon }) => (
            <a key={id} href={url} className={'nav-item' + (page === id ? ' nav-item--active' : '')}
              aria-current={page === id ? 'page' : undefined}>
              <Icon size={19} strokeWidth={1.85} /> <span>{label}</span>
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
          <a className="brand mobile-brand" href="#/"><img src={asset('icon.png')} alt="" /><span><strong>Korean Traffic</strong><small>Sign Detector</small></span></a>
          <div className="topbar-name">{pageNames[page]}</div>
          <div className="topbar-actions">
            <span className="model-pill"><span></span> YOLOv8s</span>
            <button className="button button--secondary button--small upload-top" onClick={upload}><Upload size={16} /> <span>Fayl yuklash</span></button>
          </div>
        </header>
        <main id="main-content" className="main-content" tabIndex={-1}>
          {page === 'home' && <Home openSample={openSample} />}
          <div hidden={page !== 'studio'}>
            <Studio active={page === 'studio'} fileInput={input} sampleRequest={sampleRequest} />
          </div>
          {page === 'metrics' && <Metrics />}
          <footer className="data-footer">
            <span>Kadrlar · Traffic Sign Recognition Testsets</span>
            <span><a href={content.dataset.source} target="_blank" rel="noreferrer">Manba</a><span> · </span><a href={content.dataset.license} target="_blank" rel="noreferrer">CC BY 4.0</a></span>
          </footer>
        </main>
      </div>
    </div>
  )
}
