import { createId as id } from '../lib/id.ts'
const bullet = /^(?:[\u2022\u2023\u25cf\u25cb\u25aa\u25e6\uf0b7\u2013\u2014*+-]|\[[ xX]?\]|[a-z]\))\s*/u
const heading =
  /^(?:week|day|lesson|chapter|part|section|unit|module|phase|semester|milestone|block|month|session|term|stage)\s+(?:\d+|[ivxlcdm]+|[a-z])\b/i
export const safeUrl = (s) => {
  try {
    const u = new URL(s)
    if (['https:', 'http:'].includes(u.protocol)) return u.href
  } catch {}
  return ''
}
const src = (p, t) => ({
  page: p.page,
  x: t.x / p.W,
  y: t.y / p.H,
  w: t.w / p.W,
  h: t.h / p.H,
  text: t.text,
  url: safeUrl(t.url),
})
export const task = (title, source, url, level) => ({
  id: id(),
  title,
  source,
  level,
  optional: level === 'Optional' || /^\s*(?:\[optional\]|optional[:\s])/i.test(title),
  resource: safeUrl(url || title.match(/https?:\/\/[^\s]+/i)?.[0]),
  steps: [],
  prompt: '',
  xp: 40,
})
export const phase = (title, source) => ({ ...task(title, source), quests: [] })
export const chain = (phases) => phases.slice(1).map((p, i) => [phases[i].id, p.id])
export const count = (d) => d.phases.reduce((n, p) => n + 1 + Math.max(1, p.quests.length), 0)
const median = (a) => [...a].sort((a, b) => a - b)[Math.floor(a.length / 2)] || 1
function category(title) {
  if (
    /running|walk|fitness|workout|sport|marathon|strength|dance|exercise|training plan|swim|yoga|cycling|nutrition|wellness/i.test(
      title,
    )
  )
    return 'Fitness'
  if (
    /music|violin|piano|guitar|paint|photo|writing|drawing|illustration|design|pottery|\bart\b|sewing|film|creative/i.test(
      title,
    )
  )
    return 'Creative'
  if (
    /backend|front.?end|full.?stack|developer|programming|software|comput|^C\+\+|python|javascript|devops|data science|cloud|database|engineer|tech\b/i.test(
      title,
    )
  )
    return 'Tech'
  return 'Academics'
}
function readableName(s) {
  return (
    s
      .replace(/\.pdf$/i, '')
      .replace(/[_-]+/g, ' ')
      .trim() || 'Imported roadmap'
  )
}

// Only use columns when a real header establishes both the group and task fields.
function timetable(p, d) {
  const rows = []
  for (const t of p.lines) {
    let row = rows.at(-1)
    if (!row || Math.abs(t.y - row[0].y) > t.h * 0.44) rows.push((row = []))
    row.push(t)
  }
  const key = (t) => {
    const k = t.text.trim().replace(/:$/, '').toLowerCase()
    if (/^(phase|section|module|unit|week|day|lesson|chapter|month|stage|category)$/.test(k))
      return 'phase'
    if (/^(topic|assignment|task|quest|activity|exercise|project|session|objective|workout)s?$/.test(k))
      return 'task'
    if (/^(due|deadline|due date|date)$/.test(k)) return 'date'
    if (/^(url|link|resource|reading)s?$/.test(k)) return 'resource'
    return 'note'
  }
  const i = rows.findIndex((r) => r.some((t) => key(t) === 'phase') && r.some((t) => key(t) === 'task'))
  if (i < 0 || rows.length === i + 1) return
  const header = rows[i]
  const groups = [],
    notes = rows
      .slice(0, i + 1)
      .flat()
      .map((t) => src(p, t))
  let cur
  for (const cells of rows.slice(i + 1)) {
    const fields = {}
    for (const c of cells) {
      const col = header.reduce((a, b) => (Math.abs(a.x - c.x) <= Math.abs(b.x - c.x) ? a : b))
      const name = key(col)
      ;(fields[name] ??= []).push(c)
    }
    const text = (k) => fields[k]?.map((t) => t.text).join(' ') || ''
    if (
      !fields.task ||
      (!cur && !fields.phase) ||
      text('task') === header.find((t) => key(t) === 'task').text
    ) {
      notes.push(...cells.map((t) => src(p, t)))
      continue
    }
    if (fields.phase && cur?.title !== text('phase')) {
      cur = phase(text('phase'), src(p, fields.phase[0]))
      cur.review = 'Check table columns'
      groups.push(cur)
    }
    const q = task(
      text('task'),
      src(p, fields.task[0]),
      fields.resource?.[0]?.url || fields.task[0].url || text('resource'),
    )
    q.prompt = cells
      .filter((t) => !fields.task.includes(t) && !fields.phase?.includes(t))
      .map((t) => t.text)
      .join('\n')
    if (validDate(text('date'))) q.deadline = text('date')
    cur.quests.push(q)
  }
  if (!groups.length) return
  if (i === 1 && !d.phases.length) d.title = rows[0].map((t) => t.text).join(' ')
  d.notes.push(...notes)
  return groups
}
function validDate(s) {
  return (
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s
  )
}

function asOutline(pages, d, mode) {
  const lines = pages.flatMap((p) => p.lines.map((t) => ({ ...t, source: src(p, t) })))
  const size = median(lines.map((t) => t.h))
  const first = lines[0]
  if (!first) return
  if (
    mode !== 'list' &&
    first.h > size * 1.25 &&
    !heading.test(first.text) &&
    !bullet.test(first.text) &&
    lines.length > 1
  ) {
    d.title = first.text
    d.notes.push(first.source)
    lines.shift()
  }
  let cur,
    last,
    indent = 0,
    prev
  const numbered = lines.filter((t) => /^\d+[.)]\s+/.test(t.text)).length
  const subheadings = lines.some((l) => bullet.test(l.text) || /^\d+\.\d+/.test(l.text))
  const marked = lines.some(
    (t) => heading.test(t.text) || /^#{1,3}\s/.test(t.text) || /^[A-Z][A-Z\s&/]{4,55}:?$/.test(t.text),
  )
  const dates = /\b(?:due|deadline)\s*:?\s*(\d{4}-\d\d-\d\d)\b/i
  for (const t of lines) {
    const txt = t.text,
      list = bullet.test(txt),
      h = heading.test(txt)
    if (/^(?:page\s+)?\d+\s*(?:of|\/)\s*\d+$/i.test(txt) || (/^\d+$/.test(txt) && t.source.y > 0.9)) {
      d.notes.push(t.source)
      continue
    }
    const numberedHead = numbered >= 2 && !marked && /^\d+[.)]\s+/.test(txt) && subheadings
    const large = t.h > size * 1.135 && !list && txt.length < 125
    const top =
      mode !== 'list' &&
      (h ||
        large ||
        numberedHead ||
        /^#{1,3}\s/.test(txt) ||
        (!list && /^[A-Z][A-Z\s&/]{4,55}:?$/.test(txt)) ||
        (!list && txt.endsWith(':') && txt.length < 65 && !/^(?:due|https?)/i.test(txt)))
    if (top) {
      cur = phase(txt.replace(/^#+\s+/, ''), t.source)
      cur.resource = safeUrl(t.url)
      d.phases.push(cur)
      last = null
      prev = t
      continue
    }
    if (!cur) {
      cur = phase(d.title, t.source)
      cur.review = 'No section heading found. Check the grouping.'
      d.phases.push(cur)
    }
    const space = prev && t.source.page === prev.source.page ? t.y - prev.y : Infinity
    const value = txt.replace(bullet, '').trim() || txt
    if (mode !== 'list' && last && list && t.x > indent + t.h * 0.85) {
      last.steps.push(value)
      if (!last.resource) last.resource = safeUrl(t.url)
    } else if (
      mode !== 'list' &&
      last &&
      !list &&
      (/^https?:\/\//i.test(txt) || (dates.test(txt) && /^(due|deadline)/i.test(txt)))
    ) {
      last.resource ||= safeUrl(t.url || txt)
      last.prompt += (last.prompt ? '\n' : '') + txt
    } else if (
      last &&
      !list &&
      space < t.h * 1.48 &&
      space > 0 &&
      mode !== 'list' &&
      (prev.x + prev.w > (prev.w / prev.source.w) * 0.74 ||
        (/^[a-z]/.test(txt) && !/[.!?]$/.test(prev.text))) &&
      !/^\d+[.)]/.test(txt)
    ) {
      if (last.steps.length) last.steps[last.steps.length - 1] += ' ' + txt
      else last.title += ' ' + txt
      last.resource ||= safeUrl(t.url)
    } else {
      last = task(value, t.source, t.url)
      indent = t.x
      cur.quests.push(last)
      if (!list && txt.length > 160) cur.review = 'Check paragraph breaks'
    }
    const due = txt.match(dates)?.[1]
    if (last && validDate(due)) last.deadline = due
    prev = t
  }
}
export function draftFrom(pages, filename, meta = '', mode = 'auto') {
  const d = {
    title:
      meta?.trim() && !/^(untitled|about:blank|https?:|microsoft word)/i.test(meta)
        ? meta
        : readableName(filename),
    filename,
    phases: [],
    links: [],
    notes: [],
    empty: [],
    mode,
  }
  const plain = []
  function flush() {
    if (!plain.length) return
    const sub = { title: d.title, notes: d.notes, phases: [] }
    asOutline(plain, sub, mode)
    if (!d.phases.length) d.title = sub.title
    append(sub.phases, chain(sub.phases))
    plain.length = 0
  }
  function append(group, links) {
    if (!group.length) return
    if (d.phases.length) d.links.push([d.phases.at(-1).id, group[0].id])
    d.phases.push(...group)
    d.links.push(...links)
  }
  for (const p of pages) {
    if (!p.lines.length) {
      d.empty.push(p.page)
      continue
    }
    if (mode === 'auto' && !p.diagram) {
      const table = timetable(p, d)
      if (table) {
        flush()
        append(table, chain(table))
        continue
      }
    }
    if (mode !== 'auto' || !p.diagram) {
      plain.push(p)
      continue
    }
    flush()
    const group = p.diagram.groups.map((t) => {
      const a = phase(t.text, src(p, t))
      a.review = t.review
      a.resource = safeUrl(t.url)
      a.level = t.level
      a.quests = t.children.map((v) => task(v.text, src(p, v), v.url, v.level))
      return a
    })
    d.notes.push(...p.diagram.remaining.map((t) => src(p, t)))
    append(
      group,
      p.diagram.links.map(([a, b]) => [group[a].id, group[b].id]),
    )
  }
  flush()
  if (!d.phases.length && d.notes.length) {
    const t = d.notes.shift()
    const single = phase(t.text, t)
    single.review = 'No section heading found. Check the grouping.'
    d.phases.push(single)
  }
  d.category = category(d.title)
  return d
}
export function roadmap(d) {
  if (!d.title.trim() || !d.phases.length)
    throw Error('Give the roadmap a title and at least one phase.')
  if (d.links.length + count(d) - d.phases.length > 900)
    throw Error('Use up to 900 connections. Remove some links first.')
  if (count(d) > 300) throw Error('Use up to 300 nodes at a time. Select fewer pages or remove phases.')
  const nodes = [],
    edges = [],
    connect = (source, target) => edges.push({ id: id(), source, target })
  const today = new Date(),
    utc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  function add(v, kind, x, y) {
    const title = v.title.trim()
    if (!title) throw Error('Each phase and task needs a title.')
    const date = Date.parse(v.deadline)
    const due = Number.isFinite(date) ? Math.round((date - utc) / 86400000) : 0
    const { id, steps, prompt, level, source, optional } = v
    nodes.push({
      id,
      kind,
      title,
      level,
      optional,
      challenge: kind === 'Quest' && !!v.challenge,
      source,
      position: { x, y },
      mobile: { x: kind === 'Phase' ? 125 : 335, y: 120 + nodes.length * 126 },
      due,
      unscheduled: !Number.isFinite(date),
      xp: kind === 'Phase' ? 0 : v.xp,
      steps,
      checked: steps.map(() => false),
      done: false,
      prompt,
      resource: safeUrl(v.resource),
    })
  }
  d.phases.forEach((p, i) => {
    const x = 125 + i * 258
    add(p, 'Phase', x, 160)
    const children = p.quests.length ? p.quests : [{ ...p, id: id() }]
    children.forEach((q, j) => {
      add(q, 'Quest', x, 310 + j * 104)
      connect(p.id, q.id)
    })
  })
  for (const [a, b] of d.links) connect(a, b)
  return {
    id: id(),
    title: d.title.trim(),
    category: d.category,
    level: 'Beginner',
    hours: 5,
    days: 90,
    current: d.phases[0].id,
    nodes,
    edges,
    imported: true,
    pdfName: d.filename,
  }
}
