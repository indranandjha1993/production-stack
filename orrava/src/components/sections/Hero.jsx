import { Link } from 'react-router-dom'
import { Container } from '../ui/Container'
import { Button } from '../ui/Button'
import { APP_CONFIG } from '../../lib/constants'

export function Hero() {
  return (
    <section className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center">
      <Container>
        <div className="text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            {APP_CONFIG.tagline}
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
            {APP_CONFIG.description}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg">Start Building</Button>
            <Link to="/demo">
              <Button variant="secondary" size="lg">View Demo</Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  )
}
