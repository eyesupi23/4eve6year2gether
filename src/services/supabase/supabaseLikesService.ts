import type { LikesService } from '../types'
import { clientId, rpc } from './client'

export const supabaseLikesService: LikesService = {
  async fetchCounts() {
    const rows = await rpc<{ song_id: string; likes: number }[]>('song_like_counts')
    return Object.fromEntries(rows.map((r) => [r.song_id, Number(r.likes)]))
  },
  async fetchMine() {
    const rows = await rpc<{ song_id: string }[]>('my_song_likes', { p_client: clientId() })
    return rows.map((r) => r.song_id)
  },
  async setLiked(songId, liked) {
    await rpc('set_song_like', { p_song: songId, p_client: clientId(), p_liked: liked })
  },
}
