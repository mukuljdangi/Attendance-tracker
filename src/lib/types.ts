export type Role = 'member' | 'exec'
export type MemberType = 'active' | 'senior' | 'employed'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: Role
  member_type: MemberType
  created_at: string
}

export interface Semester {
  id: string
  name: string
  is_current: boolean
  created_at: string
}

export interface Event {
  id: string
  semester_id: string
  title: string
  description: string | null
  location: string | null
  event_date: string
  start_time: string | null
  end_time: string | null
  points: number
  is_bonus: boolean
  checkin_code: string
  created_by: string
  created_at: string
}

export interface Attendance {
  id: string
  event_id: string
  member_id: string
  checked_in_at: string
  points_awarded: number
}
