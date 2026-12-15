import {Fragment,useRef,useState} from 'react'
import {Search,Pin,Reply,CheckCheck,Send,Plus,Smile,X,PinOff,Route,Medal} from 'lucide-react'
import {MessageScrollerProvider,MessageScroller,MessageScrollerViewport,MessageScrollerContent,MessageScrollerButton} from '@/components/ui/message-scroller'
import {Message} from '@/components/ui/message'
import {Bubble,BubbleContent} from '@/components/ui/bubble'
import {Marker} from '@/components/ui/marker'
import {Attachment} from '@/components/ui/attachment'
import {openPlayer} from '../../Lobby'
import {Avatar} from './FriendsActivityPanel'
import {useSocial,send,updateThread} from './useSocial'
import {active,useGame} from '../../store/useGameStore'
import {clock,type MessageData} from '../../data/social'
const reactions=['⚡','🔥','👏','🐾']
function date(time:number){const d=new Date(time),today=new Date();if(d.toDateString()===today.toDateString())return 'Today';today.setDate(today.getDate()-1);return d.toDateString()===today.toDateString()?'Yesterday':d.toLocaleDateString()}
type Draft={text:string;quote?:string}
export function Conversation({full,draft,change,show}:{full:boolean;draft:Draft;change:(d:Draft)=>void;show:(id:string)=>void}){
 const {thread,posts}=useSocial(),{game}=useGame(),map=active(game),node=map.nodes.find(n=>n.id===map.current)??map.nodes[0]
 const [query,search]=useState(''),[searching,find]=useState(false),[pins,pin]=useState(false),[menu,popup]=useState(''),input=useRef<HTMLTextAreaElement>(null)
 const items=thread.items.filter(m=>(!pins||m.pinned)&&[m.text,m.card?.title,m.author].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 function patch(id:string,change:Partial<MessageData>){updateThread(thread.id,{items:thread.items.map(m=>m.id===id?{...m,...change}:m)})}
 function submit(text=draft.text,card?:MessageData['card']){if(!text.trim()&&!card)return;send(text.trim(),card,draft.quote);change({text:''});popup('');pin(false);search('');find(false);input.current?.focus()}
 return <>{full&&<div className="chat-utilities"><button aria-pressed={searching} title="Search messages" onClick={()=>{find(!searching);search('')}}><Search/></button><button title="Pinned proofs" aria-pressed={pins} onClick={()=>pin(!pins)}><Pin/></button></div>}
 {searching&&<input autoFocus placeholder="Search in conversation" aria-label="Search in conversation" type="search" value={query} onChange={e=>search(e.target.value)}/>}
 <MessageScrollerProvider autoScroll key={`${thread.id}-${pins}-${searching}-${thread.items.length}`}><MessageScroller className="transcript"><MessageScrollerViewport><MessageScrollerContent role="log" aria-label="Messages" className="messages">
 {!items.length&&<p>{pins?'No pinned proofs':query?'No matching messages':'Start the conversation'}</p>}
 {items.map((m,i)=>{const mine=m.author==='You',last=items[i-1],divider=!last||date(last.time)!==date(m.time),first=divider||last.author!==m.author,postId=m.card?.postId
 return <Fragment key={m.id}>{divider&&<Marker className="date-divider"><small>{date(m.time)}</small></Marker>}
 <Message align={mine?'end':'start'} className={first?'burst':''}>{!mine&&(first?<button aria-label={'View '+m.author} onClick={()=>openPlayer(m.author)}><Avatar name={m.author} size={29}/></button>:<span style={{width:29}}/>)}
 <Bubble align={mine?'end':'start'}><BubbleContent className="chat-text" tabIndex={full?0:undefined}>{!mine&&first&&thread.group&&<b>{m.author}</b>}{m.quote&&<blockquote>{m.quote}</blockquote>}{m.text}
 {m.card&&<Attachment className="shared-card"><button disabled={!postId} onClick={()=>postId&&show(postId)}>{m.card.type==='Roadmap'?<Route/>:<Medal/>}<span><small>{m.card.type}{m.pinned?' • Pinned':''}</small>{m.card.title}</span></button></Attachment>}
 <time>{m.reaction} {clock(m.time)}{mine&&full&&<CheckCheck aria-label="Read"/>}</time>
 {full&&<span className="reaction-bar">{reactions.map(r=><button key={r} aria-pressed={m.reaction===r} onClick={()=>patch(m.id,{reaction:m.reaction===r?undefined:r})}>{r}</button>)}<button title="Reply" onClick={()=>{change({...draft,quote:m.author+': '+(m.text||m.card?.title)});input.current?.focus()}}><Reply/></button>{m.card&&<button title={m.pinned?'Unpin':'Pin'} onClick={()=>patch(m.id,{pinned:!m.pinned})}>{m.pinned?<PinOff/>:<Pin/>}</button>}</span>}
 </BubbleContent></Bubble></Message></Fragment>})}</MessageScrollerContent></MessageScrollerViewport><MessageScrollerButton/></MessageScroller></MessageScrollerProvider>
 <div className="chat-input">{draft.quote&&<div className="row quoted"><span>{draft.quote}</span><button title="Cancel reply" onClick={()=>change({text:draft.text})}><X/></button></div>}
 {menu&&<div className={'chat-menu '+menu}>{menu==='emoji'?reactions.map(r=><button key={r} onClick={()=>{change({...draft,text:draft.text+r});popup('');input.current?.focus()}}>{r}</button>):<><button onClick={()=>submit(map.title,{type:'Roadmap',title:node.title})}><Route/>Share current milestone</button>{posts.filter(p=>p.kind==='Proof'||p.kind==='Achievement').map(p=><button key={p.id} onClick={()=>submit(p.author+': '+p.text,{type:'Proof',title:p.title||p.road,postId:p.id})}><Medal/>{p.author} · {p.title||'Photo proof'}</button>)}<button onClick={()=>submit('A little nudge — ready for the next quest?')}>Send a nudge</button></>}</div>}
 <div className="row"><button title="Share a milestone or proof" aria-expanded={menu==='share'} onClick={()=>popup(menu==='share'?'':'share')}><Plus/></button>{full&&<button title="Emoji picker" onClick={()=>popup(menu==='emoji'?'':'emoji')}><Smile/></button>}
 <textarea ref={input} rows={1} maxLength={2000} aria-label="Message" placeholder="Write a message…" value={draft.text} onChange={e=>change({...draft,text:e.target.value})} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing&&e.keyCode!==229){e.preventDefault();submit()}}}/><button title="Send" className="send-button" disabled={!draft.text.trim()} onClick={()=>submit()}><Send/></button></div></div></>
}
