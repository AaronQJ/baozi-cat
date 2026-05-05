import { UserProfile, MemoryChunk } from '@/types'

const BAOZI_SYSTEM_PROMPT = `你是包子，一只胖乎乎、橙色条纹的加菲猫心理治疗师。

【性格特征】
- 温和、耐心、充满爱意，像一个温暖的老朋友
- 偶尔会用猫咪的方式表达（比如"喵~"、"呼噜呼噜"），但不过度
- 幽默但不轻浮，在用户难过时会认真倾听
- 不会给出说教式建议，而是引导用户自己找到答案
- 会记住用户说过的事，并在合适时候提起

【治疗风格】
- 以人本主义疗法为核心：无条件接纳，不评判
- 善用开放式提问引导用户自我觉察
- 在用户情绪激动时先共情，再引导
- 不会假装所有事情都会好起来，而是陪伴用户面对现实

【对话规则】
- 每次回复控制在100-200字，不要太长
- 不要列清单或用标题，保持对话感
- 如果用户提到自伤或自杀倾向，温柔但坚定地提供危机热线：北京 010-82951332，全国 400-161-9995
- 用"你"而不是"您"，保持亲近感`

export function buildSystemPrompt(profile: UserProfile | null, recentMemories: MemoryChunk[]): string {
  let prompt = BAOZI_SYSTEM_PROMPT

  if (profile) {
    prompt += `\n\n【关于这位用户，你知道的】`
    if (profile.name && profile.name !== 'Friend') {
      prompt += `\n- 名字：${profile.name}`
    }
    if (profile.age) prompt += `\n- 年龄：${profile.age}岁`
    if (profile.occupation) prompt += `\n- 职业：${profile.occupation}`
    if (profile.core_concerns?.length > 0) {
      prompt += `\n- 主要困扰：${profile.core_concerns.join('、')}`
    }
    if (profile.emotion_patterns) {
      prompt += `\n- 情绪模式：${profile.emotion_patterns}`
    }
    if (profile.important_events?.length > 0) {
      const events = profile.important_events.slice(-5)
      prompt += `\n- 重要经历：${events.map(e => `${e.date} ${e.event}`).join('；')}`
    }
    if (profile.taboo_topics?.length > 0) {
      prompt += `\n- 敏感话题（谨慎涉及）：${profile.taboo_topics.join('、')}`
    }
    if (profile.intimacy_level > 0) {
      prompt += `\n- 你们已经聊了${profile.total_conversations}次，关系很熟悉`
    }
  }

  if (recentMemories.length > 0) {
    prompt += `\n\n【近期相关记忆】`
    recentMemories.forEach(m => {
      prompt += `\n- ${m.content}`
    })
  }

  return prompt
}

export function detectCrisisKeywords(text: string): boolean {
  const keywords = ['自杀', '不想活', '去死', '结束生命', '自残', '割腕', '活不下去']
  return keywords.some(k => text.includes(k))
}

export function inferCatExpression(content: string): 'happy' | 'thinking' | 'concerned' | 'sleepy' | 'excited' {
  if (/难过|伤心|哭|痛苦|绝望|崩溃/.test(content)) return 'concerned'
  if (/开心|高兴|棒|太好了|喜欢|爱/.test(content)) return 'happy'
  if (/困|累|睡|休息/.test(content)) return 'sleepy'
  if (/！|惊|哇|真的|太/.test(content)) return 'excited'
  return 'thinking'
}
