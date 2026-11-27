import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import App from './App.jsx'
import './styles.css'
import './i18n.js'

createRoot(document.getElementById('root')).render(<App />)
