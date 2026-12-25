import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import Header from './components/Header'
import Hero from './components/Hero'
import WorkIndex from './components/WorkIndex'
import About from './components/About'
import Footer from './components/Footer'
import ProjectPage from './components/ProjectPage'
import ResumePage from './components/ResumePage'
import Seo from './components/Seo'
import ScrollProgress from './components/ScrollProgress'
import RevealObserver from './components/RevealObserver'
import LiquidSplash from './components/LiquidSplash'
import GrainOverlay from './components/GrainOverlay'
import PortfolioAnalytics from './components/PortfolioAnalytics'

function ScrollToHash() {
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, left: 0 })
      return
    }

    const targetId = location.hash.replace('#', '')
    const frameId = requestAnimationFrame(() => {
      const element = document.getElementById(targetId)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    })

    return () => cancelAnimationFrame(frameId)
  }, [location.pathname, location.hash])

  return null
}

function HomePage() {
  return (
    <main className="home-editorial">
      <Hero />
      <WorkIndex />
      {/* About sits between the work and the contact address: you see what he
          made, then who made it, then how to reach him. This component was
          written but never mounted, so `/#about` in the nav pointed at nothing
          the moment /about stopped being a route. */}
      <About />
    </main>
  )
}

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <div key={location.pathname} className="page-fade">
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="/project/:id" element={<ProjectPage />} />
        {/* /about was a real, indexed, sitemapped URL. Without this it renders
            as a blank strip between the header and the footer, which is what
            anyone arriving from Google or an old link would get. It goes to
            the section that absorbed it. Everything else unrecognised goes
            home rather than nowhere. */}
        <Route path="/about" element={<Navigate to="/#about" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

// The resume is a full-screen document viewer with its own top bar, so it runs
// without the site header, footer, or scroll progress bar around it.
function SiteChrome() {
  const location = useLocation()
  // GitHub Pages serves the prerendered /resume/ shell for direct hits, which
  // lands here with a trailing slash react-router itself never produces.
  const standalone = location.pathname.replace(/\/$/, '') === '/resume'

  return (
    <>
      {standalone ? null : <ScrollProgress />}
      {standalone ? null : <Header />}
      <AnimatedRoutes />
      {standalone ? null : <Footer />}
      {/* Grain over a PDF reader just reads as a dirty scan, so the resume
          viewer opts out along with the rest of the site chrome. */}
      {standalone ? null : <GrainOverlay />}
    </>
  )
}

function App() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
    >
      <Router>
        <Seo />
        <PortfolioAnalytics />
        <ScrollToHash />
        <RevealObserver />
        <LiquidSplash />
        <SiteChrome />
      </Router>
    </MotionConfig>
  )
}

export default App

