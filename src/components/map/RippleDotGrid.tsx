import {useGame} from '../../store/useGameStore'
import {useLayoutEffect, useRef, type RefObject} from 'react'
import type {Viewport} from '@xyflow/react'
import {useReducedMotion} from 'motion/react'
export interface RippleOrigin {x:number;y:number;timestamp:number}
export function RippleDotGrid({origin,viewport,graph,host:hostProp}:{origin?:RippleOrigin;viewport:Viewport;graph:RefObject<HTMLDivElement|null>;host?:HTMLDivElement|null}){
 const ref=useRef<HTMLCanvasElement>(null),loop=useRef<()=>void>(()=>{}),pulses=useRef<RippleOrigin[]>([]),view=useRef(viewport),animations=useGame(s=>s.game.profile.animations),reduce=useReducedMotion() || !animations
 useLayoutEffect(()=>{
 const canvasEl=ref.current,ctx2d=canvasEl?.getContext('2d'),hostEl=hostProp??graph.current;if(!canvasEl||!ctx2d||!hostEl)return;const canvas=canvasEl,ctx=ctx2d,host=hostEl;let raf=0,ox=0,oy=0,w=0,h=0
 function paint(){raf=0;const now=performance.now(),{x,y,zoom:z}=view.current
 const effects=pulses.current=pulses.current.filter(p=>now-p.timestamp<1100)
 const waves=effects.map(p=>({...p,age:(now-p.timestamp)/1000}))
 const tx=ox+x,ty=oy+y,spacing=24*(z<.48?Math.ceil(.48/z):1)
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(tx,ty);ctx.scale(z,z)
 const tau = 2 * Math.PI
 const theme = getComputedStyle(canvas)
 const accent = theme.getPropertyValue('--accent').trim()
 const line = theme.getPropertyValue('--line').trim()
 const colors = [line, ...[25,50,75].map(weight => 'color-mix(in srgb, '+accent+' '+weight+'%, '+line+')'), accent]
 const dots = colors.map(()=>new Path2D())
 for(let a=Math.floor(-tx/z/spacing)*spacing;a<(w-tx)/z+spacing;a+=spacing){for(let b=Math.floor(-ty/z/spacing)*spacing;b<(h-ty)/z+spacing;b+=spacing){let intensity=0,dx=0,dy=0
 for(const p of waves){const vx=a-p.x,vy=b-p.y,d=Math.hypot(vx,vy)||1,delta=d-720*p.age;if(Math.abs(delta)>225)continue;const i=Math.exp(-delta*delta/11250)*(1-p.age/1.1);if(i>.01&&i>intensity){intensity=i;if(!reduce){dx=6*i*vx/d;dy=6*i*vy/d}}}
 const r=Math.max(1.1,.85/z)+(reduce?0:1.7*intensity),path=dots[reduce?0:Math.round(intensity*4)];path.moveTo(a+dx+r,b+dy);path.arc(a+dx,b+dy,r,0,tau)
 }}
 dots.forEach((path,i)=>{ctx.fillStyle=colors[i];ctx.globalAlpha=.55+i*.1;ctx.fill(path)})
 for(const p of waves){const t=p.age/.75;if(t>=1)continue;ctx.globalAlpha=.45*(1-t);ctx.strokeStyle=accent;ctx.lineWidth=2;const scale=reduce?1:(.4+2.8*ease(t));for(const r of [62,78]){ctx.beginPath();ctx.arc(p.x,p.y,r*scale,0,tau);ctx.stroke()}}
 ctx.restore();if(waves.length)kick()
 }
 function kick(){if(!raf)raf=requestAnimationFrame(paint)}
 function size(){const rect=canvas.getBoundingClientRect(),g=host.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,2);ox=g.left-rect.left;oy=g.top-rect.top;w=rect.width;h=rect.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);kick()}
 loop.current=kick
 const palette = new MutationObserver(kick)
 palette.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-accent']})
 const ro=new ResizeObserver(size)
 ro.observe(canvas)
 ro.observe(host)
 size()
 return()=>{palette.disconnect();ro.disconnect();cancelAnimationFrame(raf)}
 },[graph,hostProp,reduce])
 useLayoutEffect(()=>{view.current=viewport;loop.current()},[viewport])
 useLayoutEffect(()=>{if(origin && !reduce){pulses.current=[...pulses.current.slice(-4),origin];loop.current()}},[origin])
 return <canvas ref={ref} aria-hidden className="ripple-canvas"/>
}
function ease(t:number){let lo=0,hi=1;for(let i=0;i<10;i++){const k=(hi+lo)*.5;if(3*(1-k)**2*k*.16+3*(1-k)*k*k*.3+k**3<t)lo=k;else hi=k}return 1-(1-hi)**3}
