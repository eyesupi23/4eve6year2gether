import { PixelArt } from '../../components/PixelArt'
import type { TrophyMetal, TrophyShape } from '../../data/trophies'

/**
 * ถ้วยรางวัลพิกเซล 16×20
 * O เส้นขอบ  L/G/g สีโลหะ (สว่าง/กลาง/เงา)  R/r ชมพู (หัวใจ)  S/s เงิน (หัวไมค์)  K/k ด้ามไมค์
 * b/P ฐานไม้ + ป้ายทอง
 */
const base = ['...OOOOOOOOOO...', '...ObbbbbbbbO...', '...ObPPPPPPbO...', '...ObbbbbbbbO...', '..OOOOOOOOOOOO..']

const shapes: Record<TrophyShape, string[]> = {
  cup: [
    '................',
    '...OOOOOOOOOO...',
    '.OOLLGGGGGGggOO.',
    'O.OLGGGGGGGGgO.O',
    'O.OLGGGLGGGGgO.O',
    'O.OLGGLLLGGGgO.O',
    '.OOLGLLLLLGGgOO.',
    '...OLGGLGLGgO...',
    '...OGGGGGGGgO...',
    '....OGGGGGgO....',
    '.....OGGGgO.....',
    '......OGgO......',
    '......OGgO......',
    '.....OGGGgO.....',
    '....OGGGGGgO....',
  ],
  star: [
    '.......OO.......',
    '......OLGO......',
    '......OLGO......',
    'OOOOOOLGGgOOOOOO',
    'OLLGGGGGGGGGGggO',
    '.OLGGGGGGGGGGgO.',
    '..OLGGGGGGGGgO..',
    '...OGGGGGGGGO...',
    '..OGGGGOOGGGgO..',
    '..OGGgO..OGGgO..',
    '.OGgO......OGgO.',
    '.OOO...OgO..OOO.',
    '.......OgO......',
    '.......OgO......',
    '.....OOGgOO.....',
  ],
  mic: [
    '.....OOOOOO.....',
    '....OSSSSssO....',
    '...OSsSsSsSsO...',
    '...OSSsSsSssO...',
    '...OsSsSsSssO...',
    '....OSSSSssO....',
    '.....OOOOOO.....',
    '......OKKO......',
    '......OKkO......',
    '......OKkO......',
    '.....OGGGgO.....',
    '......OKkO......',
    '......OKkO......',
    '.....OOGgOO.....',
    '....OGGGGGgO....',
  ],
  crown: [
    '................',
    '................',
    '.O.....OO.....O.',
    'OLO...OLgO...OgO',
    'OLGO.OLGGgO.OGgO',
    'OLGGOLGGGGgOGGgO',
    'OLGGGGGGGGGGGGgO',
    'OLGRGGGSGGGGRGgO',
    'OLGGGGGGGGGGGGgO',
    'OLGGGGGGGGGGGGgO',
    'OggggggggggggggO',
    'OOOOOOOOOOOOOOOO',
    '......OGgO......',
    '.....OOGgOO.....',
    '....OGGGGGgO....',
  ],
  note: [
    '.....OOOOOOOOO..',
    '.....OLGGGGGgO..',
    '.....OGOOOOOgO..',
    '.....OGO...OgO..',
    '.....OGO...OgO..',
    '.....OGO...OgO..',
    '.....OGO...OgO..',
    '..OOOOGO.OOOgO..',
    '.OLGGGgOOLGGGgO.',
    '.OGGGGgOOGGGGgO.',
    '..OgggO..OgggO..',
    '...OOO....OOO...',
    '......OGgO......',
    '.....OOGgOO.....',
    '....OGGGGGgO....',
  ],
  heart: [
    '................',
    '...OOO....OOO...',
    '..OLLRO..ORRrO..',
    '.OLLRRROORRRRrO.',
    '.OLRRRRRRRRRRrO.',
    '.ORRRRRRRRRRRrO.',
    '..ORRRRRRRRRrO..',
    '...ORRRRRRRrO...',
    '....ORRRRRrO....',
    '.....ORRRrO.....',
    '......ORrO......',
    '......OOOO......',
    '......OGgO......',
    '......OGgO......',
    '.....OOGgOO.....',
  ],
}

const metals: Record<TrophyMetal, { L: string; G: string; g: string }> = {
  gold: { L: '#fff1b8', G: '#f0c75e', g: '#c9963a' },
  silver: { L: '#ffffff', G: '#d9dde5', g: '#a3aab8' },
  rose: { L: '#ffe4e4', G: '#e8b4b0', g: '#c47f86' },
}

export const shapeCycle: TrophyShape[] = ['cup', 'star', 'mic', 'heart', 'crown', 'note']
export const metalCycle: TrophyMetal[] = ['gold', 'gold', 'rose', 'silver']

export function PixelTrophy({ shape, metal, className = '' }: { shape: TrophyShape; metal: TrophyMetal; className?: string }) {
  const m = metals[metal]
  return (
    <PixelArt
      rows={[...shapes[shape], ...base]}
      colors={{
        O: '#6b4a2b',
        ...m,
        R: '#eaa0aa',
        r: '#c97a86',
        S: '#e6e9ef',
        s: '#a9b0bd',
        K: '#4a3530',
        k: '#6a5859',
        b: 'var(--color-wood)',
        P: '#f3cf8e',
      }}
      className={className}
    />
  )
}
