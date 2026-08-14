import { FormEvent, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { MemberType } from '../lib/types'

export function Signup() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [memberType, setMemberType] = useState<MemberType>('active')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const [params] = useSearchParams()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, member_type: memberType } },
    })
    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    if (data.session) {
      navigate(params.get('next') || '/dashboard')
    } else {
      setInfo('Account created! Check your email to confirm, then sign in.')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow p-6 border border-neutral-200">
        <h1 className="text-2xl font-serif font-bold text-akpsi-maroon text-center mb-1">Create account</h1>
        <p className="text-center text-sm text-neutral-500 mb-6">Join the attendance tracker</p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
          />
          <select
            value={memberType}
            onChange={(e) => setMemberType(e.target.value as MemberType)}
            className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
          >
            <option value="active">Active member</option>
            <option value="senior">Senior member</option>
            <option value="employed">Employed member</option>
          </select>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          {info && <p className="text-green-700 text-sm">{info}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-akpsi-maroon text-white rounded py-2 font-medium disabled:opacity-50"
          >
            {loading ? 'Creating…' : 'Create account'}
          </button>
        </form>
        <p className="text-center text-sm text-neutral-500 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-akpsi-maroon font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
