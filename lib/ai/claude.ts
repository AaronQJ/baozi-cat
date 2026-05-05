import Anthropic from '@anthropic-ai/sdk'
import { Message } from '@/types'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

export async function streamChat(
  systemPrompt: string,
  messages: Message[],
  onChunk: (text: string) => void
): Promise<string> {
  const formattedMessages = messages.map(m => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }))

  let fullResponse = ''

  const stream = await client.messages.stream({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1024,
    system: systemPrompt,
    messages: formattedMessages,
  })

  for await (const chunk of stream) {
    if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
      fullResponse += chunk.delta.text
      onChunk(chunk.delta.text)
    }
  }

  return fullResponse
}

export async function summarizeConversation(messages: Message[]): Promise<string> {
  const text = messages.map(m => `${m.role === 'user' ? '用户' : '包子'}：${m.content}`).join('\n')

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 300,
    messages: [{
      role: 'user',
      content: `请用3-5句话总结以下对话的关键信息，重点提取：用户的情绪状态、提到的重要事件、核心困扰。用第三人称描述用户。\n\n${text}`,
    }],
  })

  return response.content[0].type === 'text' ? response.content[0].text : ''
}

export async function extractUserInfo(messages: Message[]): Promise<Partial<{
  name: string
  age: number
  occupation: string
  core_concerns: string[]
  important_events: Array<{ date: string; event: string }>
  emotion_patterns: string
}>> {
  const text = messages.map(m => `${m.role === 'user' ? '用户' : '包子'}：${m.content}`).join('\n')

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 500,
    messages: [{
      role: 'user',
      content: `从以下对话中提取用户信息，以JSON格式返回（只返回JSON，无其他内容）：
{
  "name": "用户名字（如果提到）",
  "age": 年龄数字（如果提到，否则null）,
  "occupation": "职业（如果提到）",
  "core_concerns": ["主要困扰列表"],
  "important_events": [{"date": "大概日期", "event": "事件描述"}],
  "emotion_patterns": "情绪规律描述"
}

对话内容：
${text}`,
    }],
  })

  try {
    const text = response.content[0].type === 'text' ? response.content[0].text : '{}'
    const cleaned = text.replace(/```json\n?|\n?```/g, '').trim()
    return JSON.parse(cleaned)
  } catch {
    return {}
  }
}
