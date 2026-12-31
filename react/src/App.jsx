import { useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import LifeHome from './pages/LifeHome.jsx'
import Login from './pages/Login.jsx'
import PublicProfile, { EditProfile } from './pages/PublicProfile.jsx'
import { LANGS, getLang, setLang, watchLang } from './i18n.js'

// 换肤：蓝白 / 奶油粉，存 localStorage
function Toasts() {
  const [items, setItems] = useState([])
  useEffect(() => {
    const on = (e) => {
      const id = Date.now() + Math.random()
      setItems((x) => [...x.slice(-2), { id, ...e.detail }])
      setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 3400)
    }
    window.addEventListener('ukkei-toast', on)
    return () => window.removeEventListener('ukkei-toast', on)
  }, [])
  return <div className="toasts">{items.map((i) =>
    <div key={i.id} className={`toast ${i.type}`}>{i.type === 'error' ? '⚠️ ' : i.type === 'ok' ? '✅ ' : ''}{i.msg}</div>)}</div>
}

// 后端晕倒遮罩：公仔眼睛变 X，恢复后自动消失
function BackendDown() {
  const [down, setDown] = useState(false)
  const [checking, setChecking] = useState(false)
  const snoozeUntil = useRef(0) // 用户收起后一分钟内不再弹
  useEffect(() => {
    const on = () => { if (Date.now() > snoozeUntil.current) setDown(true) }
    const off = () => { snoozeUntil.current = Date.now() + 60000; setDown(false) }
    window.addEventListener('ukkei-backend-down', on)
    window.addEventListener('ukkei-dismiss-down', off)
    check() // 页面打开就探活，后端没启动直接晕倒
    return () => {
      window.removeEventListener('ukkei-backend-down', on)
      window.removeEventListener('ukkei-dismiss-down', off)
    }
  }, [])
  useEffect(() => {
    if (!down) return
    const t = setInterval(() => check(), 5000)
    return () => clearInterval(t)
  }, [down])
  async function check() {
    setChecking(true)
    try {
      const r = await fetch('/api/health')
      if (r.ok) setDown(false)
      else if (Date.now() > snoozeUntil.current) setDown(true)
    } catch { if (Date.now() > snoozeUntil.current) setDown(true) }
    setChecking(false)
  }
  if (!down) return null
  const cream = document.body.classList.contains('theme-cream')
  return (
    <div className="backend-down">
      <div className="backend-down-card">
        {cream ? (
          <svg viewBox="0 0 120 110" className="down-mascot">
            <ellipse className="bunny-ear" cx="42" cy="26" rx="11" ry="26" />
            <ellipse className="bunny-ear" cx="78" cy="26" rx="11" ry="26" />
            <ellipse className="bunny-ear-in" cx="42" cy="28" rx="5" ry="17" />
            <ellipse className="bunny-ear-in" cx="78" cy="28" rx="5" ry="17" />
            <circle className="bunny-face" cx="60" cy="72" r="34" />
            <path className="down-eye" d="M44 65 L54 75 M54 65 L44 75" />
            <path className="down-eye" d="M66 65 L76 75 M76 65 L66 75" />
            <path className="down-mouth" d="M54 86 Q60 82 66 86" />
          </svg>
        ) : (
          <svg viewBox="0 0 120 100" className="down-mascot">
            <ellipse className="mascot-ring" cx="60" cy="58" rx="52" ry="15" />
            <circle className="mascot-body" cx="60" cy="50" r="34" />
            <circle className="mascot-spot" cx="46" cy="38" r="7" />
            <path className="down-eye" d="M45 45 L55 55 M55 45 L45 55" />
            <path className="down-eye" d="M65 45 L75 55 M75 45 L65 55" />
            <path className="down-mouth" d="M54 66 Q60 62 66 66" />
          </svg>
        )}
        <h2>哎呀，我晕倒了…</h2>
        <p>Ukkei 暂时联系不上，可能是网络打了个盹。别担心，你的内容都还在，我会自己试着重新连接。</p>
        <button className="send-btn" onClick={check} disabled={checking}>
          {checking ? '正在叫醒它…' : '戳一戳，叫醒它'}
        </button>
      </div>
    </div>
  )
}

function LangSwitch() {
  const [lang, setLocal] = useState(getLang())
  useEffect(() => watchLang(), [])
  return (
    <div className="lang-switch">
      {LANGS.map((l) => (
        <button key={l.code} className={lang === l.code ? 'active' : ''}
          onClick={() => { setLocal(l.code); setLang(l.code) }}>{l.label}</button>
      ))}
    </div>
  )
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() => localStorage.getItem('ukkei-theme') || 'cream')
  const [hint, setHint] = useState(() => !localStorage.getItem('ukkei-theme-switched'))
  useEffect(() => {
    document.body.classList.toggle('theme-cream', theme === 'cream')
    const fav = document.getElementById('favicon')
    if (fav) fav.href = theme === 'cream' ? '/favicon-bunny.svg' : '/favicon-planet.svg'
    localStorage.setItem('ukkei-theme', theme)
  }, [theme])
  return (
    <>
      {hint && <div className="theme-hint" aria-hidden="true">试试换个主题<span>↓</span></div>}
      <button className="theme-toggle" onClick={() => {
        setTheme(theme === 'cream' ? 'blue' : 'cream')
        localStorage.setItem('ukkei-theme-switched', '1')
        setHint(false)
      }} title="换肤">{theme === 'cream' ? '🩵 蓝白' : '🍦 奶油'}</button>
    </>
  )
}

export default function App() {
  const { pathname } = useLocation()
  return (
    <>
    <ThemeToggle />
    <LangSwitch />
    <Toasts />
    {pathname === '/login' && <BackendDown />}
    <Routes>
      <Route path="/" element={<LifeHome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/u/:id" element={<PublicProfile />} />
      <Route path="/me/edit" element={<EditProfile />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  )
}
