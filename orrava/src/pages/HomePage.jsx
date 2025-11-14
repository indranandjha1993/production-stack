import { Hero } from '../components/sections/Hero'
import { Features } from '../components/sections/Features'
import { Pricing } from '../components/sections/Pricing'
import { About } from '../components/sections/About'

export function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <About />
      <Pricing />
    </>
  )
}
