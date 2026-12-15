import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, ChevronRight, Monitor, Moon, Sun, X } from 'lucide-react'
import { useGame } from '../../store/useGameStore'
import { clearHistory } from '../../store/inbox'
import { players } from './Friends'
import { CatAvatar } from '../cat/CatAvatar'

async function resize(file: File, banner: boolean) {
  const image = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = banner ? 1440 : 320
  canvas.height = banner ? 300 : 320
  const scale = Math.max(canvas.width / image.width, canvas.height / image.height)
  const w = scale * image.width, h = scale * image.height
  canvas.getContext('2d')!.drawImage(image, (canvas.width-w)/2, (canvas.height-h)/2, w, h)
  image.close()
  return canvas.toDataURL('image/jpeg', .85)
}

function Account({ close }: { close: () => void }) {
  const { game: { profile: p }, updateProfile } = useGame()
  const [draft, change] = useState({name:p.name,username:p.username,status:p.status,bio:p.bio,photo:p.photo,banner:p.banner,usePhoto:p.usePhoto})
  const [error, warn] = useState('')
  const [busy, wait] = useState(false)
  async function upload(file: File, key: 'photo' | 'banner') {
    wait(true)
    try {
      const data = await resize(file, key === 'banner')
      change(d => ({ ...d, [key]:data, usePhoto:key === 'photo' || d.usePhoto }))
      warn('')
    } catch { warn('Choose a readable JPG, PNG or WebP image.') }
    finally { wait(false) }
  }
  return <form onSubmit={e => {
    e.preventDefault()
    const username = draft.username.trim().replace(/^@/,'').toLowerCase()
    if (!draft.name.trim()) return warn('Enter a display name.')
    if (!/^[a-z0-9_]{3,24}$/.test(username)) return warn('Use 3–24 letters, numbers or underscores for your username.')
    if (players.some(n => n.toLowerCase() === username)) return warn('That username is taken.')
    updateProfile({...draft,name:draft.name.trim(),username})
    close()
  }}>
    <div className="account-preview profile-banner" style={draft.banner ? {backgroundImage:'url('+draft.banner+')'} : undefined}>
      {draft.usePhoto && draft.photo ? <img src={draft.photo} alt="Photo preview" /> : <CatAvatar mine size={88} />}
    </div>
    <div className="profile-filters">
      <button type="button" aria-pressed={!draft.usePhoto} onClick={() => change({...draft,usePhoto:false})}>Use cat</button>
      {draft.photo && <button type="button" aria-pressed={draft.usePhoto} onClick={() => change({...draft,usePhoto:true})}>Use photo</button>}
      {(['photo','banner'] as const).map(key => <label key={key}>Upload {key}
        <input className="sr-only" type="file" disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={e => {
          const file = e.target.files?.[0]
          if (file) upload(file,key)
          e.target.value = ''
        }} />
      </label>)}
      {draft.banner && <button type="button" onClick={() => change({...draft,banner:''})}>Reset banner</button>}
    </div>
    {(['name','username','status','bio'] as const).map(k => <label key={k}>{k === 'name' ? 'Display name' : k}
      <input value={draft[k]} maxLength={{name:32,username:25,status:60,bio:180}[k]} onChange={e => change({...draft,[k]:e.target.value})} />
    </label>)}
    {error && <p role="alert">{error}</p>}
    <button className="black" disabled={busy}>{busy ? 'Preparing image…' : 'Save profile'}</button>
  </form>
}

function VisibilityPreview() {
  const { game:g } = useGame()
  const p = g.profile
  const [visitor, setVisitor] = useState('Non-friend')
  const visible = p.visibility === 'Public' || (p.visibility === 'Friends' && visitor === 'Friend')
  return <details>
    <summary>Preview my profile</summary>
    <div className="profile-preview">
      <div className="profile-filters">
        {['Friend','Non-friend'].map(v =>
          <button key={v} aria-pressed={visitor === v} onClick={() => setVisitor(v)}>{v}</button>)}
      </div>
      <b>{p.name} · @{p.username}</b>
      <code>{p.id}{p.online && ' · Online'}</code>
      {visible ? <>
        <p>{p.status}</p><p>{p.bio}</p>
        <b>{p.title} · {g.xp} XP · {g.streak} day streak</b>
      </> : <p>This profile is private.</p>}
    </div>
  </details>
}

function Storage({ close }: { close: () => void }) {
  const { game, reset } = useGame()
  const [id, select] = useState('')
  const [confirm, ask] = useState('')
  const threads = game.social!.threads
  const title = threads.find(t => t.id === id)?.title
  function backup() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(game)], {type:'application/json'}))
    const link = document.createElement('a')
    link.href = url
    link.download = 'Questline-backup.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <>
    <label>Chat history<select value={id} onChange={e => { select(e.target.value); ask('') }}>
      <option value="">All chats on this device</option>
      {threads.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
    </select></label>
    <button className="outline-btn" onClick={() => ask('clear')}>{id ? 'Clear conversation' : 'Clear all chat history'}</button>
    <button className="outline-btn" onClick={backup}>Export local data</button>
    <button onClick={() => ask('reset')}>Reset local account</button>
    {confirm && <div className="confirm-panel" role="alert">
      <b>{confirm === 'reset' ? 'Reset your profile, maps, coins, chats and progress on this device?' :
        id ? 'Clear your history with '+title+'?' : 'Clear all direct messages, group histories and message requests on this device?'}</b>
      <p>This cannot be undone.</p>
      <div className="row"><button onClick={() => ask('')}>Cancel</button>
        <button className="black" onClick={() => { if (confirm === 'reset') reset(); else clearHistory(id); close() }}>Confirm {confirm}</button>
      </div>
    </div>}
  </>
}

const themeIcons = { System: Monitor, Light: Sun, Dark: Moon }
const accents = ['Gold','Sage','Blue','Rose']

function Appearance() {
  const { game: { profile }, updateProfile } = useGame()
  return <>
    <fieldset className="appearance-options">
      <legend>Theme</legend>
      <div className="choices">
        {Object.entries(themeIcons).map(([name, Icon]) => (
          <label key={name} className="choice">
            <input type="radio" name="theme" value={name} checked={profile.theme === name}
              onChange={() => updateProfile({theme:name})} />
            <Icon aria-hidden="true" />{name}
          </label>
        ))}
      </div>
    </fieldset>
    <fieldset className="appearance-options">
      <legend>Accent color</legend>
      <div className="choices">
        {accents.map(name => (
          <label key={name} className="choice">
            <input type="radio" name="accent" value={name} checked={profile.accent === name}
              onChange={() => updateProfile({accent:name})} />
            <span className="swatch" data-accent={name} aria-hidden="true">
              {profile.accent === name && <Check />}
            </span>
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  </>
}

export function Preferences({initial,close}: {initial:string;close:()=>void}) {
  const { game:g, updateProfile, save } = useGame()
  const p = g.profile
  const dialog = useRef<HTMLDialogElement>(null)
  const [page, go] = useState(initial)
  useEffect(() => { dialog.current?.showModal() }, [])
  function select(label:string, key:'visibility'|'messages', options:string[]) {
    return <label>{label}<select value={p[key]} onChange={e => updateProfile({[key]:e.target.value})}>
      {options.map(value => <option key={value}>{value}</option>)}
    </select></label>
  }
  function toggle(label:string, key:'online'|'timer'|'animations'|'friendRequests'|'sounds'|'readReceipts'|'achievementAlerts'|'chatAlerts') {
    return <label className="row">{label}<input type="checkbox" checked={p[key]} onChange={e => updateProfile({[key]:e.target.checked})} /></label>
  }
  return <dialog className="prefs" aria-label={page} ref={dialog} onCancel={close} onClick={e => { if (e.target === dialog.current) close() }}>
    <article>
      <div className="row">
        {page !== 'Settings' && <button aria-label="Back to settings" onClick={() => go('Settings')}><ArrowLeft /></button>}
        <h1>{page}</h1><button aria-label="Close settings" onClick={close}><X /></button>
      </div>
      {page === 'Settings' && ['Account','Appearance','Features','Privacy','Notifications','Chat & data'].map(name =>
        <button key={name} className="row pref-link" onClick={() => go(name)}>{name}<ChevronRight /></button>)}
      {page === 'Account' && <Account close={close} />}
      {page === 'Appearance' && <>
        <Appearance />
        {toggle('Animations','animations')}
      </>}
      {page === 'Features' && <>
        {toggle('Focus timer','timer')}
        {toggle('Quest completion sound','sounds')}
        <label className="row">Show other cats on map<input type="checkbox" checked={!g.hideCats} onChange={() => save({hideCats:!g.hideCats})} /></label>
      </>}
      {page === 'Privacy' && <>
        {select('Profile visibility','visibility',['Public','Friends','Private'])}
        <VisibilityPreview />
        {select('Who can message me','messages',['Friends only','Everyone','Message requests','Nobody'])}
        {toggle('Accept friend requests','friendRequests')}
        {toggle('Show online status','online')}
        {toggle('Read receipts','readReceipts')}
        <label>Default map visibility<select value={g.privacy} onChange={e => save({privacy:e.target.value})}>
          {['Private','Friends','Public'].map(v => <option key={v}>{v}</option>)}
        </select></label>
        <p>Privacy controls apply to the local demo. Try incoming messages in Inbox.</p>
      </>}
      {page === 'Notifications' && <>
        <label className="row">Request badges<input type="checkbox" checked={g.allowInvites} onChange={() => save({allowInvites:!g.allowInvites})} /></label>
        {toggle('New message alerts','chatAlerts')}
        {toggle('Badge unlocks','achievementAlerts')}
      </>}
      {page === 'Chat & data' && <Storage close={close} />}
    </article>
  </dialog>
}
