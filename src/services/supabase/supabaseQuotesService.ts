import type { MemberQuotes, QuoteCodeStatus, QuotesService } from '../types'
import { QUOTE_MAX_LENGTH } from '../../config/site'
import { rest, rpc } from './client'

export const supabaseQuotesService: QuotesService = {
  async fetchAll() {
    const { data } = await rest<{ member_id: string; message: string }[]>('member_quotes?select=member_id,message')
    return Object.fromEntries(data.map((r) => [r.member_id, r.message])) as MemberQuotes
  },
  async verifyCode(code) {
    return rpc<QuoteCodeStatus>('check_quote_code', { p_code: code })
  },
  async set(memberId, message, code) {
    return rpc<QuoteCodeStatus>('set_member_quote', {
      p_member: memberId,
      p_message: message.trim().slice(0, QUOTE_MAX_LENGTH),
      p_code: code,
    })
  },
}
