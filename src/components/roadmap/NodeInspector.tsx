import {canEdit,link} from '../../world'
import {EditActions} from '../../store/history'
import {
  Check,
  ChevronRight, ListChecks, Timer,
  Crown,
  ExternalLink,
  Flame,
  X,
} from 'lucide-react'
import { active, useGame, multiplier } from '../../store/useGameStore'
import {taskById} from '../map/tasks'
import { Meter } from '../hud/TopHud'
export function NodeInspector() {
  const { game: g, page, selected, set, patch, finish } = useGame(),
    m = active(g),
    n = taskById(m,selected),
    quests = m.nodes.filter((n) => n.kind === 'Quest'),
    boss = m.nodes.find((n) => n.kind === 'Boss' && !n.done),
    edit = page === 'Studio' && canEdit(g),
    boost = multiplier(g.streak)
  return (
    <aside className="box inspector">
      {n ? (
        <>
          <div className="row">
            <h2>{edit ? 'Edit node' : 'Node inspector'}</h2>
            <button
              aria-label="Close inspector"
              onClick={() => set({ selected: '' })}
            >
              <X />
            </button>
          </div>
          <small>
            {n.kind} · +{Math.round(n.xp * boost)} XP
          </small>
          {edit ? (
            <>
              <label>
                Title
                <input
                  maxLength={40}
                  value={n.title}
                  onChange={(e) => patch(n.id, { title: e.target.value })}
                />
              </label>
              <label>
                Base XP
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={n.xp}
                  onChange={(e) =>
                    patch(n.id, {
                      xp: Math.min(
                        500,
                        Math.max(0, Math.round(+e.target.value)),
                      ),
                    })
                  }
                />
              </label>
              <label>
                Prompt
                <textarea
                  value={n.prompt}
                  onChange={(e) => patch(n.id, { prompt: e.target.value })}
                />
              </label>
              <label>Resource link<input type="url" placeholder="https://" value={n.resource||''} onChange={e=>patch(n.id,{resource:e.target.value})}/></label><button className="black" onClick={() => set({ selected: '' })}>
                Done
              </button><EditActions node={n} map={m}/>
            </>
          ) : (
            <>
              <h3>{n.title}</h3>
              <p>{n.prompt}</p>
              {n.steps.map((step, i) => (
                <label className="step" key={i}>
                  <input
                    type="checkbox"
                    
                    disabled={m.paused||!!m.start&&new Date(m.start+'T00:00:00')>new Date()} checked={n.checked[i] || n.done}
                    onChange={() =>
                      n.done?finish(n.id,undefined,i):patch(n.id, {
                        checked: n.steps.map((_, j) =>
                          i === j ? !n.checked[i] : n.checked[j],
                        ),
                      })
                    }
                  />
                  {step}
                </label>
              ))}
              <a
                target="_blank"
                rel="noreferrer"
                href={link(n.resource)||link(m.reference)||
                  'https://en.wikipedia.org/wiki/Special:Search?search=' +
                  encodeURIComponent(n.title)
                }
              >
                Learning resources <ExternalLink />
              </a>
              <button
                className="black"
                
                onClick={() => finish(n.id)}
              >
                {n.done
                  ? 'Undo completion'
                  : n.kind === 'Boss'
                    ? 'Upload Boss Proof'
                    : 'Complete ' + n.kind}
              </button>
            </>
          )}
        </>
      ) : (
        <>
          <div className="row">
            <h2><ListChecks/>Today’s quests</h2>
            <code>
              {quests.filter((q) => q.done).length} / {quests.length}
            </code>
          </div>
          <div className="questlist">
            {quests.map((q) => (
              <div className="task" key={q.id}>
                <button
                  className="tick"
                  role="checkbox"
                  aria-checked={q.done}
                  
                  aria-label={(q.done?'Reopen ':'Complete ') + q.title}
                  onClick={() => finish(q.id)}
                >
                  {q.done && <Check />}
                </button>
                <button
                  className="taskname"
                  onClick={() => set({ selected: q.id })}
                >
                  <b className={q.done ? 'line-through' : ''}>{q.title}</b>
                  <small>
                    +{Math.round(q.xp * boost)} XP ·{' '}
                    {q.done
                      ? 'Done'
                      : q.due < 0
                        ? `${-q.due}d overdue`
                        : q.due
                          ? `In ${q.due}d`
                          : 'Today'}
                  </small>
                </button>
              </div>
            ))}
          </div>
          <div className="row">
            <span className="flex items-center gap-2">
              <Flame />
              {g.streak}-day streak
            </span>
            <code>{boost}x</code>
          </div>
          <div className="divider" />
          <small>Next milestone</small>
          {boss ? (
            <button
              className="milestone"
              onClick={() => set({ selected: boss.id })}
            >
              <Crown />
              <span>
                <b>{boss.title}</b>
                <small>Boss · +{Math.round(boss.xp * boost)} XP</small>
              </span>
              <ChevronRight />
            </button>
          ) : (
            <b>All bosses cleared</b>
          )}
          <Meter
            value={
              (m.nodes.filter((n) => n.done).length * 100) / m.nodes.length
            }
          />
          {g.profile.timer && <button className="black" onClick={() => set({ dialog: 'focus' })}>
            <Timer/>Start Focus
          </button>}
        </>
      )}
    </aside>
  )
}
