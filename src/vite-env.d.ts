/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** เช่น https://xxxx.supabase.co (ไม่ใส่ = ใช้ข้อมูลจำลองในเครื่อง) */
  readonly VITE_SUPABASE_URL?: string
  /** anon (public) key จาก Supabase → Project Settings → API */
  readonly VITE_SUPABASE_ANON_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
