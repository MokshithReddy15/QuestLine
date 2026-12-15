import {useState,useEffect} from 'react'
import {PostComposer} from './PostComposer'
import {FeedPostCard} from './FeedPostCard'
import {ShareToChat} from './ShareToChat'
import type {Post} from '../../data/social'
import {updateSocial,useSocial} from './useSocial'
import {useGame} from '../../store/useGameStore'
export function SocialFeed({focus}:{focus?:{id:string}}){
 const [sharing,setSharing]=useState<Post | null>(null)
 const [filter,select]=useState('All Updates'),[popular,sort]=useState(false),[highlight,mark]=useState('')
 const {posts,interactions}=useSocial(),{game}=useGame()
 useEffect(()=>{if(!focus)return;select('All Updates');mark(focus.id);const frame=requestAnimationFrame(()=>document.getElementById('post-'+focus.id)?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));const timer=setTimeout(()=>mark(''),2400);return()=>{cancelAnimationFrame(frame);clearTimeout(timer)}},[focus])
 const count=(p:typeof posts[number])=>p.count+Number(!!interactions[p.id]?.liked)
 const list=posts.filter(p=>filter==='All Updates'||(filter==='Friends Only'?game.friends.includes(p.author):filter==='Squad Only'?p.squad:filter==='Suggestions'?['Suggestion','New roadmap'].includes(p.kind):['Achievement','Proof'].includes(p.kind))).sort((a,b)=>(popular?count(b)-count(a):0)||b.time-a.time)
 return <div className="feed-column"><div className="row filters">{['All Updates','Achievements','Suggestions',game.squad.mode==='Solo'?'Friends Only':'Squad Only'].map(k=><button key={k} aria-pressed={filter===k} onClick={()=>select(k)}>{k}</button>)}</div><PostComposer publish={p=>{updateSocial({posts:[{...p,mapId:game.maps[game.active].id,groupCode:game.squad.code},...game.social!.posts]});select('All Updates');sort(false)}}/>
 <label className="sort-feed">Sort by: <select aria-label="Sort by" value={popular?'Popular':'Recent'} onChange={e=>sort(e.target.value==='Popular')}><option>Recent</option><option>Popular</option></select></label>
 {!list.length&&<div className="sheet feed-post">No updates in this filter yet.</div>}
 {list.map(p=><FeedPostCard key={p.id} post={p} highlight={highlight===p.id} share={()=>setSharing(p)}/>)}
 {sharing && <ShareToChat post={sharing} close={()=>setSharing(null)} />}
 </div>
}
