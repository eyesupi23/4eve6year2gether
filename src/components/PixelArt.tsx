/**
 * วาดภาพพิกเซลหลายสีจาก string map (1 ตัวอักษร = 1 พิกเซล, '.' = โปร่งใส)
 * ตัวอักษรที่อยู่ใน `blink` จะกระพริบ (เช่น ไฟบนต้นคริสต์มาส)
 */
type Props = {
  rows: readonly string[]
  colors: Record<string, string>
  blink?: string
  className?: string
}

export function PixelArt({ rows, colors, blink = '', className = '' }: Props) {
  const w = rows[0].length
  let n = 0
  return (
    <svg
      viewBox={`0 0 ${w} ${rows.length}`}
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((c, x) => {
          if (!colors[c]) return null
          const twinkle = blink.includes(c)
          return (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="1"
              height="1"
              fill={colors[c]}
              className={twinkle ? 'animate-twinkle' : undefined}
              style={twinkle ? { animationDelay: `${(n++ % 4) * 0.8}s` } : undefined}
            />
          )
        }),
      )}
    </svg>
  )
}
