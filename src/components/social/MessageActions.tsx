import { useEffect, useRef, useState } from 'react'
import { Copy, Pencil, Pin, Reply, Trash2, X } from 'lucide-react'
import type { MessageData } from '../../data/social'
import { useGame } from '../../store/useGameStore'
import { updateThread } from './useSocial'

export const reactions = ['❤️','😂','🔥','👍','😭','🎉']
export function reactionsFor(m: MessageData): Record<string,string> {
  return m.reactions ?? (m.reaction ? { You: m.reaction } : {})
}

type Props = {
  message: MessageData
  threadId: string
  close: () => void
  reply: () => void
}

export function MessageActions({message:m, threadId, close, reply}: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [action, choose] = useState('')
  const [text, write] = useState(m.text)
  const mine = m.author === 'You'
  const votes = reactionsFor(m)
  useEffect(() => { ref.current?.showModal() }, [])

  function change(patch: Partial<MessageData> | null) {
    const thread = useGame.getState().game.social!.threads.find(t => t.id === threadId)
    if (!thread) return
    const kept = patch ? thread.items : thread.items.filter(i => i.id !== m.id)
    const items = kept.map(i => {
      if (i.id === m.id) return { ...i, ...patch }
      if (i.quoteId === m.id && (!patch || patch.deleted)) return { ...i, quote: 'Message deleted' }
      return i
    })
    updateThread(threadId, { items })
    close()
  }

  function react(emoji:string) {
    const next = { ...votes }
    if (next.You === emoji) delete next.You
    else next.You = emoji
    change({ reactions: next, reaction: undefined })
  }

  return <dialog className="message-options" ref={ref} aria-label="Message actions" onCancel={e => { e.stopPropagation(); close() }}
    onClick={e => { if (e.target === ref.current) close() }}>
    <article>
      <div className="row"><b>{m.author}</b><button aria-label="Close actions" onClick={close}><X /></button></div>
      {action === 'edit' ? <>
        <textarea aria-label="Edit message" maxLength={2000} autoFocus value={text} onChange={e => write(e.target.value)} />
        <button className="black" disabled={!text.trim()} onClick={() => change({text:text.trim(), edited:true})}>Save changes</button>
      </> : action === 'delete' ? <>
        <p>Delete this message?</p>
        <button className="outline-btn" onClick={() => change(null)}>Delete for me</button>
        {mine && !m.deleted && <button className="black" onClick={() => change({
          deleted:true, text:'Message deleted', quote:undefined, quoteId:undefined, card:undefined,
          reaction:undefined, reactions:undefined, edited:false, pinned:false,
        })}>Delete for everyone</button>}
        <button onClick={close}>Cancel</button>
      </> : <>
        <p>{m.text || m.card?.title}</p>
        {!m.deleted && <>
          <div className="emoji-row">{reactions.map(r => <button key={r} aria-pressed={votes.You===r} onClick={() => react(r)}>{r}</button>)}</div>
          {Object.keys(votes).length > 0 && <small>{Object.entries(votes).map(([who,r]) => who+' '+r).join(' · ')}</small>}
          <button onClick={reply}><Reply /> Reply</button>
          <button onClick={async () => {
            try { await navigator.clipboard.writeText(m.text || m.card?.title || ''); close() }
            catch { window.prompt('Copy message',m.text || m.card?.title) }
          }}><Copy /> Copy</button>
          <button onClick={() => change({pinned:!m.pinned})}><Pin /> {m.pinned ? 'Unpin' : 'Pin'}</button>
          {mine && !m.card && <button onClick={() => choose('edit')}><Pencil /> Edit</button>}
        </>}
        <button onClick={() => choose('delete')}><Trash2 /> Delete</button>
      </>}
    </article>
  </dialog>
}
