'use server'

import { getSupabasePublicClient } from '@/lib/supabase/server'

export type SignupState = { status: 'idle' | 'ok' | 'invalid' | 'error' }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * Optional email signup shown after a quiz result. Stores ONLY the email and
 * which quiz it came from. Never the answers, the result or the check-in.
 */
export async function subscribeFromQuiz(
  _prev: SignupState,
  formData: FormData,
): Promise<SignupState> {
  // Hidden field that real people leave empty; simple bot trap.
  if (String(formData.get('website') ?? '').trim() !== '') return { status: 'ok' }

  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const source = String(formData.get('source') ?? '').slice(0, 40)
  if (email.length > 254 || !EMAIL.test(email)) return { status: 'invalid' }

  const supabase = getSupabasePublicClient()
  if (!supabase) return { status: 'error' }

  const { error } = await supabase.from('quiz_signups').insert({ email, source })
  // 23505 = this email is already on the list; treat as success.
  if (error && error.code !== '23505') return { status: 'error' }
  return { status: 'ok' }
}
