/**
 * จุดเดียวที่เลือกว่าจะใช้ข้อมูลจากไหน
 * - มี VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY ใน .env → ใช้ Supabase (ข้อมูลรวมทุกคน)
 * - ไม่มี → ใช้ตัวจำลองเก็บใน localStorage ของเครื่องตัวเอง (ไว้พัฒนา UI)
 * ตั้งค่าฐานข้อมูลด้วย supabase/schema.sql (ดู README) ส่วน UI ไม่ต้องแก้
 */
import { supabaseEnabled } from './supabase/client'
import { localLikesService } from './local/localLikesService'
import { localNotesService } from './local/localNotesService'
import { localQuotesService } from './local/localQuotesService'
import { localLeaderboardService } from './local/localLeaderboardService'
import { supabaseLikesService } from './supabase/supabaseLikesService'
import { supabaseNotesService } from './supabase/supabaseNotesService'
import { supabaseQuotesService } from './supabase/supabaseQuotesService'
import { supabaseLeaderboardService } from './supabase/supabaseLeaderboardService'

export { supabaseEnabled }
export const notesService = supabaseEnabled ? supabaseNotesService : localNotesService
export const likesService = supabaseEnabled ? supabaseLikesService : localLikesService
export const quotesService = supabaseEnabled ? supabaseQuotesService : localQuotesService
export const leaderboardService = supabaseEnabled ? supabaseLeaderboardService : localLeaderboardService

export type { Note, NewNote, NotesPage, MemberQuotes, QuoteCodeStatus, RunScore } from './types'
