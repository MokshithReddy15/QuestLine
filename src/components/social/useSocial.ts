import {useGame} from '../../store/useGameStore'
import type {MessageData,Post,Social,Thread} from '../../data/social'
export function updateSocial(change:Partial<Social>){const {game,save}=useGame.getState();save({social:{...game.social!,...change}})}
export function updateThread(id:string,change:Partial<Thread>){const s=useGame.getState().game.social!;updateSocial({threads:s.threads.map(t=>t.id===id?{...t,...change}:t)})}
export function openThread(id:string){const s=useGame.getState().game.social!;updateSocial({active:id,threads:s.threads.map(t=>t.id===id?{...t,unread:0}:t)})}
export function send(text:string,card?:MessageData['card'],quote?:string){const s=useGame.getState().game.social!;const t=s.threads.find(t=>t.id===s.active)!;updateThread(t.id,{items:[...t.items,{id:crypto.randomUUID(),author:'You',time:Date.now(),text,card,quote,pinned:card?.type==='Proof'}]})}
export function useSocial(){const g=useGame(s=>s.game),s=g.social!;const proofs:Post[]=g.proofs.map((p,i)=>({id:'proof-'+(g.proofs.length-i),author:p.name,time:p.time??s.since-(i+2)*86400000,road:p.road??'Full-Stack Backend Engineer',kind:'Proof',text:p.detail,title:p.title,image:p.image,count:p.respect,xp:p.gain,squad:true}));return {...s,posts:[...s.posts,...proofs],thread:s.threads.find(t=>t.id===s.active)!}}
