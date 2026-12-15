import { create } from 'zustand'
import {complete, taskById, phaseOf} from '../components/map/tasks'
import { initial, day } from '../data/mockData'
import type { Game, Page, Proof, Roadmap, SkillNode } from '../types/game'
export const weight = (d: number) =>
  d <= 5
    ? 4 * d
    : d <= 10
      ? 45
      : d <= 15
        ? 75
        : d <= 20
          ? 90 + 2 * (d - 16)
          : 100
export const form = (d: number) =>
  ['Light', 'Normal', 'Round', 'Plump', 'Chubby', 'Sleep-Off'][
    d === 0 ? 0 : Math.min(5, Math.ceil(d / 5))
  ]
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
  finish: (id: string, proof?: Proof) => void
  friend: () => void
  reset: () => void
  roll: () => void
}
const key = 'questline.v2'
function load() {
  try {
    return (
      (JSON.parse(localStorage.getItem(key) || 'null') as Game) || initial()
    )
  } catch {
    return initial()
  }
}
let timer: number
export const useGame = create<Store>((set, get) => ({
  game: load(),
  page: 'Map',
  dialog: '',
  selected: '',
  toast: '',
  wiggle: '',
  set,
  save: (s) => set({ game: { ...get().game, ...s } }),
  map: (s) => {
    const { game: g, save } = get()
    save({ maps: g.maps.map((m, i) => (i === g.active ? { ...m, ...s } : m)) })
  },
  patch: (id, s) => {
    const { game: g, map } = get()
    map({
      nodes: g.maps[g.active].nodes.map((n) =>
        n.id === id ? { ...n, ...s } : n,
      ),
    })
  },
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
          nodes: m.nodes.map((n) => ({ ...n, due: n.due - diff })),
        })),
      })
  },
  finish: (id, proof) => {
    get().roll()
    const { game: g, save, map, notify } = get(),
      m = g.maps[g.active],
      n = taskById(m,id)
    if (!n || n.done || n.kind==='Phase') return
    if (n.kind === 'Boss' && !proof) {
      set({ dialog: 'proof', selected: id })
      return
    }
    const gain = Math.min(
      500 - g.daily,
      Math.round(n.xp * multiplier(g.streak)),
    )
    const updated = complete(m,n)
    const from=phaseOf(m,m.current)?.id??m.current
    save({
      maps: g.maps.map((x, i) => (i === g.active ? updated : x)),
      idleDays: 0,
      daily: g.daily + gain,
      xp: g.xp + gain,
      streak: g.streak + Number(!g.daily),
      stats: { ...g.stats, [m.category]: g.stats[m.category] + gain },
      proofs: proof
        ? [{ ...proof, time: Date.now(), road: m.title, gain }, ...g.proofs]
        : g.proofs,
    })
    set({
      jump: updated.current!==from?{ who: 'You', from, to: updated.current, key: performance.now() }:get().jump,
      selected: '',
      dialog: '',
      page: 'Map',
    })
    notify(
      `+${gain} XP · ${n.title}${g.daily + gain === 500 ? ' · Daily cap reached. More XP tomorrow!' : ''}`,
    )
  },
  friend: () => {
    const { game: g, save, notify } = get(),
      m = g.maps[g.active],
      list = g.squad.members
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
          title: m.nodes[next].title,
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
        from: m.nodes[a.spot].id,
        to: m.nodes[next].id,
        key: performance.now(),
      },
    })
    notify(`${a.name} advanced · +75 XP`)
  },
  reset: () =>
    set({
      game: initial(),
      selected: '',
      dialog: '',
      jump: undefined,
      page: 'Map',
      toast: '',
    }),
}))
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
window.setInterval(() => useGame.getState().roll(), 30000)
export const active = (g: Game) => g.maps[g.active]
