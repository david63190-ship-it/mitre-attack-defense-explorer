import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import SiteNav from './components/SiteNav.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SiteNav />
    <App />
  </React.StrictMode>,
)
