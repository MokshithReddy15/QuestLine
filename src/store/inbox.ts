import { createId } from '../lib/id'
import type { Game } from '../types/game'
import type { Thread, MessageData } from '../data/social'
import { useGame } from './useGameStore'

function receive(g: Game, message: MessageData, read = false) {
  const s = g.social!
  const id = message.author
  const previous = s.threads.find(t => t.id === id)
  const thread: Thread = {
    id, title: id, group: false, items: [...(previous?.items ?? []), message],
    unread: read ? 0 : (previous?.unread ?? 0) + 1,
  }
  return { ...s, threads: [thread, ...s.threads.filter(t => t.id !== id)] }
}

export function simulateIncoming(name: string, kind: 'friend' | 'message') {
  const { game: g, save, notify, updateProfile } = useGame.getState()
  const p = g.profile
  if (g.blocked.includes(name)) return notify('Player blocked')
  const friend = g.friends.includes(name)
  if (kind === 'friend') {
    if (!p.friendRequests) return notify('Friend requests are off')
    if (friend || g.requests.includes(name) || g.sent.includes(name)) return notify('Already connected or pending')
    save({ requests: [...g.requests, name] })
    return
  }
  const message = { author: name, text: 'Want to work on a quest together?', id: createId(), time: Date.now() }
  if (p.messages === 'Nobody' || (!friend && p.messages === 'Friends only')) return notify('Blocked by your message settings')
  if (p.messages === 'Message requests' && !friend && !p.approved.includes(name)) {
    if (p.messageRequests.some(m => m.author === name)) return notify('Request already pending')
    updateProfile({ messageRequests: [...p.messageRequests, message] })
    return
  }
  const viewing = useGame.getState().page === 'Social' && g.social?.active === name
  save({ social: receive(g, message, viewing) })
  if (p.chatAlerts && !viewing) notify('New chat from ' + name)
}

export function resolveMessage(message: MessageData, accept: boolean) {
  const { game: g, save } = useGame.getState()
  const p = g.profile
  if (!p.messageRequests.some(m => m.id === message.id) || g.blocked.includes(message.author)) return
  save({
    profile: { ...p, messageRequests: p.messageRequests.filter(m => m.id !== message.id),
      approved: accept ? [...new Set([...p.approved, message.author])] : p.approved },
    social: accept ? receive(g, message, true) : g.social,
  })
}

export function clearHistory(id?: string) {
  const { game: g, save, set, typingFrom } = useGame.getState()
  if (!id || typingFrom === id) set({typingFrom:undefined})
  const s = g.social!
  const clear = (thread: Thread) => ({ ...thread, items: [], unread: 0 })
  const threads = s.threads.map(t => !id || t.id === id ? clear(t) : t)
  const chatLog = { ...g.chatLog }
  if (!id) {
    for (const code of Object.keys(chatLog)) chatLog[code] = chatLog[code].map(clear)
  } else if (chatLog[g.squad.code]) {
    chatLog[g.squad.code] = chatLog[g.squad.code].map(t => t.id === id ? clear(t) : t)
  }
  const messages = { ...g.messages }
  if (id) delete messages[id]
  save({ social: { ...s, threads }, chatLog, messages: id ? messages : {},
    profile: id ? g.profile : { ...g.profile, messageRequests: [] } })
}
