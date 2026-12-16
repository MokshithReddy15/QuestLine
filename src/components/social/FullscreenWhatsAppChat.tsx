import { createId } from '../../lib/id'
import {presence} from '../../store/profile'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {motion} from 'motion/react'
import {Plus,Minimize2,ArrowLeft,X} from 'lucide-react'
import {clock} from '../../data/social'
import {Avatar} from './FriendsActivityPanel'
import {ChatIdentity} from './TeamChatPanel'
import {openThread,updateSocial,useSocial} from './useSocial'
import {useGame} from '../../store/useGameStore'
export function FullscreenWhatsAppChat({children,close}:{children:ReactNode;close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),[search,query]=useState(''),[filter,choose]=useState('All'),[list,back]=useState(false),[create,toggle]=useState(false),[name,write]=useState('')
 const {threads,thread}=useSocial(),game=useGame(s=>s.game),members=game.squad.members
 useEffect(()=>{const el=dialog.current!;el.showModal();return()=>el.close()},[])
 const filtered=threads.filter(t=>(filter==='All'||(filter==='Unread'?t.unread>0:filter==='Squads'?t.group:!t.group))&&[t.title,...t.items.map(m=>m.text+' '+(m.card?.title??''))].some(s=>s.toLowerCase().includes(search.trim().toLowerCase()))).sort((a,b)=>(b.items.at(-1)?.time??0)-(a.items.at(-1)?.time??0))
 return <motion.dialog ref={dialog} aria-label="Fullscreen chat" className="full-chat" data-list={list} onCancel={e=>{e.preventDefault();close()}} initial={{opacity:0,scale:.94,x:'3%'}} animate={{opacity:1,scale:1,x:0}} exit={{opacity:0,scale:.96}} transition={{type:'spring',stiffness:340,damping:33}}>
 <div className="conversations"><div className="row"><h1>Chats</h1>{members.length>0&&<button title="New Squad Chat" onClick={()=>toggle(!create)}>{create?<X/>:<Plus/>}</button>}<button className="mobile-chat" title="Minimize chat list" onClick={close}><Minimize2/></button></div>
 {create&&<form className="row" onSubmit={e=>{e.preventDefault();if(!name.trim())return;const id=createId();updateSocial({active:id,threads:[{id,group:true,title:name.trim(),items:[],unread:0},...game.social!.threads]});toggle(false);write('');query('');choose('All');back(false)}}><input autoFocus aria-label="New squad chat name" placeholder="Name this squad chat" value={name} maxLength={48} onChange={e=>write(e.target.value)}/><button className="black" disabled={!name.trim()}>Create</button></form>}
 <input type="search" aria-label="Search squad or messages" value={search} onChange={e=>query(e.target.value)} placeholder="Search squad or messages…"/>
 <div className="row filters">{['All','Unread','Squads','Direct'].map(k=><button key={k} onClick={()=>choose(k)} aria-pressed={filter===k}>{k}</button>)}</div>
 <div className="chats-list">{filtered.map(t=>{const last=t.items.at(-1);return <button key={t.id} aria-current={thread.id===t.id} onClick={()=>{openThread(t.id);back(false)}}><span className="presence" data-away={!t.group&&presence(game,t.id)!=='Online'}><Avatar name={t.id} group={t.group} size={45}/></span><span className="thread-title"><b>{t.title}</b><span>{last?`${last.author}: ${last.text||last.card?.title}`:'No messages yet'}</span></span><span><code>{last&&clock(last.time)}</code>{!!t.unread&&<span className="unread">{t.unread}</span>}</span></button>})}{!filtered.length&&<p>No matching chats</p>}</div></div>
 <div className="active-chat"><div className="chat-head"><button title="Back to chats" className="mobile-chat" onClick={()=>back(true)}><ArrowLeft/></button><ChatIdentity thread={thread} full/><button title="Minimize to Side Panel" onClick={close}><Minimize2/></button></div>{children}</div></motion.dialog>
}
