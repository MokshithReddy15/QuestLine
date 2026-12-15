import {Plus,Sparkles,Flame,Zap} from 'lucide-react'
import {CatAvatar} from '../cat/CatAvatar'
import {useGame,active,weight,rank,multiplier} from '../../store/useGameStore'
import {TopNav} from '../layout/TopNav'
export function Meter({value}:{value:number}){return <span className="meter"><i style={{width:value+'%'}}/></span>}
export function TopHud(){const {game:g,set,map,notify,page}=useGame()
function recalibrate(){const m=active(g),over=m.nodes.filter(n=>!n.done&&n.due<0);map({nodes:m.nodes.map(n=>over.includes(n)?{...n,due:Math.ceil((over.indexOf(n)+1)*10/over.length)}:n)});notify(over.length?`${over.length} overdue redistributed across 10 days · streak preserved`:'No overdue quests · streak preserved')}
return <><header><button className="brand" onClick={()=>set({page:'Map',selected:''})}><img src="/face.png" alt=""/>Questline</button><TopNav/><div className="actions"><button onClick={recalibrate} aria-label="AI Recalibrate" title="AI Recalibrate"><Sparkles/><span>AI Recalibrate</span></button><button className="black" onClick={()=>set({dialog:'architect'})}><Plus/>New Questline</button></div></header>
{page!=='Social'&&<div className="hud"><button onClick={()=>set({page:'Profile',selected:''})}><CatAvatar size={53} days={g.idleDays}/><div><div className="row"><b>Lv. {18+Math.floor((g.xp-840)/500)}</b><code>Weight {weight(g.idleDays)}%</code></div><Meter value={weight(g.idleDays)}/></div></button>
<button onClick={()=>set({page:'Arena',selected:''})}><div className="season"><small>Spring Season</small><b>Day {g.day} / 90</b></div><img alt="" src="/laurel.png" className="laurel"/><div><div className="row"><b>{rank(g.xp)}</b><code>{g.xp%1200} / 1,200 XP</code></div><Meter value={g.xp%1200/12}/></div></button>
<button onClick={()=>set({page:'Quests',selected:''})}><Zap/><div><div className="row"><b>Daily XP</b><code>{g.daily} / 500</code></div><Meter value={g.daily/5}/></div><code className="boost" title={`${g.streak} day streak`}><Flame/>{multiplier(g.streak)}x</code></button></div>}<TopNav mobile/></>}
