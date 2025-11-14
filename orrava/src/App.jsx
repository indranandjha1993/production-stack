import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Navigation } from './components/layout/Navigation'
import { Footer } from './components/layout/Footer'
import { HomePage } from './pages/HomePage'
import { DocsPage } from './pages/DocsPage'
import { DemoPage } from './pages/DemoPage'
import { OrravaChat } from './components/ui/OrravaChat'

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="/demo" element={<DemoPage />} />
          </Routes>
        </main>
        <Footer />
        <OrravaChat webhookUrl="https://n8n.orrava.in/webhook/0d9e1c2b-c7ed-4561-b479-165a6496d63f" />
      </div>
    </Router>
  )
}
