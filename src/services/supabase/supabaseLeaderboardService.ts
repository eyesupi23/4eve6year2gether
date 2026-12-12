import { NameTakenError, type LeaderboardService, type RunScore } from '../types'
import { RUN_NAME_MAX_LENGTH, RUN_TOP_SIZE } from '../../config/site'
import { rest, rpc } from './client'

type Row = { id: string; name: string; member_id: string; score: number; created_at: string }

const toScore = (r: Row): RunScore => ({ id: r.id, name: r.name, memberId: r.member_id, score: r.score, createdAt: r.created_at })

async function fetchTop() {
  const { data } = await rest<Row[]>(
    `run_scores?select=id,name,member_id,score,created_at&order=score.desc,created_at.asc&limit=${RUN_TOP_SIZE}`,
  )
  return data.map(toScore)
}

export const supabaseLeaderboardService: LeaderboardService = {
  fetchTop,
  async submit({ name, memberId, score, seconds }) {
    let id: string | null
    try {
      id = await rpc<string | null>('submit_run_score', {
        p_name: name.trim().slice(0, RUN_NAME_MAX_LENGTH),
        p_member: memberId,
        p_score: score,
        p_seconds: seconds,
      })
    } catch (e) {
      if (e instanceof Error && e.message.includes('name_taken')) throw new NameTakenError()
      throw e
    }
    const top = await fetchTop()
    return { entry: (id && top.find((e) => e.id === id)) || null, top }
  },
}
