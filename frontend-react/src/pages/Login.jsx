import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, setToken } from '../api/client.js'

export default function Login() {
  const nav = useNavigate()
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ email, password, displayName })
      setToken(data.token)
      nav('/child')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login">
      <h1>{mode === 'login' ? '登入' : '註冊'}</h1>

      <form onSubmit={submit}>
        {mode === 'register' && (
          <label>
            <span>稱呼</span>
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
          </label>
        )}

        <label>
          <span>電子郵箱</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </label>

        <label>
          <span>密碼</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            minLength={8}
            required
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn" type="submit" disabled={loading}>
          {loading ? '處理中…' : mode === 'login' ? '登入' : '註冊並登入'}
        </button>
      </form>

      <button
        className="link"
        onClick={() => {
          setMode(mode === 'login' ? 'register' : 'login')
          setError('')
        }}
      >
        {mode === 'login' ? '未有帳號？去註冊' : '已有帳號？去登入'}
      </button>
    </main>
  )
}