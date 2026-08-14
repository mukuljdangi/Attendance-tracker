// In-memory demo backend used only when no real Supabase project is configured
// (see supabaseClient.ts). Lets you click through the app with fake data and
// no backend setup. Nothing here persists beyond a page reload except which
// demo account you're signed in as.

import { Attendance, Event, MemberType, Profile, Role, Semester } from './types'

const STORAGE_KEY = 'akpsi_demo_session_email'

const genId = () => crypto.randomUUID()

// ---------- seed data ----------

const semesters: Semester[] = [{ id: 'sem-1', name: 'Spring Quarter (Demo)', is_current: true, created_at: now() }]

const profiles: Profile[] = [
  {
    id: 'exec-1',
    full_name: 'Jordan Lee (demo exec)',
    email: 'exec@demo.akpsi',
    role: 'exec',
    member_type: 'active',
    created_at: now(),
  },
  {
    id: 'member-1',
    full_name: 'Alex Kim (demo member)',
    email: 'member@demo.akpsi',
    role: 'member',
    member_type: 'active',
    created_at: now(),
  },
  { id: 'member-2', full_name: 'Sam Patel', email: 'sam@demo.akpsi', role: 'member', member_type: 'senior', created_at: now() },
  {
    id: 'member-3',
    full_name: 'Riley Chen',
    email: 'riley@demo.akpsi',
    role: 'member',
    member_type: 'employed',
    created_at: now(),
  },
  { id: 'member-4', full_name: 'Morgan Diaz', email: 'morgan@demo.akpsi', role: 'member', member_type: 'active', created_at: now() },
]

const events: Event[] = [
  {
    id: 'event-1',
    semester_id: 'sem-1',
    title: 'Chapter Meeting — Week 1',
    description: 'Kickoff meeting for the quarter.',
    location: 'SGM 101',
    event_date: daysFromNow(-10),
    start_time: '18:00',
    end_time: '19:00',
    points: 10,
    is_bonus: false,
    checkin_code: 'MEET01',
    created_by: 'exec-1',
    created_at: now(),
  },
  {
    id: 'event-2',
    semester_id: 'sem-1',
    title: 'Second Harvest Service Event',
    description: 'Bonus service event — spots are limited, first come first served.',
    location: 'Second Harvest Food Bank',
    event_date: daysFromNow(-6),
    start_time: '09:00',
    end_time: '12:00',
    points: 15,
    is_bonus: true,
    checkin_code: 'SERV02',
    created_by: 'exec-1',
    created_at: now(),
  },
  {
    id: 'event-3',
    semester_id: 'sem-1',
    title: 'Professional Dev Workshop',
    description: 'Resume review + mock interviews.',
    location: 'Business Building 220',
    event_date: daysFromNow(-2),
    start_time: '17:30',
    end_time: '19:00',
    points: 10,
    is_bonus: false,
    checkin_code: 'PDEV03',
    created_by: 'exec-1',
    created_at: now(),
  },
  {
    id: 'event-4',
    semester_id: 'sem-1',
    title: 'Big/Little Reveal',
    description: null,
    location: 'TBD',
    event_date: daysFromNow(5),
    start_time: '19:00',
    end_time: '21:00',
    points: 10,
    is_bonus: false,
    checkin_code: 'REVEAL4',
    created_by: 'exec-1',
    created_at: now(),
  },
  {
    id: 'event-5',
    semester_id: 'sem-1',
    title: 'Networking Night',
    description: 'Alumni networking mixer.',
    location: 'Alumni Center',
    event_date: daysFromNow(12),
    start_time: '18:30',
    end_time: '20:30',
    points: 10,
    is_bonus: false,
    checkin_code: 'NET05',
    created_by: 'exec-1',
    created_at: now(),
  },
]

const attendance: Attendance[] = [
  mkAttendance('event-1', 'exec-1', 10),
  mkAttendance('event-1', 'member-1', 10),
  mkAttendance('event-1', 'member-2', 10),
  mkAttendance('event-2', 'exec-1', 15),
  mkAttendance('event-2', 'member-1', 15),
  mkAttendance('event-2', 'member-4', 15),
  mkAttendance('event-3', 'exec-1', 10),
  mkAttendance('event-3', 'member-3', 10),
]

const mockUsers: { email: string; password: string; profileId: string }[] = [
  { email: 'exec@demo.akpsi', password: 'demo1234', profileId: 'exec-1' },
  { email: 'member@demo.akpsi', password: 'demo1234', profileId: 'member-1' },
]

function now() {
  return new Date().toISOString()
}
function daysFromNow(n: number) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}
function mkAttendance(event_id: string, member_id: string, points_awarded: number): Attendance {
  return { id: genId(), event_id, member_id, checked_in_at: now(), points_awarded }
}

// ---------- session ----------

type MockSession = { user: { id: string; email: string } }
let currentSession: MockSession | null = null
type Listener = (event: string, session: MockSession | null) => void
let listeners: Listener[] = []

function findProfileByEmail(email: string) {
  return profiles.find((p) => p.email === email) ?? null
}

function setSession(profileId: string, email: string) {
  currentSession = { user: { id: profileId, email } }
  localStorage.setItem(STORAGE_KEY, email)
  listeners.forEach((l) => l('SIGNED_IN', currentSession))
}

function clearSession() {
  currentSession = null
  localStorage.removeItem(STORAGE_KEY)
  listeners.forEach((l) => l('SIGNED_OUT', null))
}

// Rehydrate from a previous page load, if that profile still exists.
const savedEmail = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
if (savedEmail) {
  const p = findProfileByEmail(savedEmail)
  if (p) currentSession = { user: { id: p.id, email: p.email } }
  else localStorage.removeItem(STORAGE_KEY)
}

// ---------- tiny query builder mimicking the subset of supabase-js we use ----------

type Row = Record<string, any>

function getTable(table: string): Row[] {
  switch (table) {
    case 'profiles':
      return profiles as unknown as Row[]
    case 'events':
      return events as unknown as Row[]
    case 'attendance':
      return attendance as unknown as Row[]
    case 'semesters':
      return semesters as unknown as Row[]
    case 'member_points':
      return computeMemberPoints() as unknown as Row[]
    default:
      return []
  }
}

function computeMemberPoints(): Row[] {
  const currentSem = semesters.find((s) => s.is_current)
  return profiles.map((p) => {
    const total = attendance
      .filter((a) => {
        if (a.member_id !== p.id) return false
        const ev = events.find((e) => e.id === a.event_id)
        return ev && ev.semester_id === currentSem?.id
      })
      .reduce((sum, a) => sum + a.points_awarded, 0)
    return {
      member_id: p.id,
      full_name: p.full_name,
      member_type: p.member_type,
      role: p.role,
      semester_id: currentSem?.id ?? null,
      semester_name: currentSem?.name ?? null,
      total_points: total,
    }
  })
}

class MockQueryBuilder implements PromiseLike<{ data: any; error: { message: string } | null }> {
  private table: string
  private op: 'select' | 'insert' | 'update' | 'delete' = 'select'
  private payload: Row | null = null
  private filters: { type: 'eq' | 'gte' | 'lt'; col: string; val: any }[] = []
  private orderCol: string | null = null
  private orderAsc = true
  private limitN: number | null = null
  private singleMode: 'one' | 'maybe' | null = null
  private selectCols = '*'

  constructor(table: string) {
    this.table = table
  }

  select(cols = '*') {
    this.selectCols = cols
    return this
  }
  eq(col: string, val: any) {
    this.filters.push({ type: 'eq', col, val })
    return this
  }
  gte(col: string, val: any) {
    this.filters.push({ type: 'gte', col, val })
    return this
  }
  lt(col: string, val: any) {
    this.filters.push({ type: 'lt', col, val })
    return this
  }
  order(col: string, opts?: { ascending?: boolean }) {
    this.orderCol = col
    this.orderAsc = opts?.ascending ?? true
    return this
  }
  limit(n: number) {
    this.limitN = n
    return this
  }
  single() {
    this.singleMode = 'one'
    return this
  }
  maybeSingle() {
    this.singleMode = 'maybe'
    return this
  }
  insert(payload: Row) {
    this.op = 'insert'
    this.payload = payload
    return this
  }
  update(payload: Row) {
    this.op = 'update'
    this.payload = payload
    return this
  }
  delete() {
    this.op = 'delete'
    return this
  }

  private matches(row: Row) {
    return this.filters.every((f) => {
      const rowVal = row[f.col]
      if (f.type === 'eq') return rowVal === f.val
      if (f.type === 'gte') return rowVal >= f.val
      if (f.type === 'lt') return rowVal < f.val
      return true
    })
  }

  private execute(): { data: any; error: { message: string } | null } {
    if (this.op === 'insert' && this.payload) {
      const newRow: Row = { id: this.payload.id ?? genId(), created_at: now(), ...this.payload }
      getTable(this.table).push(newRow)
      return { data: this.singleMode ? newRow : [newRow], error: null }
    }

    if (this.op === 'update' && this.payload) {
      const rows = getTable(this.table).filter((r) => this.matches(r))
      rows.forEach((r) => Object.assign(r, this.payload))
      return { data: this.singleMode ? rows[0] ?? null : rows, error: null }
    }

    if (this.op === 'delete') {
      const arr = getTable(this.table)
      const toRemove = arr.filter((r) => this.matches(r))
      toRemove.forEach((r) => {
        const idx = arr.indexOf(r)
        if (idx >= 0) arr.splice(idx, 1)
      })
      return { data: null, error: null }
    }

    // select
    let rows = getTable(this.table).filter((r) => this.matches(r))

    if (this.table === 'attendance' && this.selectCols.includes('profiles(')) {
      rows = rows.map((r) => ({ ...r, profiles: profiles.find((p) => p.id === r.member_id) ?? null }))
    }

    if (this.orderCol) {
      const col = this.orderCol
      rows = [...rows].sort((a, b) => {
        if (a[col] < b[col]) return this.orderAsc ? -1 : 1
        if (a[col] > b[col]) return this.orderAsc ? 1 : -1
        return 0
      })
    }
    if (this.limitN != null) rows = rows.slice(0, this.limitN)

    if (this.singleMode === 'one') {
      if (rows.length !== 1) return { data: null, error: { message: 'No rows found (demo mode)' } }
      return { data: rows[0], error: null }
    }
    if (this.singleMode === 'maybe') {
      return { data: rows[0] ?? null, error: null }
    }
    return { data: rows, error: null }
  }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: { data: any; error: { message: string } | null }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return Promise.resolve(this.execute()).then(onfulfilled, onrejected)
  }
}

// ---------- auth ----------

const auth = {
  async getSession() {
    return { data: { session: currentSession } }
  },
  onAuthStateChange(cb: Listener) {
    listeners.push(cb)
    return { data: { subscription: { unsubscribe: () => (listeners = listeners.filter((l) => l !== cb)) } } }
  },
  async signInWithPassword({ email, password }: { email: string; password: string }) {
    const u = mockUsers.find((u) => u.email === email && u.password === password)
    if (!u) {
      return {
        error: { message: 'Invalid demo login. Use exec@demo.akpsi or member@demo.akpsi with password demo1234.' },
      }
    }
    const profile = profiles.find((p) => p.id === u.profileId)!
    setSession(profile.id, profile.email)
    return { error: null }
  },
  async signUp({
    email,
    password,
    options,
  }: {
    email: string
    password: string
    options?: { data?: { full_name?: string; member_type?: MemberType } }
  }) {
    if (mockUsers.some((u) => u.email === email)) {
      return { data: { session: null }, error: { message: 'That email is already used by a demo account.' } }
    }
    const id = genId()
    const full_name = options?.data?.full_name || email
    const member_type = options?.data?.member_type || 'active'
    const role: Role = 'member'
    profiles.push({ id, full_name, email, role, member_type, created_at: now() })
    mockUsers.push({ email, password, profileId: id })
    setSession(id, email)
    return { data: { session: currentSession }, error: null }
  },
  async signOut() {
    clearSession()
    return { error: null }
  },
}

// ---------- rpc ----------

function checkIn(eventId: string, code: string) {
  const uid = currentSession?.user.id
  if (!uid) return [{ ok: false, message: 'Not signed in' }]
  const event = events.find((e) => e.id === eventId)
  if (!event) return [{ ok: false, message: 'Event not found' }]
  if (event.checkin_code !== code) return [{ ok: false, message: 'Incorrect code' }]
  if (attendance.some((a) => a.event_id === eventId && a.member_id === uid)) {
    return [{ ok: false, message: 'Already checked in' }]
  }
  attendance.push(mkAttendance(eventId, uid, event.points))
  return [{ ok: true, message: `Checked in — +${event.points} points` }]
}

export const mockSupabase = {
  auth,
  from(table: string) {
    return new MockQueryBuilder(table)
  },
  async rpc(fn: string, args: Record<string, any>) {
    if (fn === 'check_in') {
      return { data: checkIn(args.p_event_id, args.p_code), error: null }
    }
    return { data: null, error: { message: `Unknown demo rpc: ${fn}` } }
  },
}
