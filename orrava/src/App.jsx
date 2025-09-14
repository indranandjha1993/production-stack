import { Navigation } from './components/layout/Navigation'
import { Footer } from './components/layout/Footer'
import { Hero } from './components/sections/Hero'
import { Features } from './components/sections/Features'
import { Pricing } from './components/sections/Pricing'
import { About } from './components/sections/About'
import { OrravaChat } from './components/ui/OrravaChat'

export default function App() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <Hero />
        <Features />
        <About />
        <Pricing />
      </main>
      <Footer />
      <OrravaChat webhookUrl="https://n8n.orrava.in/webhook/0d9e1c2b-c7ed-4561-b479-165a6496d63f" />
    </div>
  )
}
