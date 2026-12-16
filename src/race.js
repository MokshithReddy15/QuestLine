import {levelFor} from './store/profile'
import {nearby,person,score,modes,team} from './world'
import {rivals} from './data/mockData'

export const fmt=x=>x.toLocaleString('en-US')
export const fixed=['Solo','Duo','Trio','Quad']
export function athlete(g,name){
 const me=name==='You'
 const member=g.squad.members.find(v=>v.name===name)
 const p=me?{name,xp:g.xp,idleDays:g.idleDays}:member??person(name)
 const seed=[...name].reduce((sum,c)=>sum+c.charCodeAt(0),0)
 const level=me?levelFor(g):({Alex:21,Chloe:16,Sam:14}[name]??Math.max(1,Math.round(p.xp/52)))
 const variant=me?0:({Alex:1,Chloe:2,Sam:3}[name]??(seed%2)+1)
 return {...p,level,variant,me,streak:me?g.streak:(name==='Alex'?18:p.idleDays>5?0:seed%19+1),
 bosses:me?g.maps.reduce((a,m)=>a+m.nodes.filter(n=>(n.kind==='Boss'||n.challenge)&&n.done).length,0):(name==='Alex'?7:seed%9)}
}
export function race(g,filter,category){
 const group=filter==='My Group',t=g.squad
 const set=filter==='Friends'?g.friends:group?t.members.map(x=>x.name):
 (filter==='Nearby Rivals'?nearby(g):filter==='Categories'?rivals.filter(r=>r.category===category):rivals).map(x=>x.name)
 const scaled=group&&(t.rule==='Consistency'||(!t.shared&&t.rule!=='Season XP'))
 const rows=[...new Set(['You',...set])].filter(name=>!g.blocked.includes(name)).map(name=>{
   const p=athlete(g,name)
   return {...p,value:scaled?score(g,p.me?null:p):p.xp}
 }).sort((a,b)=>b.value-a.value||a.name.localeCompare(b.name))
 const max=scaled?100:Math.max(1200,Math.ceil(rows[0].value/1200)*1200)
 const mine=rows.findIndex(p=>p.me)
 const ranked=rows.map((p,i)=>({...p,place:i+1,pct:p.value*100/max}))
 return {rows:ranked,mine,max,unit:scaled?'%':' XP',gap:mine?rows[mine-1].value-rows[mine].value:0}
}
export function selectMode(t,mode){
 if(t.mode===mode)return {squad:t}
 if(t.owner!=='You')return {dialog:'leave'}
 if(mode==='Solo'&&(t.members.length||t.pending.length))return {dialog:'leave'}
 if(t.members.length+1>modes[mode]||t.pending.length+t.members.length+1>modes[mode])return {dialog:'capacity'}
 if(mode==='Solo')return {squad:team()}
 const a=t.mode==='Solo'?team(mode):{...t,mode,limit:modes[mode],name:t.name==='My '+t.mode?'My '+mode:t.name}
 if(mode!=='Custom')delete a.rule
 return {squad:a}
}
export function requestReply(g,name,accept){
 return {requests:g.requests.filter(v=>v!==name),friends:accept?[...new Set([...g.friends,name])]:g.friends}
}
