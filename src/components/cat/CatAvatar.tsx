import { Crown, Sparkles } from 'lucide-react'
import { useGame } from '../../store/useGameStore'
import type { Outfit } from '../../store/profile'

type Props = {
  days?: number
  size?: number
  variant?: number
  mine?: boolean
  preview?: Outfit
  interactive?: boolean
}

const coats = ['Tuxedo', 'Tabby', 'Panda', 'Ginger']

export function CatAvatar({ days = 0, size = 52, variant = 0, mine, preview, interactive }: Props) {
  const profile = useGame(s => s.game.profile)
  const mood = useGame(s => {
    if (!mine || !s.game.profile.animations) return ''
    if (s.dialog === 'focus') return 'focused'
    return s.toast.startsWith('+') ? 'happy' : ''
  })

  const outfit = preview ?? (mine ? profile.outfit : undefined)
  if (!outfit && days >= 21) {
    return <span className="q-sleep" style={{ width: size, fontSize: size * .18 }}>
      <img src="./cat-3.webp" alt="Sleeping cat" className="kitty"
        width={size} height={size * .85} style={{ height: size * .85, objectFit: 'contain' }} />
    </span>
  }

  const coat = outfit?.coat ?? coats[variant % coats.length]
  const animate = profile.animations && (interactive || (mine && size >= 50))
  return (
    <span role="img" aria-label={outfit ? profile.catName + ' · ' + coat : coat + ' cat'}
      className="dressed-cat" data-coat={coat} data-mood={mood} data-alive={!!animate}
      style={{ width: size, height: size * .85 }}>
      <i className="pet-pose">
        <i className="pet-art">
          {animate && (coat === 'Tuxedo' || coat === 'Ginger') && <i className="pet-tail" />}
          <i className="pet-body" />
          {outfit && outfit.collar !== 'No collar' && <i className="pet-collar" data-collar={outfit.collar} />}
          {outfit?.accessory === 'Glasses' && <i className="pet-glasses" />}
          {outfit?.accessory === 'Crown' && <Crown className="tiara" />}
          {outfit?.accessory === 'Headphones' && <i className="pet-headphones" />}
          {outfit?.effect === 'Stardust' && <Sparkles className="stardust" />}
        </i>
      </i>
    </span>
  )
}
