'use client'

import { useState } from 'react'
import { MoodType } from '@/types'

const MOODS: { type: MoodType; emoji: string; label: string; color: string }[] = [
  { type: 'happy', emoji: '😊', label: '开心', color: 'bg-yellow-100 border-yellow-300 text-yellow-700' },
  { type: 'calm', emoji: '😌', label: '平静', color: 'bg-blue-100 border-blue-300 text-blue-700' },
  { type: 'anxious', emoji: '😰', label: '焦虑', color: 'bg-orange-100 border-orange-300 text-orange-700' },
  { type: 'sad', emoji: '😢', label: '难过', color: 'bg-indigo-100 border-indigo-300 text-indigo-700' },
  { type: 'angry', emoji: '😤', label: '烦躁', color: 'bg-red-100 border-red-300 text-red-700' },
  { type: 'tired', emoji: '😴', label: '疲惫', color: 'bg-gray-100 border-gray-300 text-gray-700' },
  { type: 'neutral', emoji: '😐', label: '一般', color: 'bg-slate-100 border-slate-300 text-slate-700' },
]

interface MoodPickerProps {
  onClose: () => void
}

export default function MoodPicker({ onClose }: MoodPickerProps) {
  const [selected, setSelected] = useState<MoodType | null>(null)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function saveMood() {
    if (!selected) return
    setSaving(true)
    try {
      await fetch('/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood: selected, note }),
      })
      setSaved(true)
      setTimeout(onClose, 1200)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-end justify-center z-50"
      onClick={e => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="记录今日心情"
    >
      <div className="bg-white rounded-t-3xl w-full max-w-lg p-6 pb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">今天感觉怎么样？</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl" aria-label="关闭">×</button>
        </div>

        {saved ? (
          <div className="text-center py-8 text-amber-500">
            <div className="text-4xl mb-2">🐱</div>
            <p>包子记住了，谢谢你告诉我 🧡</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {MOODS.map(mood => (
                <button
                  key={mood.type}
                  onClick={() => setSelected(mood.type)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${
                    selected === mood.type
                      ? mood.color + ' border-current scale-105'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                  aria-pressed={selected === mood.type}
                >
                  <span className="text-2xl">{mood.emoji}</span>
                  <span className="text-xs font-medium">{mood.label}</span>
                </button>
              ))}
            </div>

            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="想说点什么吗？（可选）"
              rows={2}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:border-amber-400 mb-4"
              aria-label="心情备注"
            />

            <button
              onClick={saveMood}
              disabled={!selected || saving}
              className="w-full bg-amber-400 hover:bg-amber-500 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-colors"
            >
              {saving ? '保存中...' : '告诉包子'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
