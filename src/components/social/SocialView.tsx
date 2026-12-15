import {useGame} from '../../store/useGameStore'
import {useEffect,useState} from 'react'
import {FriendsActivityPanel} from './FriendsActivityPanel'
import {SocialFeed} from './SocialFeed'
import {TeamChatPanel} from './TeamChatPanel'
import {openThread} from './useSocial'
export function SocialView(){
 const [tab,choose]=useState('Feed'),[focus,mark]=useState<{id:string}>(),[collapsed,collapse]=useState(false),[,refresh]=useState(0)
 useEffect(()=>{const id=setInterval(()=>refresh(t=>t+1),60000);return()=>clearInterval(id)},[])
 const request=useGame(s=>s.chatOpen)
 useEffect(()=>{if(request){choose('Chat');collapse(false);useGame.getState().set({chatOpen:0})}},[request])
 function show(id:string){choose('Feed');mark({id})}
 function chat(name?:string){if(name)openThread(name);collapse(false);choose('Chat');if(innerWidth<920)window.scrollTo(0,0)}
 return <section className="social"><h1>Social</h1><div className="social-switch filters">{['Feed','Activity','Chat'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>choose(t)}>{t}</button>)}</div><div className="social-grid" data-tab={tab}><FriendsActivityPanel show={show} chat={chat}/><SocialFeed focus={focus} shared={()=>chat()}/><TeamChatPanel collapsed={collapsed} collapse={collapse} show={show}/></div></section>
}
