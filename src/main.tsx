import { createRoot } from 'react-dom/client'
import '@fontsource-variable/source-sans-3'
import '@fontsource-variable/source-serif-4/standard.css'
import '@fontsource-variable/source-serif-4/standard-italic.css'
import '@fontsource/ibm-plex-mono/400.css'
import './index.css'
import App from './App'

if (['/', '/index.html'].includes(location.pathname)) {
  createRoot(document.getElementById('root')!).render(<App />)
} else if (location.pathname !== '/404.html') {
  location.replace('/404.html')
}
