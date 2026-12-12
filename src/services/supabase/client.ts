/**
 * เรียก Supabase ผ่าน REST API ตรง ๆ (ไม่ต้องลง @supabase/supabase-js)
 * ตั้งค่าใน .env: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (ดู .env.example)
 */
const url = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

/** มีค่า .env ครบ = ใช้ Supabase, ไม่มี = ใช้ตัวจำลองในเครื่อง */
export const supabaseEnabled = Boolean(url && key)

type Options = { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown; prefer?: string }

/** เรียก /rest/v1/<path> คืน data + response (ไว้อ่าน header เช่น Content-Range) */
export async function rest<T>(path: string, { method = 'GET', body, prefer }: Options = {}) {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key!,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(prefer && { Prefer: prefer }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`)
  const text = await res.text()
  return { data: (text ? JSON.parse(text) : null) as T, res }
}

/** เรียกฟังก์ชันในฐานข้อมูล (supabase/schema.sql) */
export async function rpc<T>(fn: string, args: Record<string, unknown> = {}) {
  return (await rest<T>(`rpc/${fn}`, { method: 'POST', body: args })).data
}

/** ไอดีสุ่มประจำเครื่อง (ไม่มีระบบล็อกอิน) ใช้จำว่าเครื่องนี้กดหัวใจเพลงไหนไว้ */
export function clientId(): string {
  const k = 'client-id'
  try {
    let id = localStorage.getItem(k)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(k, id)
    }
    return id
  } catch {
    return 'anonymous'
  }
}
