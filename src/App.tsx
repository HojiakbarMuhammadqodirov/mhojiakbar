import { useEffect } from 'react'
import { initSmoothScroll } from './lib/motion'
import { Grain, Nav } from './components/Chrome'
import { Hero } from './sections/Hero'
import { Work } from './sections/Work'
import { Research } from './sections/Research'
import { Story } from './sections/Story'
import { Record } from './sections/Record'
import { Contact } from './sections/Contact'

export default function App() {
  useEffect(() => initSmoothScroll(), [])

  return (
    <>
      <Grain />
      <Nav />
      {/* tabIndex lets the skip link move focus here, not just the viewport. */}
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Work />
        <Research />
        <Story />
        <Record />
        <Contact />
      </main>
    </>
  )
}
