import {useState,useEffect} from 'react'
import {PostComposer} from './PostComposer'
import {FeedPostCard} from './FeedPostCard'
import {send,updateSocial,useSocial} from './useSocial'
import {useGame} from '../../store/useGameStore'
export function SocialFeed({focus,shared}:{focus?:{id:string};shared:()=>void}){
 const [filter,select]=useState('All Updates'),[popular,sort]=useState(false),[highlight,mark]=useState('')
 const {posts,interactions,thread}=useSocial(),{game,notify}=useGame()
 useEffect(()=>{if(!focus)return;select('All Updates');mark(focus.id);const frame=requestAnimationFrame(()=>document.getElementById('post-'+focus.id)?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));const timer=setTimeout(()=>mark(''),2400);return()=>{cancelAnimationFrame(frame);clearTimeout(timer)}},[focus])
 const count=(p:typeof posts[number])=>p.count+Number(!!interactions[p.id]?.liked)
 const list=posts.filter(p=>filter==='All Updates'||(filter==='Squad Only'?p.squad:filter==='Suggestions'?['Suggestion','New roadmap'].includes(p.kind):['Achievement','Proof'].includes(p.kind))).sort((a,b)=>(popular?count(b)-count(a):0)||b.time-a.time)
 return <div className="feed-column"><div className="row filters">{['All Updates','Achievements','Suggestions','Squad Only'].map(k=><button key={k} aria-pressed={filter===k} onClick={()=>select(k)}>{k}</button>)}</div><PostComposer publish={p=>{updateSocial({posts:[p,...game.social!.posts]});select('All Updates');sort(false)}}/>
 <label className="sort-feed">Sort by: <select aria-label="Sort by" value={popular?'Popular':'Recent'} onChange={e=>sort(e.target.value==='Popular')}><option>Recent</option><option>Popular</option></select></label>
 {list.map(p=><FeedPostCard key={p.id} post={p} highlight={highlight===p.id} share={()=>{send(p.author+': '+p.text,{title:p.title||p.road,type:p.kind,postId:p.id});notify('Shared to '+thread.title);shared()}}/>)}</div>
}
