import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import Eye from 'lucide-react/dist/esm/icons/eye.js'
import EyeOff from 'lucide-react/dist/esm/icons/eye-off.js'
import { apiFetch, displayError, jsonBody } from '../../lib/api'
import { Button, ButtonLink } from '../../design-system/Button'
import logoAsset from '../../../../theme/static/branding/tap2connect-logo-optimized.webp'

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
    <main className="min-h-dvh bg-background px-4 py-5 text-foreground sm:px-8 sm:py-7">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <a href="/" className="inline-flex items-center gap-2.5 text-foreground no-underline" aria-label="Tap2Connect home">
          <img className="block size-12 shrink-0 object-contain" src={logoAsset} alt="" />
          <span className="grid gap-0.5">
            <strong className="text-xl font-bold leading-none tracking-tight">TAP<span className="text-primary">2</span>CONNECT</strong>
            <small className="text-[10px] font-bold uppercase tracking-[0.2em] text-success">Nepal</small>
          </span>
        </a>
        <ButtonLink className="min-h-10 px-4" variant="secondary" href={surface === 'platform' ? '/login/' : '/'}>
          {surface === 'platform' ? 'User login' : 'Back to website'}
        </ButtonLink>
      </header>

      <div className="mx-auto grid min-h-[calc(100dvh-140px)] w-full max-w-6xl place-items-center py-8">
      <section className="w-full max-w-[440px] rounded-2xl border border-border bg-surface p-6 shadow-lg sm:p-10" aria-labelledby="login-title">
        <h1 className="mb-0 text-center text-(length:--t2c-text-3xl) font-semibold leading-tight tracking-tight text-foreground" id="login-title">{surface === 'platform' ? 'Platform administration' : 'Welcome back!'}</h1>
        <p className="mx-auto mt-3 mb-7 max-w-sm text-center text-(length:--t2c-text-md) leading-relaxed text-muted">
          {surface === 'platform'
            ? 'Sign in with a Super Admin or Platform Staff account.'
            : 'Login to manage your Tap2Connect profiles, cards, and workspace.'}
        </p>

        {error ? <div className="mb-5 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger" role="alert">{error}</div> : null}

        {checkingSession ? <p className="py-6 text-center text-base text-muted" role="status">Checking your session…</p> : <form className="grid gap-5" onSubmit={submit}>
          <div className="grid gap-2">
            <label className="text-sm font-medium text-foreground" htmlFor="login-username">Username</label>
            <input
              className="min-h-12 w-full rounded-(--t2c-radius-sm) border border-border bg-surface px-3.5 text-base text-foreground outline-none placeholder:text-sm placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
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
          <div className="grid gap-2">
            <label className="text-sm font-medium text-foreground" htmlFor="login-password">Password</label>
            <div className="relative">
              <input
                className="min-h-12 w-full rounded-(--t2c-radius-sm) border border-border bg-surface py-2 pl-3.5 pr-12 text-base text-foreground outline-none placeholder:text-sm placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
                id="login-password"
                type={passwordVisible ? 'text' : 'password'}
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-subtle hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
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
          <Button className="mt-1 min-h-12 w-full" type="submit" disabled={submitting}>
            {submitting ? 'Logging in...' : (surface === 'platform' ? 'Login to Platform' : 'Login to your account')}
          </Button>
        </form>}

        <p className="mt-6 mb-0 text-center text-sm leading-relaxed text-muted">
          {surface === 'platform'
            ? 'This login is restricted to authorized platform accounts.'
            : 'Need access? Contact your school or Tap2Connect admin.'}
        </p>
      </section>
      </div>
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
    <main className="min-h-dvh bg-background px-4 py-8 text-foreground sm:px-8">
      <section className="mx-auto mt-[10vh] w-full max-w-[480px] rounded-2xl border border-border bg-surface p-6 shadow-lg sm:p-10" aria-labelledby="workspace-title">
        <h1 className="m-0 text-center text-(length:--t2c-text-3xl) font-semibold leading-tight tracking-tight text-foreground" id="workspace-title">Choose workspace</h1>
        <p className="mt-3 mb-7 text-center text-base leading-relaxed text-muted">Select the workspace you want to open.</p>
        {error ? <div className="mb-5 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger" role="alert">{error}</div> : null}
        {choices.length ? (
          <div className="grid gap-3">
            {choices.map((choice) => (
              <button key={choice.key} type="button" className="grid w-full cursor-pointer gap-1 rounded-xl border border-border bg-surface p-4 text-left text-foreground transition-colors hover:border-primary hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60" onClick={() => choose(choice.key)} disabled={Boolean(selecting)}>
                <strong className="text-base font-semibold">{choice.label}</strong>
                <span className="text-sm leading-normal text-muted">{choice.description}</span>
                {selecting === choice.key ? <em className="text-sm not-italic text-primary">Opening…</em> : null}
              </button>
            ))}
          </div>
        ) : !error ? <p className="m-0 text-center text-sm text-muted" role="status">Loading your workspaces…</p> : null}
      </section>
    </main>
  )
}
