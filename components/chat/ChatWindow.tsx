'use client'

import { useState, useRef, useEffect } from 'react'
import { Message, CatState } from '@/types'
import BaoziCat from '@/components/cat/BaoziCat'
import MoodPicker from '@/components/mood/MoodPicker'

interface ChatWindowProps {
  userId: string
  userName: string
}

const CRISIS_MESSAGE = '我注意到你说的话让我有些担心。如果你现在很痛苦，请联系：\n北京心理危机热线：010-82951332\n全国心理援助热线：400-161-9995\n我一直在这里陪着你 🧡'

export default function ChatWindow({ userId, userName }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [catState, setCatState] = useState<CatState>({ expression: 'happy', message: `喵~ 你好，${userName}！我是包子，很高兴认识你 🧡` })
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [showMoodPicker, setShowMoodPicker] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Save memory when leaving
  useEffect(() => {
    return () => {
      if (conversationId && messages.length >= 4) {
        fetch('/api/memory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ conversationId }),
          keepalive: true,
        })
      }
    }
  }, [conversationId, messages.length])

  async function sendMessage() {
    const text = input.trim()
    if (!text || isLoading) return

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    }

    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsLoading(true)
    setCatState({ expression: 'thinking' })

    const assistantId = crypto.randomUUID()
    setMessages(prev => [...prev, {
      id: assistantId,
      role: 'assistant',
      content: '',
      created_at: new Date().toISOString(),
    }])

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, conversationId }),
      })

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const lines = decoder.decode(value).split('\n')
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          try {
            const data = JSON.parse(line.slice(6))
            if (data.text) {
              setMessages(prev => prev.map(m =>
                m.id === assistantId ? { ...m, content: m.content + data.text } : m
              ))
            }
            if (data.done) {
              setCatState({ expression: data.expression || 'happy' })
              if (data.conversationId) setConversationId(data.conversationId)
              if (data.isCrisis) {
                setMessages(prev => [...prev, {
                  id: crypto.randomUUID(),
                  role: 'assistant',
                  content: CRISIS_MESSAGE,
                  created_at: new Date().toISOString(),
                }])
              }
            }
          } catch {}
        }
      }
    } catch {
      setMessages(prev => prev.map(m =>
        m.id === assistantId ? { ...m, content: '呼噜... 包子刚才走神了，能再说一遍吗？' } : m
      ))
      setCatState({ expression: 'concerned' })
    } finally {
      setIsLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex flex-col h-screen bg-amber-50">
      {/* Header */}
      <header className="bg-white shadow-sm px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-xl">🐱</div>
          <div>
            <h1 className="font-semibold text-gray-800">包子</h1>
            <p className="text-xs text-gray-500">心理治疗师 · 加菲猫</p>
          </div>
        </div>
        <button
          onClick={() => setShowMoodPicker(true)}
          className="text-sm bg-amber-100 hover:bg-amber-200 text-amber-700 px-3 py-1.5 rounded-full transition-colors"
          aria-label="记录今日心情"
        >
          今日心情
        </button>
      </header>

      {/* Cat display */}
      <div className="flex justify-center py-4 bg-gradient-to-b from-amber-50 to-orange-50">
        <BaoziCat state={catState} size={160} />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3" role="log" aria-live="polite" aria-label="对话记录">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 text-sm mt-8">
            <p>包子在等你开口喵~</p>
            <p className="mt-1 text-xs">说说今天怎么样？</p>
          </div>
        )}
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isLoading && messages[messages.length - 1]?.content === '' && (
          <div className="flex gap-1 ml-12">
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-100 px-4 py-3">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="和包子说说话..."
            rows={1}
            className="flex-1 resize-none rounded-2xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 max-h-32"
            style={{ minHeight: '44px' }}
            aria-label="输入消息"
          />
          <button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="w-11 h-11 rounded-full bg-amber-400 hover:bg-amber-500 disabled:bg-gray-200 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors flex-shrink-0"
            aria-label="发送消息"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1.5 text-center">Enter 发送 · Shift+Enter 换行</p>
      </div>

      {showMoodPicker && (
        <MoodPicker onClose={() => setShowMoodPicker(false)} />
      )}
    </div>
  )
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'
  return (
    <div className={`flex gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-amber-200 flex items-center justify-center text-sm flex-shrink-0 mt-1">
          🐱
        </div>
      )}
      <div
        className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? 'bg-amber-400 text-white rounded-tr-sm'
            : 'bg-white text-gray-700 shadow-sm rounded-tl-sm'
        }`}
      >
        {message.content || (
          <span className="text-gray-400 italic">包子正在思考...</span>
        )}
      </div>
    </div>
  )
}
