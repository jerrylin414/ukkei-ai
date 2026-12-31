import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, setToken } from '../api/client.js'

// 蓝白版吉祥物：小星球，CSS 浮动 + 眨眼
function Mascot() {
  return (
    <>
    <div className="mascot mascot-blue" aria-hidden="true">
      <svg viewBox="0 0 120 100">
        <ellipse className="mascot-ring" cx="60" cy="58" rx="52" ry="15" />
        <circle className="mascot-body" cx="60" cy="50" r="34" />
        <circle className="mascot-spot" cx="46" cy="38" r="7" />
        <circle className="mascot-spot" cx="74" cy="62" r="5" />
        <circle className="mascot-eye" cx="50" cy="50" r="3.4" />
        <circle className="mascot-eye" cx="70" cy="50" r="3.4" />
        <path className="mascot-mouth" d="M54 60 Q60 65 66 60" />
        <circle className="mascot-cheek" cx="42" cy="59" r="4.5" />
        <circle className="mascot-cheek" cx="78" cy="59" r="4.5" />
      </svg>
    </div>
      <div className="mascot bunny mascot-cream" aria-hidden="true">
        <svg viewBox="0 0 120 110">
          <ellipse className="bunny-ear ear-l" cx="42" cy="26" rx="11" ry="26" />
          <ellipse className="bunny-ear ear-r" cx="78" cy="26" rx="11" ry="26" />
          <ellipse className="bunny-ear-in" cx="42" cy="28" rx="5" ry="17" />
          <ellipse className="bunny-ear-in" cx="78" cy="28" rx="5" ry="17" />
          <circle className="bunny-face" cx="60" cy="72" r="34" />
          <circle className="mascot-eye" cx="49" cy="70" r="3.4" />
          <circle className="mascot-eye" cx="71" cy="70" r="3.4" />
          <path className="mascot-mouth" d="M55 80 Q60 85 65 80" />
          <circle className="mascot-cheek" cx="41" cy="79" r="5" />
          <circle className="mascot-cheek" cx="79" cy="79" r="5" />
        </svg>
      </div>
    </>
  )
}

export default function Login() {
  const nav = useNavigate()
  const [mode, setMode] = useState('code') // code 验证码 / password 密码
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown(countdown - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  async function sendCode() {
    setError(''); setNotice('')
    if (!email.includes('@')) { setError('请先填写正确的邮箱'); return }
    try {
      await api.sendEmailCode({ email })
      setCountdown(60)
      setNotice('验证码已发送到你的邮箱，5 分钟内有效')
    } catch (err) { setError(err.message) }
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!email.includes('@')) { setError('请先填写正确的邮箱'); return }
    if (mode === 'code' && code.length !== 6) { setError('请填写 6 位验证码，没收到就点获取验证码'); return }
    if (mode === 'password' && !password) { setError('请填写密码'); return }
    setLoading(true)
    try {
      const data = mode === 'code'
        ? await api.loginWithCode({ email, code })
        : await api.login({ email, password })
      setToken(data.token)
      nav('/')
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  return (
    <div className="life-shell login-shell">
      <Link className="login-home" to="/" onClick={() => window.dispatchEvent(new CustomEvent('ukkei-dismiss-down'))} title="回到首页" aria-label="回到首页">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9.5 21v-6h5v6" />
        </svg>
      </Link>
      <div className="aurora a1" /><div className="aurora a2" />
      <main className="login-card">
        <Mascot />
        <h1>欢迎回来</h1>
        <p className="login-sub">聊着聊着，生活就被记下来了</p>

        <div className="login-tabs">
          <button className={mode === 'code' ? 'active' : ''} onClick={() => setMode('code')}>验证码登录</button>
          <button className={mode === 'password' ? 'active' : ''} onClick={() => setMode('password')}>密码登录</button>
        </div>

        <form onSubmit={submit} noValidate>
          <label>
            <span>邮箱</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com" autoComplete="username" required />
          </label>

          {mode === 'code' ? (
            <label>
              <span>验证码</span>
              <div className="code-row">
                <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6 位数字" inputMode="numeric" required />
                <button type="button" className="code-btn" onClick={sendCode} disabled={countdown > 0}>
                  {countdown > 0 ? countdown + ' 秒后重发' : '获取验证码'}
                </button>
              </div>
            </label>
          ) : (
            <label>
              <span>密码</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password" required />
            </label>
          )}

          {notice && <p className="login-notice">{notice}</p>}
          {error && <p className="error">{error}</p>}
          <button className="btn login-submit" type="submit" disabled={loading}>
            {loading ? '处理中…' : '登录'}
          </button>
        </form>
        <p className="login-foot">没注册过？验证码登录会自动建号 · <Link to="/">先逛逛</Link></p>
      </main>
    </div>
  )
}
