import { createId } from '../../lib/id'
import {useGame} from '../../store/useGameStore'
import type {Game} from '../../types/game'
import type {MessageData,Post,Social,Thread} from '../../data/social'
export function updateSocial(change:Partial<Social>){const {game,save}=useGame.getState();save({social:{...game.social!,...change}})}
export function updateThread(id:string,change:Partial<Thread>){const s=useGame.getState().game.social!;updateSocial({threads:s.threads.map(t=>t.id===id?{...t,...change}:t)})}
export function openThread(id:string){const g=useGame.getState().game,s=g.social!;if(g.blocked.includes(id)||!s.threads.some(t=>t.id===id))return;updateSocial({active:id,threads:s.threads.map(t=>t.id===id?{...t,unread:0}:t)})}
function outgoing(text: string, card?: MessageData['card'], quote?: string, quoteId?: string): MessageData {
  return { id: createId(), author: 'You', time: Date.now(), text, card, quote, quoteId, pinned: card?.type === 'Proof' }
}

export function send(text: string, card?: MessageData['card'], quote?: string, quoteId?: string) {
  const social = useGame.getState().game.social!
  const thread = social.threads.find(t => t.id === social.active)
  if (thread) updateThread(thread.id, { items: [...thread.items, outgoing(text, card, quote, quoteId)] })
}

type Recipient = Pick<Thread, 'id' | 'title' | 'group'>

export function shareRecipients(game: Game) {
  const recipients = new Map<string, Recipient>()
  const recent = [...game.social!.threads].sort((a, b) =>
    (b.items.at(-1)?.time ?? 0) - (a.items.at(-1)?.time ?? 0))
  for (const { id, title, group } of recent) {
    if (id !== 'Notes' && !game.blocked.includes(id)) recipients.set(id, { id, title, group })
  }
  for (const name of game.friends) {
    if (!game.blocked.includes(name) && !recipients.has(name)) {
      recipients.set(name, { id: name, title: name, group: false })
    }
  }
  return recipients
}

export function sharePost(post: Post, ids: string[]) {
  const { game } = useGame.getState()
  const recipients = shareRecipients(game)
  const selected = new Set(ids)
  if (!selected.size || ids.some(id => !recipients.has(id))) return false

  // Use the stored threads so sharing cannot discard hidden messages or change unread counts.
  const threads = new Map(game.social!.threads.map(t => [t.id, t]))
  for (const id of selected) {
    const thread = threads.get(id) ?? { ...recipients.get(id)!, items: [], unread: 0 }
    const message = outgoing(post.author + ': ' + post.text, {
      title: post.title || post.road, type: post.kind, postId: post.id,
    })
    threads.set(id, { ...thread, items: [...thread.items, message] })
  }
  updateSocial({ threads: [...threads.values()] })
  return true
}
export function useSocial(){const g=useGame(s=>s.game),s=g.social!;const proofs:Post[]=g.proofs.map((p,i)=>({id:'proof-'+(g.proofs.length-i),author:p.name,time:p.time??s.since-(i+2)*86400000,road:p.road??'Full-Stack Backend Engineer',kind:'Proof',text:p.detail,title:p.title,image:p.image,count:p.respect,xp:p.gain,squad:true}));const threads=s.threads.filter(t=>!g.blocked.includes(t.id)).map(t=>({...t,unread:t.group&&g.squad.muted?0:t.unread,items:t.items.filter(i=>!g.blocked.includes(i.author))}))
 const posts=[...s.posts,...proofs].filter(p=>!g.blocked.includes(p.author)).map(p=>({...p,squad:g.squad.mode!=='Solo'&&p.squad&&(p.author==='You'?(p.groupCode?p.groupCode===g.squad.code:p.road===g.maps[g.active].title):g.squad.members.some(f=>f.name===p.author))}))
 return {...s,threads,posts,thread:threads.find(t=>t.id===s.active)??threads[0]}}
