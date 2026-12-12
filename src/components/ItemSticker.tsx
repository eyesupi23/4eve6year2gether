import type { ItemName } from '../data/members'

export type ItemArt = { rows: string[]; colors: Record<string, string>; outline: string }

/** ของประจำตัว (กิมมิก) 8x8 ใช้ทั้งในมือตัวละครและเป็นสติกเกอร์แปะโน้ต */
export const items: Record<ItemName, ItemArt> = {
  sun: {
    rows: ['R..RR..R', '.RYYYYR.', '.YYYYYY.', 'RYEYYEYR', 'RYYMMYYR', '.YYYYYY.', '.RYYYYR.', 'R..RR..R'],
    colors: { Y: '#f2c661', R: '#e3955a', E: '#4a3530', M: '#d9786a' },
    outline: '#8a5a32',
  },
  sunflower: {
    rows: ['..PPPP..', '.PpPPpP.', 'PPCCCCPP', 'pPCcCcPp', 'pPcCcCPp', 'PPCCCCPP', '.PpPPpP.', '..PPPP..'],
    colors: { P: '#efc85a', p: '#d6aa3e', C: '#7a5232', c: '#5a3a22' },
    outline: '#6b4a2a',
  },
  dino: {
    rows: ['....GGGG', '..g.GEGG', '.ggGGGGG', 'GgGGGWW.', 'GGGBBG..', '.GGBBGG.', '.GGGGG..', '.GG.GG..'],
    colors: { G: '#86b876', g: '#5f8f55', B: '#dbe6c2', E: '#3b2a2a', W: '#fbf3e4' },
    outline: '#3f5e38',
  },
  rose: {
    rows: ['..RRRR..', '.RrrrRR.', 'RRrRRrRR', 'RRRrrRRR', '.RRRRRR.', '.LLSSLL.', '..LSSL..', '...SS...'],
    colors: { R: '#cc5f6e', r: '#97404f', L: '#86a874', S: '#5f7f50' },
    outline: '#6b2f3a',
  },
  banana: {
    rows: ['........', 'B......B', 'YY....YY', 'YYY..YYY', 'yYYYYYYy', '.yYYYYy.', '..yyyy..', '........'],
    colors: { Y: '#f4da76', y: '#d6b44c', B: '#6f5230' },
    outline: '#8a6a2a',
  },
  peach: {
    rows: ['...SLL..', '.PPpPLL.', 'PhPpPPPP', 'PhPPpPPP', 'PPPPpPPP', 'PPPPPPPp', '.PPPPPp.', '..pppp..'],
    colors: { P: '#f2ae8c', p: '#d9866c', h: '#fad4bf', L: '#86a874', S: '#6f5230' },
    outline: '#9a5444',
  },
  bunny: {
    rows: ['.W....W.', '.WK..KW.', '.WK..KW.', '.WWWWWW.', 'WWEWWEWW', 'WWWKKWWW', 'wWWWWWWw', '.ww..ww.'],
    colors: { W: '#faf5ef', w: '#e2d7cd', K: '#eaaab0', E: '#3b2a2a' },
    outline: '#8a7368',
  },
}

/**
 * สติกเกอร์กิมมิก: วาดของ 8x8 พร้อมเส้นขอบเข้ม + ขอบขาวแบบสติกเกอร์ (รวม 12x12)
 */
export function ItemSticker({ item, className = '' }: { item: ItemName; className?: string }) {
  const art = items[item]
  const cells: { x: number; y: number; fill: string }[] = []
  art.rows.forEach((row, y) =>
    [...row].forEach((c, x) => art.colors[c] && cells.push({ x: x + 2, y: y + 2, fill: art.colors[c] })),
  )
  const grid = new Map<string, string>()
  const ring = (src: Set<string>, fill: string) => {
    for (const k of src) {
      const [x, y] = k.split(',').map(Number)
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const key = `${x + dx},${y + dy}`
        if (!grid.has(key)) grid.set(key, fill)
      }
    }
  }
  const filled = new Set(cells.map((p) => `${p.x},${p.y}`))
  for (const p of cells) grid.set(`${p.x},${p.y}`, p.fill)
  ring(filled, art.outline)
  ring(new Set(grid.keys()), '#fffaf0')
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true" className={className}>
      {[...grid].map(([k, fill]) => {
        const [x, y] = k.split(',').map(Number)
        return <rect key={k} x={x} y={y} width="1" height="1" fill={fill} />
      })}
    </svg>
  )
}
