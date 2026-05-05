import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { streamChat } from '@/lib/ai/claude'
import { buildSystemPrompt, detectCrisisKeywords, inferCatExpression } from '@/lib/ai/prompts'
import { getUserProfile, getRecentMemories, saveMemoryChunk, incrementIntimacy } from '@/lib/memory/store'
import { createServiceClient } from '@/lib/supabase/server'
import { Message } from '@/types'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { message, conversationId } = await req.json()

  if (!message?.trim()) {
    return NextResponse.json({ error: 'Message required' }, { status: 400 })
  }

  const isCrisis = detectCrisisKeywords(message)

  const [profile, memories] = await Promise.all([
    getUserProfile(user.id),
    getRecentMemories(user.id, 5),
  ])

  const systemPrompt = buildSystemPrompt(profile, memories)

  const service = createServiceClient()

  // Load recent conversation history
  let conversationMessages: Message[] = []
  let activeConversationId = conversationId

  if (activeConversationId) {
    const { data: msgs } = await service
      .from('messages')
      .select('*')
      .eq('conversation_id', activeConversationId)
      .order('created_at', { ascending: true })
      .limit(20)
    conversationMessages = msgs || []
  } else {
    // Create new conversation
    const { data: conv } = await service
      .from('conversations')
      .insert({ user_id: user.id })
      .select()
      .single()
    activeConversationId = conv?.id
  }

  // Save user message
  const userMsg: Message = {
    id: crypto.randomUUID(),
    role: 'user',
    content: message,
    created_at: new Date().toISOString(),
  }

  await service.from('messages').insert({
    id: userMsg.id,
    conversation_id: activeConversationId,
    user_id: user.id,
    role: 'user',
    content: message,
  })

  const allMessages = [...conversationMessages, userMsg]

  // Stream response
  const encoder = new TextEncoder()
  let fullResponse = ''

  const stream = new ReadableStream({
    async start(controller) {
      try {
        await streamChat(systemPrompt, allMessages, (chunk) => {
          fullResponse += chunk
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk })}\n\n`))
        })

        const expression = inferCatExpression(message + fullResponse)
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({
          done: true,
          expression,
          conversationId: activeConversationId,
          isCrisis,
        })}\n\n`))

        // Save assistant message and update memory async
        await service.from('messages').insert({
          conversation_id: activeConversationId,
          user_id: user.id,
          role: 'assistant',
          content: fullResponse,
        })

        // Save important user messages as memory chunks
        if (message.length > 20) {
          await saveMemoryChunk(user.id, `用户说：${message}`, 1)
        }

        await incrementIntimacy(user.id)

      } catch (err) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Stream error' })}\n\n`))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
