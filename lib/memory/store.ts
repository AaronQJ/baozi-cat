import { createServiceClient } from '@/lib/supabase/server'
import { UserProfile, MemoryChunk } from '@/types'

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const supabase = createServiceClient()
  const { data } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single()
  return data
}

export async function updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<void> {
  const supabase = createServiceClient()
  await supabase
    .from('user_profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
}

export async function mergeUserProfile(userId: string, extracted: Partial<UserProfile>): Promise<void> {
  const current = await getUserProfile(userId)
  if (!current) return

  const updates: Partial<UserProfile> = {}

  if (extracted.name && extracted.name !== 'Friend' && current.name === 'Friend') {
    updates.name = extracted.name
  }
  if (extracted.age && !current.age) updates.age = extracted.age
  if (extracted.occupation && !current.occupation) updates.occupation = extracted.occupation

  if (extracted.core_concerns?.length) {
    const merged = [...new Set([...current.core_concerns, ...extracted.core_concerns])]
    updates.core_concerns = merged.slice(0, 10)
  }

  if (extracted.important_events?.length) {
    const merged = [...(current.important_events || []), ...extracted.important_events]
    updates.important_events = merged.slice(-20)
  }

  if (extracted.emotion_patterns) {
    updates.emotion_patterns = extracted.emotion_patterns
  }

  if (Object.keys(updates).length > 0) {
    await updateUserProfile(userId, updates)
  }
}

export async function saveMemoryChunk(userId: string, content: string, importance = 1): Promise<void> {
  const supabase = createServiceClient()
  await supabase.from('memory_chunks').insert({ user_id: userId, content, importance })
}

export async function getRecentMemories(userId: string, limit = 5): Promise<MemoryChunk[]> {
  const supabase = createServiceClient()
  const { data } = await supabase
    .from('memory_chunks')
    .select('*')
    .eq('user_id', userId)
    .order('importance', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit)
  return data || []
}

export async function incrementIntimacy(userId: string): Promise<void> {
  const supabase = createServiceClient()
  const profile = await getUserProfile(userId)
  if (!profile) return
  await supabase
    .from('user_profiles')
    .update({
      intimacy_level: (profile.intimacy_level || 0) + 1,
      total_conversations: (profile.total_conversations || 0) + 1,
    })
    .eq('id', userId)
}
