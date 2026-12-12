-- =====================================================================
-- ฐานข้อมูลบ้าน 4EVE (Supabase)
-- วิธีใช้: Supabase → SQL Editor → New query → วางทั้งไฟล์ → Run (รันซ้ำได้)
-- แล้วใส่ VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY ใน .env (ดู .env.example)
--
-- ความปลอดภัย: เว็บใช้ anon key (เปิดเผยได้) ทุกตารางเปิด RLS
-- อ่านได้เฉพาะที่จำเป็น และเขียนได้ผ่านเงื่อนไข/ฟังก์ชันที่กำหนดเท่านั้น
-- ความยาวข้อความให้ตรงกับ src/config/site.ts
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) กระดานโน้ต "ฟอร์อายถึงฟีฟ" (ห้อง board)
--    NOTE_MAX_LENGTH = 50, AUTHOR_MAX_LENGTH = 20, NOTE_STICKER_MAX = 2
-- ---------------------------------------------------------------------
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(btrim(message)) between 1 and 50),
  author text check (author is null or char_length(author) between 1 and 20),
  stickers text[] check (
    stickers is null or (
      cardinality(stickers) <= 2
      and stickers <@ array['sun','sunflower','dino','rose','banana','peach','bunny']
    )
  ),
  created_at timestamptz not null default now()
);
create index if not exists notes_newest_idx on public.notes (created_at desc, id desc);

alter table public.notes enable row level security;
drop policy if exists "notes: ทุกคนอ่านได้" on public.notes;
create policy "notes: ทุกคนอ่านได้" on public.notes for select using (true);
drop policy if exists "notes: ทุกคนเขียนโน้ตใหม่ได้" on public.notes;
create policy "notes: ทุกคนเขียนโน้ตใหม่ได้" on public.notes for insert with check (true);
-- ไม่มี policy update/delete = แก้/ลบจากหน้าเว็บไม่ได้ (ลบโน้ตไม่เหมาะสมได้จาก Table Editor)
-- เขียนได้เฉพาะ 3 คอลัมน์นี้ (กันตั้ง created_at เองเพื่อปักโน้ตไว้บนสุด)
revoke insert on public.notes from anon;
grant insert (message, author, stickers) on public.notes to anon;


-- ---------------------------------------------------------------------
-- 2) หัวใจเพลง (ห้อง Music Room) 1 เครื่อง กดได้ 1 หัวใจต่อเพลง
--    client_id = ไอดีสุ่มประจำเครื่อง (ไม่มีระบบล็อกอิน)
--    ตารางนี้ไม่เปิดให้อ่าน/เขียนตรง ๆ ทำผ่านฟังก์ชันด้านล่างเท่านั้น
-- ---------------------------------------------------------------------
create table if not exists public.song_likes (
  song_id text not null check (song_id ~ '^song-[0-9]{2,3}$'),
  client_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (song_id, client_id)
);
alter table public.song_likes enable row level security;

-- ยอดหัวใจของทุกเพลง
create or replace function public.song_like_counts()
returns table (song_id text, likes bigint)
language sql stable security definer set search_path = public as $$
  select song_id, count(*) from song_likes group by song_id;
$$;

-- เพลงที่เครื่องนี้กดหัวใจไว้
create or replace function public.my_song_likes(p_client uuid)
returns table (song_id text)
language sql stable security definer set search_path = public as $$
  select song_id from song_likes where client_id = p_client;
$$;

-- กด / ยกเลิกหัวใจ
create or replace function public.set_song_like(p_song text, p_client uuid, p_liked boolean)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_liked then
    insert into song_likes (song_id, client_id) values (p_song, p_client) on conflict do nothing;
  else
    delete from song_likes where song_id = p_song and client_id = p_client;
  end if;
end $$;


-- ---------------------------------------------------------------------
-- 3) คำพูดใน bubble ของศิลปิน (หน้าแรก) QUOTE_MAX_LENGTH = 30
--    ปิด/เปิดการเขียนจากหน้าเว็บที่ featureLocks.memberQuotes (src/config/doors.ts)
-- ---------------------------------------------------------------------
create table if not exists public.member_quotes (
  member_id text primary key check (member_id ~ '^m[0-9]+$'),
  message text not null check (char_length(message) between 1 and 30),
  updated_at timestamptz not null default now()
);
alter table public.member_quotes enable row level security;
drop policy if exists "quotes: ทุกคนอ่านได้" on public.member_quotes;
create policy "quotes: ทุกคนอ่านได้" on public.member_quotes for select using (true);

-- เขียน / แก้ / ลบ (ข้อความว่าง = ลบ bubble ของคนนั้น)
create or replace function public.set_member_quote(p_member text, p_message text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(btrim(p_message), '') = '' then
    delete from member_quotes where member_id = p_member;
  else
    insert into member_quotes (member_id, message) values (p_member, left(btrim(p_message), 30))
    on conflict (member_id) do update set message = excluded.message, updated_at = now();
  end if;
end $$;


-- ---------------------------------------------------------------------
-- 4) ตารางอันดับเกม FEVE RUN (เก็บแค่ 10 อันดับ)
--    RUN_TOP_SIZE = 10, RUN_NAME_MAX_LENGTH = 12
-- ---------------------------------------------------------------------
create table if not exists public.run_scores (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 12),
  member_id text not null check (member_id ~ '^m[0-9]+$'),
  score int not null check (score between 0 and 100000),
  created_at timestamptz not null default now()
);
alter table public.run_scores enable row level security;
drop policy if exists "run_scores: ทุกคนดูอันดับได้" on public.run_scores;
create policy "run_scores: ทุกคนดูอันดับได้" on public.run_scores for select using (true);

-- ส่งคะแนน: รับเฉพาะที่ติด 10 อันดับ แล้วลบอันดับที่เกินทิ้ง คืน id (ไม่ติด = null)
-- ชื่อห้ามซ้ำกับใน 10 อันดับ (ไม่สนตัวพิมพ์เล็ก/ใหญ่ และช่องว่างหัวท้าย) → error 'name_taken'
-- เพดานกันคะแนนปลอม: วิ่งเร็วสุด ~21.5 คะแนน/วิ + โลโก้สูงสุด ~18 คะแนน/วิ → เผื่อเป็น 50
-- (ถ้าปรับความเร็ว/คะแนนใน engine.ts ให้ปรับเพดานนี้ตาม)
create or replace function public.submit_run_score(p_name text, p_member text, p_score int, p_seconds real)
returns uuid
language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  if p_score < 1 or p_score > p_seconds * 50 + 200 then return null; end if;
  if coalesce(btrim(p_name), '') = '' then return null; end if;
  -- ส่งพร้อมกันหลายคน: ทำทีละคน กันชื่อซ้ำ / อันดับเพี้ยน
  perform pg_advisory_xact_lock(hashtext('submit_run_score'));
  if exists (
    select 1 from (
      select name from run_scores order by score desc, created_at asc limit 10
    ) t where lower(btrim(t.name)) = lower(left(btrim(p_name), 12))
  ) then
    raise exception 'name_taken' using errcode = 'P0001';
  end if;
  if p_score <= coalesce(
    (select score from run_scores order by score desc, created_at asc offset 9 limit 1), -1
  ) then
    return null;
  end if;
  insert into run_scores (name, member_id, score)
    values (left(btrim(p_name), 12), p_member, p_score)
    returning id into new_id;
  delete from run_scores where id not in (
    select id from run_scores order by score desc, created_at asc limit 10
  );
  return new_id;
end $$;


-- ---------------------------------------------------------------------
-- สิทธิ์จากหน้าเว็บ (anon)
-- ใส่ไว้ชัด ๆ เผื่อปิด "Grant API access to new tables automatically" ตอนสร้าง project
-- (อ่านได้จริงแค่ไหนยังคุมด้วย RLS ด้านบน)
-- ---------------------------------------------------------------------
grant usage on schema public to anon;
grant select on public.notes, public.member_quotes, public.run_scores to anon;
grant execute on function public.song_like_counts() to anon;
grant execute on function public.my_song_likes(uuid) to anon;
grant execute on function public.set_song_like(text, uuid, boolean) to anon;
grant execute on function public.set_member_quote(text, text) to anon;
grant execute on function public.submit_run_score(text, text, int, real) to anon;
