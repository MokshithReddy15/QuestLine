import { createId } from '../../lib/id'
import {StudioHistory} from '../../store/history'
import {useGame,active} from '../../store/useGameStore'
import {node} from '../../data/mockData'
import {GitFork} from 'lucide-react'
export function CreativeToolbar(){const {game,save,set,map,notify}=useGame(),m=active(game);return <><StudioHistory/>{(['Phase','Quest','Boss'] as const).map(kind=><button key={kind} onClick={()=>{const n=node(kind,'New '+kind,Math.max(...m.nodes.map(p=>p.position.x))+180,250,0,kind==='Boss'?500:50);map({nodes:[...m.nodes,n]});set({selected:n.id});notify('Drag handles to connect. Select a line to remove it.')}}>+ {kind}</button>)}<button title="Fork & Remix" aria-label="Fork & Remix" onClick={()=>{save({maps:[...game.maps,{...structuredClone(m),nodes:m.nodes.map(v=>({...structuredClone(v),award:v.done?{xp:0,checks:[]}:undefined,parts:Object.fromEntries(v.steps.map((_,i)=>[v.id+':'+i,{xp:0}]))})),title:m.title+' · Remix',id:createId()}],active:game.maps.length});set({selected:''});notify('Editable copy saved')}}><GitFork/>Fork</button></>}
