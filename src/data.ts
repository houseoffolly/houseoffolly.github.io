export type Person = {
  name: string
  slug: string
  url: string
  title: string
}

export type Visit = {
  person: Person
  start: string // ISO date, inclusive
  end?: string // ISO date, inclusive; omit for an open-ended, ongoing visit
  room?: string // defaults to the Living Room
}

const p = (name: string, url: string, title: string): Person => ({
  name,
  url,
  title,
  slug: name.toLowerCase().replace(/\s+/g, '-'),
})

export const board: Person[] = [
  p(
    'Arnav Verma',
    'https://arnavadventures.github.io/',
    'Co-Director; Denis Diderot Professor of Snack Procurement',
  ),
  p(
    'Kartik Chandra',
    'https://cs.stanford.edu/~kach/',
    'Co-Director; Chief Scientist, Office of Ill-Advised Projects',
  ),
  p(
    'Yael Kirkpatrick',
    'https://yaelkirk.github.io/',
    'Co-Director; Chair, Committee on Thermostat Governance',
  ),
]

export const alumni: { person: Person; tenure: string }[] = [
  {
    person: p('Tony Chen', 'https://chentoast.github.io/', 'Founding Resident Fellow, Emeritus'),
    tenure: 'Sept 1, 2025 – Sept 1, 2026',
  },
]

const lionel = p(
  'Lionel Wong',
  'https://web.mit.edu/zyzzyva/www/academic.html',
  'Distinguished Recurring Fellow in Translating Dinner Arguments into Probabilistic Programs',
)
const sarah = p('Sarah Wu', 'https://sarahawu.github.io/', 'Visiting Fellow in Too Many Cooks: Counterfactual Blame Attribution for Kitchen Messes')
const junyi = p('Junyi Chu', 'https://jchu10.github.io/', 'Visiting Fellow in the Developmental Science of Poking Things to See What Happens')
const rachel = p('Rachel Zoll', 'https://rachelzoll.github.io/', 'Summer Resident Fellow in Millimeter-Scale Robotics for Retrieving Things Dropped Behind the Couch')
const jeanette = p('Jeanette Andrews', 'https://www.jeanetteandrews.com/', 'Artist-in-Residence; Chair of Making the Last Slice Disappear (Perceptual Illusions)')

export const visits: Visit[] = [
  { person: p('Dae Houlihan', 'https://daeh.info/', 'Visiting Fellow in Computed Appraisals of How Everyone Feels About the Thermostat'), start: '2025-09-17', end: '2025-09-19' },
  { person: lionel, start: '2025-09-17', end: '2025-09-25' },
  { person: p('Carolina Ortega Pérez', 'https://cortegap.github.io/', 'Visiting Fellow in Applied Cryptography of the Wi-Fi Password on the Fridge'), start: '2025-09-24', end: '2025-09-28' },
  { person: junyi, start: '2025-10-03', end: '2025-10-03' },
  { person: sarah, start: '2025-11-18', end: '2025-11-20' },
  { person: p('Katherine Mohr', 'https://katherinemohr.github.io/', 'Winter Visiting Fellow in Compiling the Group Chat into Optimized Dinner Plans'), start: '2025-12-16', end: '2025-12-17' },
  { person: jeanette, start: '2026-01-12', end: '2026-01-14' },
  { person: lionel, start: '2026-01-18', end: '2026-01-22' },
  { person: p('Alex Hwang', 'https://alexhwang.github.io/', 'Visiting Fellow in Mid-Infrared Detection of Leftovers That Have Gone Bad'), start: '2026-03-24', end: '2026-03-27' },
  { person: sarah, start: '2026-06-28', end: '2026-06-29' },
  { person: p('Michael Brocidiacono', 'https://molecularmodelinglab.github.io/members/michael-brocidiacono.html', 'Duke of Disco; Visiting Fellow in Docking Small Molecules to the Couch'), start: '2026-07-21', end: '2026-07-22' },
  { person: rachel, start: '2026-08-01', end: '2026-09-02' },
  { person: p('Ke Fang', 'https://kefangpsych.github.io/intro.html', 'Visiting Fellow in the Emergence of Collective Norms Around Whose Turn It Is to Do the Dishes'), start: '2026-09-11', end: '2026-09-13' },
  { person: jeanette, start: '2026-09-29', end: '2026-10-01', room: 'Guest Room' },
  { person: junyi, start: '2026-10-01', end: '2026-10-02', room: 'Guest Room' },
  { person: p('Travis Dillon', 'https://travisadillon.com/', 'Visiting Fellow in the Layer Number of Onions Peeled for Dinner'), start: '2026-10-31', end: '2026-11-01' },
  { person: p('Asaf Etgar', 'https://asafetgar.github.io/', 'Visiting Fellow in Metric Repair of the Shortest Path to the Fridge'), start: '2026-12-01', end: '2026-12-02' },
  { person: lionel, start: '2026-12-02', end: '2026-12-04' },
  {
    person: p('Katalina Toth', 'https://katalinatoth.github.io/katalinatoth/', 'Visiting Fellow in the Spread of Conspiracy Theories About Who Ate the Last Yogurt'),
    start: '2026-09-28', // date added to the site; used only for ordering
  },
]

// Local YYYY-MM-DD, so visits flip over at local midnight rather than UTC midnight.
const today = new Date().toLocaleDateString('en-CA')

/** Visits that have started, including ones still in progress. */
export const startedVisits = visits.filter((v) => v.start <= today)
export const currentVisits = startedVisits.filter((v) => !v.end || v.end >= today)
export const finishedVisits = startedVisits.filter((v) => v.end && v.end < today)
export const upcomingVisits = visits.filter((v) => v.start > today)

/** Unique visitors, most recent visit first, with all their visits attached. */
export function visitingFellows() {
  const byName = new Map<string, { person: Person; visits: Visit[] }>()
  for (const v of visits) {
    const entry = byName.get(v.person.name) ?? { person: v.person, visits: [] }
    entry.visits.push(v)
    byName.set(v.person.name, entry)
  }
  return [...byName.values()].sort((a, b) => lastStart(b) - lastStart(a))
}

// Open-ended (ongoing) visits sort first.
const lastStart = (e: { visits: Visit[] }) =>
  Math.max(...e.visits.map((v) => (v.end ? Date.parse(v.start) : Infinity)))

const DAY = 86_400_000

// Open-ended visits are left out: their start is only an ordering key, not a real arrival date.
export const nightsHosted = startedVisits
  .filter((v) => v.end)
  .reduce((sum, v) => sum + Math.max(1, (Date.parse(v.end!) - Date.parse(v.start)) / DAY), 0)

export const visitLabel = (v: Visit) => (v.end ? formatRange(v.start, v.end) : 'In residence now')

export function formatRange(start: string, end: string) {
  const s = new Date(start + 'T12:00:00')
  const e = new Date(end + 'T12:00:00')
  const md = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  if (start === end) return `${md(s)}, ${s.getFullYear()}`
  if (s.getFullYear() !== e.getFullYear()) return `${md(s)}, ${s.getFullYear()} – ${md(e)}, ${e.getFullYear()}`
  if (s.getMonth() === e.getMonth()) return `${md(s)}–${e.getDate()}, ${e.getFullYear()}`
  return `${md(s)} – ${md(e)}, ${e.getFullYear()}`
}

export type Fellowship = {
  id: string
  name: string
  cohort: string
  status: string
  blurb: string
  award: string
  administrator: { person: Person; role: string }
  eligibility: string[]
  criteria: string[]
  timeline: { label: string; date: string }[]
  applyUrl: string // Google Form link; leave empty to show "form coming soon"
}

export const fellowships: Fellowship[] = [
  {
    id: 'cheese-and-chocolate',
    name: 'The Cheese & Chocolate Fellowship',
    cohort: 'Inaugural Cohort',
    status: 'Accepting Applications',
    blurb:
      'HOF seeks one scholar to serve as the Inaugural Cheese & Chocolate Fellow and lead the first Cheese & Chocolate Convening. The Fellow will advance the frontiers of pairing research, with particular attention to whether anything goes with blue cheese.',
    award: '$15, reimbursed from the Cheese & Chocolate Fund',
    administrator: { person: rachel, role: 'Cheese & Chocolate Deputy Chair' },
    eligibility: [
      'Must be able to tell a Brie from a Camembert, or argue convincingly that it does not matter',
      'Lactose tolerance preferred but not required',
      'No prior fellowship experience necessary',
    ],
    criteria: [
      'Intellectual merit of proposed pairings',
      'Broader impacts on the snack table',
      'Feasibility within budget ($15)',
    ],
    timeline: [
      { label: 'Application deadline', date: 'Jan 15, 2027' },
      { label: 'Cheese & Chocolate Convening', date: 'Date TBD' },
    ],
    applyUrl: 'https://forms.gle/6kntc1DDFqR8Etbm7',
  },
]

export const news = [
  {
    kind: 'Announcement',
    date: 'Dec 4, 2026',
    title: 'HOF Launches the Cheese & Chocolate Fellowship',
    blurb: 'Applications are open for the Inaugural Cheese & Chocolate Fellow. The award carries a $15 reimbursement from the newly endowed Cheese & Chocolate Fund. Deadline: Jan 15.',
  },
  {
    kind: 'Milestone',
    date: 'Sep 27, 2026',
    title: 'Recurring Fellowship Enrollment Set to Double',
    blurb: 'Jeanette Andrews and Junyi Chu return this fall, joining founding member Lionel Wong and June returnee Sarah Wu. The guest room has been notified.',
  },
  {
    kind: 'Announcement',
    date: 'Sep 2, 2026',
    title: 'HOF Bids Farewell to Founding Resident Fellow Tony Chen',
    blurb: 'After one full revolution of the Earth around the Sun, Chen transitions to Emeritus status, retaining lifetime couch privileges.',
  },
  {
    kind: 'Research',
    date: 'Aug 14, 2026',
    title: 'New Study: 94% of Kitchen Sponges Are "Probably Fine"',
    blurb: 'HOF researchers conclude, with p < 0.5, that the sponge can go one more week.',
  },
  {
    kind: 'Policy Brief',
    date: 'Jun 30, 2026',
    title: 'Toward a Unified Framework for Whose Turn It Is to Take Out the Recycling',
    blurb: 'A white paper proposing a decentralized, trustless protocol. Adoption remains voluntary.',
  },
]
