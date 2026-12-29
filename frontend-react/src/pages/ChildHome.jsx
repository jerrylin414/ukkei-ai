import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api/client.js'
import ReminderList from '../components/ReminderList.jsx'

export default function ChildHome() {
  const nav = useNavigate()
  const [families, setFamilies] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [reminders, setReminders] = useState([])
  const [alerts, setAlerts] = useState([])
  const [error, setError] = useState('')
  const [title, setTitle] = useState('')
  const [remindAt, setRemindAt] = useState('')
  const [memberId, setMemberId] = useState('')
  const [newFamily, setNewFamily] = useState('')

  const active = families.find((f) => f.id === activeId)

  const loadFamilies = useCallback(async () => {
    const list = await api.families()
    setFamilies(list)
    if (list.length > 0) setActiveId((cur) => cur ?? list[0].id)
    return list
  }, [])

  const loadFamilyData = useCallback(async (familyId) => {
    const [r, a] = await Promise.all([api.reminders(familyId), api.alerts(familyId)])
    setReminders(r)
    setAlerts(a)
  }, [])

  useEffect(() => {
    if (!getToken()) {
      nav('/login')
      return
    }
    loadFamilies().catch((e) => setError(e.message))
  }, [loadFamilies, nav])

  useEffect(() => {
    if (activeId) loadFamilyData(activeId).catch((e) => setError(e.message))
  }, [activeId, loadFamilyData])

  async function createFamily(e) {
    e.preventDefault()
    if (!newFamily.trim()) return
    try {
      const f = await api.createFamily({ name: newFamily.trim() })
      setNewFamily('')
      await loadFamilies()
      setActiveId(f.id)
    } catch (err) {
      setError(err.message)
    }
  }

  async function addMember() {
    const name = prompt('新成員的稱呼（例如：媽媽）')
    if (!name) return
    try {
      await api.addMember(activeId, { displayName: name, relation: '家人', role: 'PARENT' })
      await loadFamilies()
    } catch (err) {
      setError(err.message)
    }
  }

  async function createReminder(e) {
    e.preventDefault()
    if (!title.trim() || !remindAt || !memberId) {
      setError('請填寫提醒內容、時間和對象。')
      return
    }
    try {
      await api.createReminder({
        familyId: activeId,
        memberId: Number(memberId),
        title: title.trim(),
        remindAt: new Date(remindAt).toISOString(),
        repeatRule: null,
      })
      setTitle('')
      setRemindAt('')
      await loadFamilyData(activeId)
    } catch (err) {
      setError(err.message)
    }
  }

  async function markDone(id) {
    await api.updateReminder(id, 'DONE')
    await loadFamilyData(activeId)
  }

  async function removeReminder(id) {
    await api.deleteReminder(id)
    await loadFamilyData(activeId)
  }

  async function readAlert(id) {
    await api.readAlert(id)
    await loadFamilyData(activeId)
  }

  function logout() {
    clearToken()
    nav('/login')
  }

  if (families.length === 0) {
    return (
      <main className="child">
        <h1>建立第一個家庭</h1>
        {error && <p className="error">{error}</p>}
        <form className="row" onSubmit={createFamily}>
          <input
            placeholder="家庭名稱，例如：林家"
            value={newFamily}
            onChange={(e) => setNewFamily(e.target.value)}
          />
          <button className="btn" type="submit">
            建立
          </button>
        </form>
        <p className="muted">
          或者 <Link to="/parent">去老人頁試試檢查</Link>
        </p>
      </main>
    )
  }

  return (
    <main className="child">
      <header className="child-head">
        <h1>子女端</h1>
        <div className="row">
          <select value={activeId ?? ''} onChange={(e) => setActiveId(Number(e.target.value))}>
            {families.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <span className="badge">會員：FREE</span>
          <button className="btn small ghost" onClick={logout}>
            登出
          </button>
        </div>
      </header>

      {error && <p className="error">{error}</p>}

      <section>
        <h2>家庭成員</h2>
        <div className="row wrap">
          {(active?.members || []).map((m) => (
            <span key={m.id} className="chip">
              {m.displayName}
              {m.relation ? `（${m.relation}）` : ''}
            </span>
          ))}
          <button className="btn small" onClick={addMember}>
            加入成員
          </button>
        </div>
      </section>

      <section>
        <h2>提醒</h2>
        <form className="row wrap" onSubmit={createReminder}>
          <input
            placeholder="例如：晚上八點食降壓藥"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input type="datetime-local" value={remindAt} onChange={(e) => setRemindAt(e.target.value)} />
          <select value={memberId} onChange={(e) => setMemberId(e.target.value)}>
            <option value="">提醒對象</option>
            {(active?.members || []).map((m) => (
              <option key={m.id} value={m.id}>
                {m.displayName}
              </option>
            ))}
          </select>
          <button className="btn" type="submit">
            新增提醒
          </button>
        </form>

        <ReminderList list={reminders} onDone={markDone} onDelete={removeReminder} />
      </section>

      <section>
        <h2>告警</h2>
        {alerts.length === 0 && <p className="muted">暫時沒有告警。</p>}
        <ul className="alerts">
          {alerts.map((a) => (
            <li key={a.id} className={a.read ? 'read' : ''}>
              <div>
                <strong>{a.summary}</strong>
                <span className="muted">
                  {a.type} · {a.riskLevel} · {new Date(a.createdAt).toLocaleString('zh-HK')}
                </span>
              </div>
              {!a.read && (
                <button className="btn small" onClick={() => readAlert(a.id)}>
                  標為已讀
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <footer className="muted">
        <Link to="/parent">切換去老人頁</Link>
      </footer>
    </main>
  )
}