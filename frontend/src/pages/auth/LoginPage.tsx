import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import Eye from 'lucide-react/dist/esm/icons/eye.js'
import EyeOff from 'lucide-react/dist/esm/icons/eye-off.js'
import { apiFetch, displayError, jsonBody } from '../../lib/api'
import logoAsset from '../../../../theme/static/branding/tap2connect-logo-optimized.webp'
import './LoginPage.css'

type LoginSurface = 'normal' | 'platform'
type WorkspaceChoice = { key: string; label: string; description: string }

function LoginForm({ surface }: { surface: LoginSurface }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    let active = true
    const isPlatform = surface === 'platform'
    setCheckingSession(true)
    document.title = `${isPlatform ? 'Platform Admin Login' : 'Login'} | Tap2Connect`
    apiFetch<{ authenticated: boolean; redirectPath: string; user: { role: string } }>('/api/session/')
      .then((session) => {
        if (!active) return
        const matchesSurface = isPlatform
          ? ['super_admin', 'platform_staff'].includes(session.user.role)
          : !['super_admin', 'platform_staff'].includes(session.user.role)
        if (session.authenticated && matchesSurface && session.redirectPath) {
          window.location.replace(session.redirectPath)
          return
        }
        setCheckingSession(false)
      })
      .catch(() => { if (active) setCheckingSession(false) })
    return () => { active = false }
  }, [surface])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const endpoint = surface === 'platform'
        ? '/api/platform/session/login/'
        : '/api/session/login/'
      const session = await apiFetch<{ redirectPath: string }>(endpoint, {
        method: 'POST',
        body: jsonBody({ username, password }),
      })
      window.location.href = session.redirectPath
    } catch (reason) {
      setError(displayError(reason))
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <a href="/" className="auth-logo" aria-label="Tap2Connect home">
          <img className="auth-logo__symbol" src={logoAsset} alt="" />
          <span className="auth-logo__wordmark">
            <strong><span>TAP</span><span className="auth-logo__two">2</span><span>CONNECT</span></strong>
            <small>Nepal</small>
          </span>
        </a>
        <a className="auth-top-action" href={surface === 'platform' ? '/login/' : '/'}>
          {surface === 'platform' ? 'User login' : 'Back to website'}
        </a>
      </header>

      <section className="auth-card" aria-labelledby="login-title">
        <h1 id="login-title">{surface === 'platform' ? 'Platform administration' : 'Welcome back!'}</h1>
        <p className="auth-copy">
          {surface === 'platform'
            ? 'Sign in with a Super Admin or Platform Staff account.'
            : 'Login to manage your Tap2Connect profiles, cards, and workspace.'}
        </p>

        {error ? <div className="manage-alert flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">{error}</div> : null}

        {checkingSession ? <p className="auth-copy" role="status">Checking your session…</p> : <form className="auth-form" onSubmit={submit}>
          <div className="auth-field">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              type="text"
              name="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              required
              autoFocus
            />
          </div>
          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <div className="auth-password-field">
              <input
                id="login-password"
                type={passwordVisible ? 'text' : 'password'}
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                className="auth-password-toggle"
                type="button"
                aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                aria-pressed={passwordVisible}
                onClick={() => setPasswordVisible((visible) => !visible)}
              >
                {passwordVisible
                  ? <EyeOff size={18} aria-hidden="true" />
                  : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>
          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Logging in...' : (surface === 'platform' ? 'Login to Platform' : 'Login to your account')}
          </button>
        </form>}

        <p className="auth-support">
          {surface === 'platform'
            ? 'This login is restricted to authorized platform accounts.'
            : 'Need access? Contact your school or Tap2Connect admin.'}
        </p>
      </section>
    </main>
  )
}

export function LoginPage() {
  const surface: LoginSurface = /^\/platform\/login\/?$/.test(window.location.pathname)
    ? 'platform'
    : 'normal'
  return <LoginForm surface={surface} />
}

export function WorkspaceChooser() {
  const [choices, setChoices] = useState<WorkspaceChoice[]>([])
  const [error, setError] = useState('')
  const [selecting, setSelecting] = useState('')

  useEffect(() => {
    document.title = 'Choose workspace | Tap2Connect'
    apiFetch<{ authenticated: boolean; redirectPath: string; workspaceChoices: WorkspaceChoice[] }>('/api/session/')
      .then((session) => {
        if (!session.authenticated) {
          window.location.replace('/login/')
          return
        }
        if (!session.workspaceChoices?.length && session.redirectPath) {
          window.location.replace(session.redirectPath)
          return
        }
        setChoices(session.workspaceChoices || [])
      })
      .catch(() => setError('Unable to load your available workspaces.'))
  }, [])

  async function choose(workspace: string) {
    setSelecting(workspace)
    setError('')
    try {
      const response = await apiFetch<{ redirectPath: string }>('/api/session/workspace/', {
        method: 'POST',
        body: jsonBody({ workspace }),
      })
      window.location.assign(response.redirectPath)
    } catch (reason) {
      setError(displayError(reason))
      setSelecting('')
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card workspace-chooser" aria-labelledby="workspace-title">
        <h1 id="workspace-title">Choose workspace</h1>
        <p className="auth-copy">Select the workspace you want to open.</p>
        {error ? <div className="manage-alert flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">{error}</div> : null}
        {choices.length ? (
          <div className="workspace-choice-list">
            {choices.map((choice) => (
              <button key={choice.key} type="button" className="workspace-choice" onClick={() => choose(choice.key)} disabled={Boolean(selecting)}>
                <strong>{choice.label}</strong>
                <span>{choice.description}</span>
                {selecting === choice.key ? <em>Opening…</em> : null}
              </button>
            ))}
          </div>
        ) : <div className="manage-alert flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">This account has no available workspaces.</div>}
      </section>
    </main>
  )
}
