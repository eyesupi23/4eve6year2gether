import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import HouseLobby from './pages/HouseLobby'
import RoomPage from './pages/RoomPage'
import NotFound from './pages/NotFound'
import MaintenancePage from './pages/MaintenancePage'
import { SeasonProvider, useSeason } from './theme/season'
import { Snowfall } from './components/decor/Christmas'
import { SeasonToggle } from './components/SeasonToggle'
import { site } from './config/site'
import { maintenance } from './config/maintenance'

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
        {maintenance.enabled ? (
          /* โหมดปิดปรับปรุง (src/config/maintenance.ts): ทุก URL เห็นหน้าเดียวกัน */
          <MaintenancePage />
        ) : (
          <Routes>
            <Route path="/" element={<HouseLobby />} />
            <Route path="/room/:slug/:sub?" element={<RoomPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        )}
      </BrowserRouter>
    </SeasonProvider>
  )
}
