import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import LifeHome from './pages/LifeHome.jsx'
import ParentHome from './pages/ParentHome.jsx'
import ChildHome from './pages/ChildHome.jsx'
import Login from './pages/Login.jsx'
import PublicProfile, { EditProfile } from './pages/PublicProfile.jsx'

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
  useEffect(() => {
    const on = () => setDown(true)
    window.addEventListener('ukkei-backend-down', on)
    check() // 页面打开就探活，后端没启动直接晕倒
    return () => window.removeEventListener('ukkei-backend-down', on)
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
      setDown(!r.ok)
    } catch { setDown(true) }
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
        <p>服务器好像睡着了，叫不醒。你先别走，我每 5 秒自己试着醒一次。</p>
        <button className="send-btn" onClick={check} disabled={checking}>
          {checking ? '正在叫醒…' : '戳一下，叫醒它'}
        </button>
        <button className="ghost-btn" onClick={() => setDown(false)}>先看演示数据</button>
      </div>
    </div>
  )
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() => localStorage.getItem('ukkei-theme') || 'blue')
  useEffect(() => {
    document.body.classList.toggle('theme-cream', theme === 'cream')
    localStorage.setItem('ukkei-theme', theme)
  }, [theme])
  return (
    <button className="theme-toggle" onClick={() => setTheme(theme === 'cream' ? 'blue' : 'cream')}
      title="换肤">{theme === 'cream' ? '🩵 蓝白' : '🍦 奶油'}</button>
  )
}

export default function App() {
  return (
    <>
    <ThemeToggle />
    <Toasts />
    <BackendDown />
    <Routes>
      <Route path="/" element={<LifeHome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/u/:id" element={<PublicProfile />} />
      <Route path="/me/edit" element={<EditProfile />} />
      <Route path="/parent" element={<ParentHome />} />
      <Route path="/child" element={<ChildHome />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  )
}
