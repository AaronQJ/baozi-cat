export type MoodType = 'happy' | 'sad' | 'anxious' | 'angry' | 'calm' | 'tired' | 'neutral'

export interface UserProfile {
  id: string
  name: string
  age?: number
  occupation?: string
  core_concerns: string[]
  important_events: ImportantEvent[]
  emotion_patterns: string
  taboo_topics: string[]
  intimacy_level: number
  total_conversations: number
  created_at: string
  updated_at: string
}

export interface ImportantEvent {
  date: string
  event: string
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface Conversation {
  id: string
  user_id: string
  messages: Message[]
  summary?: string
  created_at: string
  updated_at: string
}

export interface MoodEntry {
  id: string
  user_id: string
  mood: MoodType
  note?: string
  date: string
  created_at: string
}

export interface MemoryChunk {
  id: string
  user_id: string
  content: string
  importance: number
  created_at: string
}

export interface CatState {
  expression: 'happy' | 'thinking' | 'concerned' | 'sleepy' | 'excited'
  message?: string
}
