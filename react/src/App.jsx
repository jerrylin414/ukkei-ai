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
