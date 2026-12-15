import {start,sync,canEdit,team} from '../world'
import {studioChange,studioPatch} from './history'
import {upgrade,toggleTask} from './progress'
import { create } from 'zustand'
import {complete, taskById, phaseOf} from '../components/map/tasks'
import { initial, day } from '../data/mockData'
import type { Game, Page, Proof, Roadmap, SkillNode } from '../types/game'
import { awardProfile, newProfile, type Profile } from './profile'
export const tiers = [
  'Gold II',
  'Gold I',
  'Platinum III',
  'Platinum II',
  'Platinum I',
  'Diamond III',
  'Diamond II',
  'Diamond I',
  'Apex',
]
export const rank = (xp: number) => tiers[Math.min(8, Math.floor(xp / 1200))]
export const multiplier = (s: number) => (s >= 7 ? 1.25 : 1)
interface Store {
  pdfFile?:File|null
  typingFrom?: string
  profileTab?: 'Overview' | 'Friends' | 'Inbox' | 'Cat Studio'
  updateProfile: (change: Partial<Profile>) => void
  arenaTab?:string;player?:string;chatOpen?:number;
  qRequest?:{kind:string;id:string;map:string}|null
  game: Game
  page: Page
  dialog: string
  selected: string
  toast: string
  wiggle: string
  jump?: { who: string; from: string; to: string; key: number }
  set: (s: Partial<Store>) => void
  save: (s: Partial<Game>) => void
  map: (s: Partial<Roadmap>) => void
  patch: (id: string, s: Partial<SkillNode>) => void
  notify: (text: string) => void
  finish: (id: string, proof?: Proof,step?:number) => void
  friend: () => void
  reset: () => void
  roll: () => void
}
const key = 'questline.v5.3'
function load() {
  try {
    const stored=JSON.parse(localStorage.getItem(key)||localStorage.getItem('questline.v5.2')||localStorage.getItem('questline.v5.1')||localStorage.getItem('questline.v5')||localStorage.getItem('questline.v2')||'null')
    if(stored)return {...stored,profile:stored.profile ?? newProfile()}
    const fresh=start(upgrade(initial())),t=team()
    return {...fresh,squad:t,teams:{[fresh.maps[0].id]:t}}
  } catch {
    return initial()
  }
}
let timer: number
export const useGame = create<Store>((raw, get) => {
 const set=(s:Partial<Store>)=>raw(s.game?{...s,game:sync(get()?.game,s.game)}:s)
 return ({
  game: start(upgrade(load())),
  page: 'Map',
  dialog: '',
  selected: '',
  toast: '',
  wiggle: '',
  set,
  updateProfile: change => get().save({ profile: {...get().game.profile,...change} }),
  save: (s) => set({ game: { ...get().game, ...s } }),
  map: (s) => {if(canEdit(get().game))studioChange(s,undefined)}, patch: (id,data)=>{if(get().page!=='Studio'||canEdit(get().game))studioPatch(id,data)},
  notify: (text) => {
    clearTimeout(timer)
    set({ toast: text })
    timer = window.setTimeout(() => set({ toast: '' }), 3100)
  },
  roll: () => {
    const { game: g, save } = get()
    const diff = day() - g.lastDay
    if (diff > 0)
      save({
        lastDay: day(),
        day: Math.min(90, g.day + diff),
        daily: 0,
        idleDays: g.idleDays + diff,
        streak: diff > 1 || !g.daily ? 0 : g.streak,
        maps: g.maps.map((m) => ({
          ...m,
          nodes: m.nodes.map((n) => ({ ...n, due: n.unscheduled ? 0 : n.due - diff })),
        })),
      })
  },
  finish: (id,proof,step)=>{
 const m=get().game.maps[get().game.active]
 if(m.paused||m.start&&new Date(m.start+'T00:00:00')>new Date())return get().notify(m.paused?'Resume this Questline in map settings':'Starts '+m.start)
 const before = get().game.xp
 toggleTask(get,set,id,proof,step)
 if (get().game.xp > before && get().game.profile.sounds && window.AudioContext) {
   const audio = new AudioContext()
   const note = audio.createOscillator()
   const gain = audio.createGain()
   note.connect(gain).connect(audio.destination)
   gain.gain.setValueAtTime(.07,audio.currentTime)
   gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.3)
   note.frequency.value=660
   note.onended=()=>void audio.close()
   note.start()
   note.stop(audio.currentTime+.3)
 }
 },
  friend: () => {
    const { game: g, save, notify } = get(),
      m = g.maps[g.active],
      chapters=m.nodes.filter(n=>n.kind!=="Quest"),list = g.squad.members
    const i = list.findIndex(
      (a) => a.spot < m.nodes.filter(n=>n.kind!=='Quest').length - 1 && a.idleDays < 21,
    )
    if (i < 0) return notify('Your squad reached the finish.')
    const a = list[i],
      next = a.spot + 1
    save({
      social: {
        ...g.social!,
        activity: {
          name: a.name,
          title: chapters[next].title,
          time: Date.now(),
        },
      },
      squad: {
        ...g.squad,
        members: list.map((p, j) =>
          i === j ? { ...p, spot: next, idleDays: 0, xp: p.xp + 75 } : p,
        ),
      },
    })
    set({
      jump: {
        who: a.name,
        from: chapters[a.spot].id,
        to: chapters[next].id,
        key: performance.now(),
      },
    })
    notify(`${a.name} advanced · +75 XP`)
  },
  reset: () =>
    set({
      game: awardProfile(start(upgrade(initial()))),
      profileTab: 'Overview',
      typingFrom: undefined,
      selected: '',
      dialog: '',
      jump: undefined,
      page: 'Map',
      toast: '',
    }),
})})
useGame.subscribe((s, old) => {
  if (s.game !== old.game)
    try {
      localStorage.setItem(key, JSON.stringify(s.game))
    } catch {
      s.notify('Browser storage full or unavailable. Changes are temporary.')
    }
})
import { seedSocial } from '../data/social'
function ensureSocial() {
  const { game, save } = useGame.getState()
  if (!game.social) save({ social: seedSocial(game.messages) })
}
ensureSocial()
useGame.subscribe(ensureSocial)
useGame.getState().roll()
const boot = useGame.getState()
boot.set({game: awardProfile({...boot.game})})
window.setInterval(() => useGame.getState().roll(), 30000)
export const active = (g: Game) => g.maps[g.active]
