import {motion} from 'motion/react'
import {form,weight} from '../../store/useGameStore'
export function CatAvatar({days=0,size=52,variant=0}:{days?:number;size?:number;variant?:number}){
 const asleep=days>=21, sprite=asleep?3:variant%3
 const image=<motion.img src={`/cat-${sprite}.webp`} alt={form(days)+' cat'} className="kitty" width={size} height={size*.85} style={{height:size*.85,objectFit:'contain',objectPosition:'bottom',flexShrink:0,transformOrigin:'bottom'}} initial={false} animate={{scaleX:asleep?1:.93+weight(days)*.003}} transition={{type:'spring',damping:22,stiffness:220}}/>
 return asleep?<span className="q-sleep" style={{width:size,fontSize:size*.18}}>{image}</span>:image
}
