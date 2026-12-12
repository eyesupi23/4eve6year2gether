import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { site } from '../config/site'

export type Season = 'christmas' | 'none'

const KEY = 'theme:season'

type SeasonState = { season: Season; christmas: boolean; setSeason: (s: Season) => void }

const SeasonContext = createContext<SeasonState>({
  season: site.defaultSeason,
  christmas: site.defaultSeason === 'christmas',
  setSeason: () => {},
})

function initialSeason(): Season {
  // ซ่อนปุ่มอยู่ = ทุกคนเห็นตามค่าเริ่มต้น (ไม่ใช้ค่าที่เคยเลือกไว้ในเครื่อง)
  if (!site.showSeasonToggle) return site.defaultSeason
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'christmas' || saved === 'none') return saved
  } catch {
    // localStorage ใช้ไม่ได้ (โหมดส่วนตัว ฯลฯ) ใช้ค่าเริ่มต้น
  }
  return site.defaultSeason
}

export function SeasonProvider({ children }: { children: ReactNode }) {
  const [season, setSeason] = useState<Season>(initialSeason)

  useEffect(() => {
    document.documentElement.dataset.season = season
    try {
      localStorage.setItem(KEY, season)
    } catch {
      // ไม่จำค่าก็ได้
    }
  }, [season])

  return (
    <SeasonContext.Provider value={{ season, christmas: season === 'christmas', setSeason }}>
      {children}
    </SeasonContext.Provider>
  )
}

export const useSeason = () => useContext(SeasonContext)
