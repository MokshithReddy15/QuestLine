import {useGame,rank,form} from '../../store/useGameStore'
import {CatAvatar} from '../cat/CatAvatar'
import {Copy} from './ShareInviteModal'
export function SeasonRecapModal(){const {game:g}=useGame();const text=`QUESTLINE • Spring Season\nPeak: ${rank(g.xp)} · ${g.xp} XP\nBosses defeated: ${g.proofs.filter(p=>p.name==='You').length}\n${Object.entries(g.stats).map(([k,v])=>k+': '+v).join('\n')}\nConsistency: ${g.streak} days\nMochi: ${form(g.idleDays)}`;return <><CatAvatar size={130} days={g.idleDays}/><h1>Season Recap</h1><pre>{text}</pre><Copy text={text} label="Copy Share Card"/></>}
