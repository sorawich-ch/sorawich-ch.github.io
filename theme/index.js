// A résumé theme for this repo: one page, built straight from resume.json.
//
// resumed calls theme.render(resume), so createTheme() returns that plus the
// puppeteer options for the PDF. The theme speaks both languages itself, which
// is why there is no post-processing step translating rendered English.
//
// Layout: a sticky identity rail (name, contacts, education, certificates,
// languages) beside a scrolling document (summary, experience, projects,
// awards, skills). On paper the rail collapses into a header and a footer.
import { css } from './css.js'

const LABELS = {
  en: {
    eyebrow: 'Resume', experience: 'Experience', projects: 'Projects', awards: 'Awards',
    skills: 'Skills', education: 'Education', certificates: 'Certificates', languages: 'Languages',
    present: 'Present', location: 'Location', country: 'Thailand',
    nowAt: 'Now at', download: 'Download PDF',
    json: 'JSON Resume', awardedBy: 'Awarded by', issuedBy: 'Issued by', skip: 'Skip to experience',
    yr: 'yr', mo: 'mo', contact: 'Contact',
    glance: (year) => `${year} to now at a glance`, now: 'now',
    glanceNote: 'Each bar is a role or a project, outlined if freelance or my own. Pick one to jump to it.',
  },
  th: {
    eyebrow: 'เรซูเม่', experience: 'ประสบการณ์', projects: 'โปรเจกต์', awards: 'รางวัล',
    skills: 'ทักษะ', education: 'การศึกษา', certificates: 'ใบรับรอง', languages: 'ภาษา',
    present: 'ปัจจุบัน', location: 'ที่อยู่', country: 'ประเทศไทย',
    nowAt: 'ทำงานที่', download: 'ดาวน์โหลด PDF',
    json: 'JSON Resume', awardedBy: 'ได้รับจาก', issuedBy: 'ออกโดย', skip: 'ข้ามไปยังประสบการณ์',
    yr: 'ปี', mo: 'เดือน', contact: 'ติดต่อ',
    glance: (year) => `ภาพรวมตั้งแต่ ${year} ถึงปัจจุบัน`, now: 'ปัจจุบัน',
    glanceNote: 'แต่ละแท่งคือหนึ่งบทบาทหรือหนึ่งโปรเจกต์ แท่งโปร่งคืองานฟรีแลนซ์หรือโปรเจกต์ส่วนตัว กดเพื่อข้ามไปอ่านรายละเอียด',
  },
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c])

// Just enough inline markdown for the fields that use it; everything else is escaped.
// Chrome breaks Thai lines with ICU's Thai dictionary, which does not hold every
// word here and splits the ones it misses at a guessed point: "โปรเจกต์" came out
// as "โปรเจ" at the end of a line and "กต์" at the start of the next. Measured each
// candidate by narrowing a box until Chrome wrapped it; these are the words whose
// preferred break falls inside the word. The fix is markup rather than an edit to
// the text, so what a reader copies out stays what the JSON says.
const THAI_WHOLE_WORDS = ['คริปโตเคอร์เรนซี', 'เคอร์เรนซี', 'ปฏิบัติการ', 'คอมมิชชัน', 'โปรโมชั่น', 'โปรเจกต์', 'ใบรับรอง']
// Longest first, so the alternation takes คริปโตเคอร์เรนซี whole instead of its tail.
const thaiWholeWord = new RegExp([...THAI_WHOLE_WORDS].sort((a, b) => b.length - a.length).join('|'), 'g')

// Only prose goes through md(), never an attribute, so a span is safe to add here.
const md = (value) =>
  esc(value)
    .replace(thaiWholeWord, '<span class="nb">$&</span>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>')

const monthIndex = (date) => {
  const match = /^(\d{4})-(\d{2})/.exec(date ?? '')
  return match ? Number(match[1]) * 12 + Number(match[2]) - 1 : null
}
const isYearOnly = (date) => /^\d{4}$/.test(date ?? '')

function makeFormatters(lang) {
  const month = new Intl.DateTimeFormat(lang === 'th' ? 'th-TH-u-ca-gregory' : 'en-GB', {
    month: 'short', year: 'numeric', timeZone: 'UTC',
  })
  const L = LABELS[lang]
  // en-GB abbreviates September to "Sept", the only four-letter month among
  // three-letter ones; in the mono date lines it visibly fails to line up.
  const short = (value) => month.format(value).replace(/\bSept\b/, 'Sep')
  const date = (value) => {
    if (!value) return L.present
    if (isYearOnly(value)) return value
    const match = /^(\d{4}-\d{2})/.exec(value)
    return match ? short(new Date(`${match[1]}-01T00:00:00Z`)) : value
  }
  // Counts the end month too, so Feb–Jul reads as 6 months the way LinkedIn shows it.
  const duration = (start, end) => {
    const from = monthIndex(start)
    if (from === null) return ''
    const now = new Date()
    const to = end ? monthIndex(end) : now.getUTCFullYear() * 12 + now.getUTCMonth()
    if (to === null || to < from) return ''
    const total = to - from + 1
    const years = Math.floor(total / 12)
    const months = total % 12
    const parts = []
    if (years) parts.push(`${years} ${L.yr}`)
    if (months) parts.push(`${months} ${L.mo}`)
    return parts.join(' ')
  }
  // A role dated to the year only, that started and ended inside one year, would
  // otherwise read "2017 – 2017".
  const range = (s, e) => {
    const from = date(s)
    const to = date(e)
    return from === to ? from : `${from} – ${to}`
  }
  return { date, duration, range }
}

// Consecutive entries at the same employer become one block, so a company with
// five projects reads as one job rather than five.
function groupByEmployer(work = []) {
  const groups = []
  for (const role of work) {
    const last = groups.at(-1)
    if (last && last.name === role.name) last.roles.push(role)
    else groups.push({ name: role.name, description: role.description, roles: [role] })
  }
  return groups
}

function employerSpan(roles, fmt) {
  const starts = roles.map((r) => r.startDate).filter(Boolean)
  const dated = starts.filter((d) => !isYearOnly(d)).sort()
  const first = dated[0]
  // A year-only date that predates the first real one would make the span a guess.
  if (!first || starts.some((d) => isYearOnly(d) && d < first.slice(0, 4))) return ''
  const ongoing = roles.some((r) => !r.endDate)
  const ends = roles.map((r) => r.endDate).filter(Boolean).sort()
  if (!ongoing && (ends.length === 0 || isYearOnly(ends.at(-1)))) return ''
  const span = fmt.duration(first, ongoing ? null : ends.at(-1))
  const until = ongoing ? null : ends.at(-1)
  return [fmt.range(first, until), span].filter(Boolean).join(' · ')
}

const tags = (keywords) =>
  keywords?.length ? `<ul class="tags">${keywords.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''

const bullets = (highlights) =>
  highlights?.length
    ? `<ul class="hl">${highlights.map((h) => `<li>${md(h)}</li>`).join('')}</ul>`
    : ''

// Award summaries are a paragraph followed by "- " lines.
function prose(text) {
  if (!text) return ''
  const out = []
  let list = []
  const flush = () => {
    if (list.length) out.push(`<ul class="hl">${list.map((i) => `<li>${md(i)}</li>`).join('')}</ul>`)
    list = []
  }
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    if (line.startsWith('- ')) list.push(line.slice(2))
    else { flush(); out.push(`<p class="lede">${md(line)}</p>`) }
  }
  flush()
  return out.join('')
}

// Thai has no upper case, and its vowels and tone marks stack above and below
// the consonant, so the Latin micro-label treatment (monospace, uppercase, wide
// tracking) pulls the marks away from the letters they belong to. Thai labels
// keep the size and colour of the Latin ones and drop the rest.
const THAI_CSS = `
:root{
  --sans:"Inter Tight","Noto Sans Thai",ui-sans-serif,system-ui,sans-serif;
  --mono:"JetBrains Mono","Noto Sans Thai",ui-monospace,SFMono-Regular,Menlo,monospace;
}
body{line-height:1.7}
.rail h1{letter-spacing:-.02em;line-height:1.12}
.eyebrow,.rows dt,.rows .k,.blk>h2,.sk>dt,.gl-cap{
  font-family:var(--sans);font-weight:600;text-transform:none;letter-spacing:.03em}
.gl figcaption,.gl-label{font-family:var(--sans)}
.eyebrow{letter-spacing:.06em}
.when,.co-meta,.blk .s{letter-spacing:0}
.sk>dt{color:var(--ink-2)}
/* The taller line box moves the first line down; the markers follow it. */
.role::before{top:.62rem}
.hl li::before{top:.8em}
`

// The timeline reads months, so it is more forgiving than the duration text:
// a year on its own becomes January, or December when it ends a span.
const chartMonth = (date, atEnd = false) => {
  const exact = /^(\d{4})-(\d{2})/.exec(date ?? '')
  if (exact) return Number(exact[1]) * 12 + Number(exact[2]) - 1
  const year = /^(\d{4})$/.exec(date ?? '')
  return year ? Number(year[1]) * 12 + (atEnd ? 11 : 0) : null
}

// A horizontal span per role and per project, employers first with their own
// roles nested under them, so parallel work at one employer is visible at once.
// Anything without a start date is left out: there is nowhere honest to put it.
function glanceChart({ work, projects }, L, fmt) {
  const today = new Date()
  const nowMonth = today.getUTCFullYear() * 12 + today.getUTCMonth()
  const toEntry = (item, label, href) => {
    const start = chartMonth(item.startDate)
    if (start === null) return null
    const end = item.endDate ? chartMonth(item.endDate, true) ?? nowMonth : nowMonth
    return { label, href, start, end: Math.max(end, start), open: !item.endDate,
      range: fmt.range(item.startDate, item.endDate) }
  }

  let index = -1
  const employers = groupByEmployer(work).map((group, groupIndex) => {
    const rows = group.roles
      .map((role) => { index += 1; return toEntry(role, role.position ?? role.name, `#role-${index}`) })
      .filter(Boolean)
    if (!rows.length) return null
    const open = rows.some((r) => r.open)
    const starts = group.roles.map((r) => r.startDate).filter(Boolean).sort()
    const ends = group.roles.map((r) => r.endDate).filter(Boolean).sort()
    return {
      label: group.name,
      span: {
        start: Math.min(...rows.map((r) => r.start)),
        end: Math.max(...rows.map((r) => r.end)),
        open,
        href: `#employer-${groupIndex}`,
        range: fmt.range(starts[0], open ? null : ends.at(-1)),
      },
      rows,
    }
  }).filter(Boolean)

  const side = projects.map((p, i) => toEntry(p, p.name, `#project-${i}`)).filter(Boolean)
  const all = [...employers.flatMap((e) => e.rows), ...side]
  if (!all.length) return null

  const firstYear = Math.floor(Math.min(...all.map((e) => e.start)) / 12)
  const from = firstYear * 12
  const to = Math.max(nowMonth, ...all.map((e) => e.end))
  const months = to - from + 1
  const at = (month) => (((month - from) / months) * 100).toFixed(2)
  const width = (entry) => Math.max(((entry.end - entry.start + 1) / months) * 100, 0.7).toFixed(2)

  // The chart is an index: a row only has to be recognisable, and the section it
  // links to carries the full heading. The Thai names each gloss themselves with
  // the English one in brackets, which is what pushed those rows past the column
  // and had them cut off mid-word. The whole label stays in the title attribute.
  const rowLabel = (label) => label.replace(/\s*\([^()]*\)\s*$/, '')

  const bar = (entry, kind) => `<a class="gl-row ${kind}${entry.open ? ' open' : ''}" href="${entry.href}"
      title="${esc(entry.label)} · ${esc(entry.range)}"><span class="gl-label">${esc(rowLabel(entry.label))}</span>
      <span class="gl-track"><i style="left:${at(entry.start)}%;width:${width(entry)}%"></i></span></a>`

  const years = []
  for (let year = firstYear; year * 12 <= to; year += 1) years.push(year)
  // The current year's number and the "now" marker sit a few percent apart and
  // collide once the word for "now" is long, as it is in Thai. The marker wins:
  // the year it stands in keeps its grid line but loses its label.
  const thisYear = Math.floor(nowMonth / 12)

  return { firstYear, html: `
  <figure class="gl">
    <figcaption>${esc(L.glanceNote)}</figcaption>
    <div class="gl-scroll"><div class="gl-inner">
      <div class="gl-head">
        <span></span>
        <div class="gl-scale">
          ${years.filter((y) => y !== thisYear).map((y) => `<span class="gl-yr" style="left:${at(y * 12)}%">${y}</span>`).join('')}
          <span class="gl-yr is-now" style="left:${at(nowMonth)}%">${esc(L.now)}</span>
        </div>
      </div>
      <div class="gl-body">
        <div class="gl-lines" aria-hidden="true">
          ${years.map((y) => `<i style="left:${at(y * 12)}%"></i>`).join('')}
          <i class="is-now" style="left:${at(nowMonth)}%"></i>
        </div>
        ${employers.map((e) => `<div class="gl-grp">
          ${bar({ ...e.span, label: e.label }, 'emp')}
          ${e.rows.map((r) => bar(r, 'sub')).join('')}
        </div>`).join('')}
        ${side.length ? `<div class="gl-grp">
          <p class="gl-cap">${esc(L.projects)}</p>
          ${side.map((r) => bar(r, 'side')).join('')}
        </div>` : ''}
      </div>
    </div></div>
  </figure>` }
}

const section = (id, num, title, body) => `
<section class="sec" id="${id}">
  <div class="sec-h"><span class="num">${num}</span><h2>${esc(title)}</h2></div>
  ${body}
</section>`

export function createTheme({ lang = 'en', pdfName = '', noindex = false } = {}) {
  const L = LABELS[lang]
  const fmt = makeFormatters(lang)

  const render = (resume) => {
    const { basics = {}, work = [], projects = [], awards = [], skills = [] } = resume
    const { education = [], certificates = [], languages = [] } = resume

    const contacts = [
      basics.email && { k: 'Email', label: basics.email, href: `mailto:${basics.email}` },
      basics.url && { k: 'Site', label: basics.url.replace(/^https?:\/\//, ''), href: basics.url },
      ...(basics.profiles ?? []).map((p) => ({ k: p.network, label: p.username, href: p.url })),
    ].filter(Boolean)

    const current = work.find((role) => !role.endDate)
    const facts = [
      basics.location?.city && {
        k: L.location,
        v: [basics.location.city, basics.location.countryCode === 'TH' ? L.country : basics.location.countryCode]
          .filter(Boolean).join(', '),
      },
      current && { k: L.nowAt, v: current.name },
    ].filter(Boolean)

    const experience = groupByEmployer(work).map((group, i) => `
      <article class="co" id="employer-${i}">
        <header class="co-h">
          <h3>${esc(group.name)}</h3>
          <p class="co-meta">${[group.description && md(group.description), employerSpan(group.roles, fmt)]
            .filter(Boolean).join(' · ')}</p>
        </header>
        <ol class="roles">${group.roles.map((role) => `
          <li class="role${role.endDate ? '' : ' now'}" id="role-${work.indexOf(role)}">
            <p class="when">${esc(fmt.range(role.startDate, role.endDate))}</p>
            <h4>${esc(role.position ?? role.name)}</h4>
            ${role.summary ? `<p class="lede">${md(role.summary)}</p>` : ''}
            ${bullets(role.highlights)}
          </li>`).join('')}
        </ol>
      </article>`).join('')

    const projectList = projects.map((p, i) => `
      <article class="item" id="project-${i}">
        <p class="when">${[p.type && esc(p.type), p.startDate && esc(fmt.range(p.startDate, p.endDate))]
          .filter(Boolean).join(' · ')}</p>
        <h3>${p.url ? `<a href="${esc(p.url)}" rel="noopener">${esc(p.name)}</a>` : esc(p.name)}</h3>
        ${p.entity ? `<p class="co-meta">${esc(p.entity)}</p>` : ''}
        ${p.description ? `<p class="lede">${md(p.description)}</p>` : ''}
        ${bullets(p.highlights)}
        ${tags(p.keywords)}
      </article>`).join('')

    const awardList = awards.map((a) => `
      <article class="award">
        <p class="when">${[a.date && esc(fmt.date(a.date)), a.awarder && `${L.awardedBy} ${esc(a.awarder)}`]
          .filter(Boolean).join(' · ')}</p>
        <h3>${esc(a.title)}</h3>
        ${prose(a.summary)}
        ${tags(a.keywords)}
      </article>`).join('')

    const skillList = `<dl class="sk">${skills.map((s) => `
      <dt>${esc(s.name)}</dt><dd>${tags(s.keywords)}</dd>`).join('')}</dl>`

    const railBlock = (title, items) =>
      items.length ? `<div class="blk"><h2>${esc(title)}</h2><ul>${items.join('')}</ul></div>` : ''

    const glance = glanceChart({ work, projects }, L, fmt)

    const body = [
      basics.summary ? `<section class="sec" id="summary"><p class="lead">${md(basics.summary)}</p></section>` : '',
      glance && section('glance', '01', L.glance(glance.firstYear), glance.html),
      experience && section('work', '02', L.experience, experience),
      projectList && section('projects', '03', L.projects, projectList),
      awardList && section('awards', '04', L.awards, awardList),
      skills.length && section('skills', '05', L.skills, skillList),
    ].filter(Boolean).join('')

    const description = (basics.summary ?? '').split('. ').slice(0, 2).join('. ')

    return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(basics.name)}${basics.label ? ` – ${esc(basics.label)}` : ''}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex, nofollow">' : ''}
<link rel="icon" type="image/svg+xml" href="favicon.svg">
<link rel="icon" type="image/png" sizes="180x180" href="apple-touch-icon.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&${lang === 'th' ? 'family=Noto+Sans+Thai:wght@400;500;600;700&' : ''}display=swap">
<style>${css}${lang === 'th' ? THAI_CSS : ''}</style>
</head>
<body>
<a class="skip" href="#work">${esc(L.skip)}</a>
<div class="shell">
  <aside class="rail">
    <div class="rail-top">
      <p class="eyebrow">${esc(L.eyebrow)}</p>
      <h1>${esc(basics.name)}</h1>
      ${basics.label ? `<p class="job">${esc(basics.label)}</p>` : ''}
      <div class="meta">
        ${facts.length ? `<dl class="rows">${facts
          .map((f) => `<div><dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join('')}</dl>` : ''}
        ${contacts.length ? `<dl class="rows">${contacts
          .map((c) => `<div><dt>${esc(c.k)}</dt><dd><a href="${esc(c.href)}" rel="noopener">${esc(c.label)}</a></dd></div>`)
          .join('')}</dl>` : ''}
      </div>
      <div class="actions">
        ${pdfName ? `<a class="btn primary" href="${esc(pdfName)}" download>${esc(L.download)}</a>` : ''}
        <a class="btn" href="resume.json" target="_blank" rel="noopener">${esc(L.json)}</a>
      </div>
    </div>
    <div class="rail-bot">
      ${railBlock(L.education, education.map((e) => `<li>
        <p class="t">${esc(e.institution)}</p>
        <p class="s">${[e.studyType, e.area].filter(Boolean).map(esc).join(' · ')}</p>
        <p class="s">${esc(fmt.range(e.startDate, e.endDate))}</p></li>`))}
      ${railBlock(L.certificates, certificates.map((c) => `<li>
        <p class="t">${c.url ? `<a href="${esc(c.url)}" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}</p>
        <p class="s">${[c.issuer && `${L.issuedBy} ${c.issuer}`, c.date && fmt.date(c.date)]
          .filter(Boolean).map(esc).join(' · ')}</p></li>`))}
      ${railBlock(L.languages, languages.map((l) => `<li${l.fluency ? '' : ' class="bare"'}>
        <p class="t">${esc(l.language)}</p>
        ${l.fluency ? `<p class="s">${esc(l.fluency)}</p>` : ''}</li>`))}
    </div>
  </aside>
  <main class="doc">${body}</main>
</div>
</body>
</html>`
  }

  return {
    render,
    // A4 for Thailand; the print palette is already light, so backgrounds are cheap to keep.
    pdfRenderOptions: {
      format: 'A4',
      printBackground: true,
      margin: { top: '13mm', bottom: '13mm', left: '13mm', right: '13mm' },
    },
  }
}
