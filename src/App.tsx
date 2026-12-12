import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import HouseLobby from './pages/HouseLobby'
import RoomPage from './pages/RoomPage'
import NotFound from './pages/NotFound'
import { SeasonProvider, useSeason } from './theme/season'
import { Snowfall } from './components/decor/Christmas'
import { SeasonToggle } from './components/SeasonToggle'
import { site } from './config/site'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function SeasonLayer() {
  const { christmas } = useSeason()
  return (
    <>
      {christmas && <Snowfall />}
      {site.showSeasonToggle && <SeasonToggle />}
    </>
  )
}

export default function App() {
  return (
    <SeasonProvider>
      <BrowserRouter>
        <ScrollToTop />
        <SeasonLayer />
        <Routes>
          <Route path="/" element={<HouseLobby />} />
          <Route path="/room/:slug/:sub?" element={<RoomPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </SeasonProvider>
  )
}
