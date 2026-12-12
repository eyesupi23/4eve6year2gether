export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* โหมดส่วนตัวบางเบราว์เซอร์เขียนไม่ได้ ข้ามไป */
  }
}

/** จำลองความหน่วงของเครือข่าย ให้เห็นสถานะโหลดตอนพัฒนา */
export const fakeLatency = (ms = 250) => new Promise((r) => setTimeout(r, ms))
