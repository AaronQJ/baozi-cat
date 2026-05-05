import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/server'
import { extractUserInfo, summarizeConversation } from '@/lib/ai/claude'
import { mergeUserProfile, saveMemoryChunk } from '@/lib/memory/store'
import { Message } from '@/types'

// Triggered after a conversation ends to extract and store memories
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { conversationId } = await req.json()
  const service = createServiceClient()

  const { data: messages } = await service
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })

  if (!messages || messages.length < 4) {
    return NextResponse.json({ ok: true })
  }

  const [summary, extracted] = await Promise.all([
    summarizeConversation(messages as Message[]),
    extractUserInfo(messages as Message[]),
  ])

  await Promise.all([
    service.from('conversations').update({ summary }).eq('id', conversationId),
    mergeUserProfile(user.id, extracted as any),
    summary ? saveMemoryChunk(user.id, summary, 2) : Promise.resolve(),
  ])

  return NextResponse.json({ ok: true })
}
