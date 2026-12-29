import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, getToken } from '../api/client.js'

const DEMO = [
  { id: 'd1', title: '西贡的海风', content: '今天和女朋友去了西贡，海鲜好正，海风吹到不想走。', mood: '开心', place: '西贡', tags: ['美食', '出行'], date: '今天', hue: 18 },
  { id: 'd2', title: '训练后的一碗面', content: '练完腿去吃了一碗牛腩面，蛋白质应该够了。', mood: '满足', place: '旺角', tags: ['运动', '美食'], date: '昨天', hue: 145 },
  { id: 'd3', title: '加班到十点', content: '项目上线前改了三版，累，但终于跑通了。', mood: '疲惫', place: '公司', tags: ['工作'], date: '周一', hue: 222 },
  { id: 'd4', title: '维港夜跑', content: '沿着海边跑了五公里，城市灯光倒映在水里。', mood: '平静', place: '尖沙咀', tags: ['运动', '夜晚'], date: '上周六', hue: 265 },
]
const PROMPTS = ['今天发生了什么小事？', '和谁一起吃饭了？', '有什么想记住的瞬间？', '今天的心情怎么样？']

function localReply(text) {
  if (/累|加班|攰/.test(text)) return '辛苦了，我帮你记下今天。先好好休息，明天再慢慢说。'
  if (/开心|好玩|正|哈哈/.test(text)) return '听起来就很开心，我已经把这一天收进你的回忆里了。'
  if (/吃|饭|海鲜|咖啡/.test(text)) return '记下来了。以后你问我去哪吃过，我会帮你找回来。'
  return '记下来了。聊着聊着，生活就被留住了。'
}

export default function LifeHome() {
  const [moments, setMoments] = useState(DEMO)
  const [messages, setMessages] = useState([
    { role: 'ai', text: '晚上好。今天有什么想聊的，或者想让我帮你记住的？' },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('today')
  const [notice, setNotice] = useState('')
  const endRef = useRef(null)
  const loggedIn = Boolean(getToken())

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])
  useEffect(() => {
    if (!loggedIn) return
    api.moments().then((rows) => {
      if (rows?.length) setMoments(rows.map((r, i) => ({
        id: r.id, title: r.title, content: r.content, mood: r.mood || '平静', place: r.place,
        tags: safeList(r.tagsJson), date: fmtDate(r.occurredAt), hue: [18, 145, 222, 265][i % 4],
      })))
    }).catch(() => {})
  }, [loggedIn])

  const filtered = useMemo(() => moments.filter((m) =>
    !query || `${m.title} ${m.content} ${m.place || ''} ${(m.tags || []).join(' ')}`.includes(query)), [moments, query])
  const moodCount = useMemo(() => moments.reduce((a, m) => ({ ...a, [m.mood]: (a[m.mood] || 0) + 1 }), {}), [moments])

  async function send(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text || sending) return
    setInput('')
    setMessages((m) => [...m, { role: 'me', text }])
    setSending(true)
    try {
      let reply = localReply(text)
      let saved = null
      if (loggedIn) {
        const data = await api.lifeChat({ message: text })
        reply = data.reply || reply
        saved = data.moment
      }
      const moment = saved ? {
        id: saved.id, title: saved.title, content: saved.content, mood: saved.mood,
        place: saved.place, tags: safeList(saved.tagsJson), date: '刚刚', hue: 18,
      } : { id: Date.now(), title: text.slice(0, 18), content: text, mood: '平静', place: '', tags: ['日常'], date: '刚刚', hue: 18 }
      setMoments((m) => [moment, ...m])
      setMessages((m) => [...m, { role: 'ai', text: reply }])
      setNotice(loggedIn ? '已保存到你的时间线' : '演示模式：登录后会真正保存')
      setTimeout(() => setNotice(''), 2600)
    } catch (err) {
      setMessages((m) => [...m, { role: 'ai', text: `刚才没保存成功：${err.message}` }])
    } finally { setSending(false) }
  }

  return (
    <div className="life-shell">
      <div className="aurora a1" /><div className="aurora a2" /><div className="grain" />
      <header className="life-nav">
        <a className="brand" href="/"><span className="brand-mark">日</span><span>Ukkei 日常<small>聊着聊着，生活就被记下来了</small></span></a>
        <nav>
          {[['today', '今天'], ['timeline', '时间线'], ['circles', '小圈子'], ['recall', '回忆']].map(([k, label]) => (
            <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{label}</button>
          ))}
        </nav>
        <Link className="nav-cta" to="/login">{loggedIn ? '我的账号' : '登录 / 注册'}</Link>
      </header>

      <main className="life-main">
        <section className="hero">
          <p className="eyebrow">AI LIFE MEMORY · HONG KONG</p>
          <h1>把日子，<br /><em>聊成回忆。</em></h1>
          <p className="hero-copy">不用写日记，不用填表单。像和朋友聊天一样说一句，AI 帮你整理成时间线、月度回忆和只属于你们的小圈子。</p>
          <div className="hero-stats">
            <div><strong>{moments.length}</strong><span>条记录</span></div>
            <div><strong>{Object.keys(moodCount).length}</strong><span>种心情</span></div>
            <div><strong>3</strong><span>个小圈子</span></div>
          </div>
          <div className="prompt-row">
            {PROMPTS.map((p) => <button key={p} onClick={() => setInput(p.replace('？', '，'))}>{p}</button>)}
          </div>
        </section>

        <section className="chat-card" aria-label="生活聊天">
          <div className="chat-head">
            <div className="avatar">U</div>
            <div><strong>Ukkei</strong><span><i /> 在线 · 会记得你说过的话</span></div>
            <span className="private-pill">默认私密</span>
          </div>
          <div className="messages">
            {messages.map((m, i) => <div key={i} className={`bubble ${m.role}`}>{m.text}</div>)}
            {sending && <div className="bubble ai typing"><span /><span /><span /></div>}
            <div ref={endRef} />
          </div>
          {notice && <div className="notice">{notice}</div>}
          <form className="composer" onSubmit={send}>
            <button type="button" className="icon-btn" title="照片记录即将推出">＋</button>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="说说今天吧，例如：和女朋友去了西贡…" />
            <button className="send-btn" disabled={sending || !input.trim()}>发送</button>
          </form>
        </section>

        <section className="side-panel">
          {tab === 'circles' ? <Circles /> : tab === 'recall' ? (
            <>
              <div className="panel-head"><div><p>RECALL</p><h2>问问过去</h2></div></div>
              <input className="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索地点、人物、食物…" />
              <p className="panel-note">试试搜「西贡」「海鲜」「加班」。正式版会用向量检索从你的全部记录里找答案。</p>
              <MomentList moments={filtered} />
            </>
          ) : (
            <>
              <div className="panel-head"><div><p>{tab === 'today' ? 'TODAY' : 'TIMELINE'}</p><h2>{tab === 'today' ? '今日小卡片' : '你的时间线'}</h2></div><span>{new Date().toLocaleDateString('zh-HK', { month: 'long', day: 'numeric' })}</span></div>
              <MomentList moments={tab === 'today' ? moments.slice(0, 3) : moments} />
            </>
          )}
        </section>
      </main>

      <section className="feature-strip">
        <article><span>01</span><h3>聊天即记录</h3><p>文字、照片、语音随手发，AI 自动提取人物、地点、心情和标签。</p></article>
        <article><span>02</span><h3>个人记忆检索</h3><p>问一句“上次去西贡是什么时候”，从自己的生活里找答案。</p></article>
        <article><span>03</span><h3>亲密小圈子</h3><p>情侣、死党、家人各一个圈子，逐条选择分享，不做公开朋友圈。</p></article>
        <article><span>04</span><h3>月度回忆册</h3><p>每月自动生成一本小册子，年底可以印成实体相册。</p></article>
      </section>
      <footer className="life-footer">Ukkei 日常 · Java 业务层 + Python AI 大脑 + React 前端</footer>
    </div>
  )
}

function MomentList({ moments }) {
  if (!moments.length) return <p className="empty">还没有找到记录，先在左边聊一句吧。</p>
  return <div className="moment-list">{moments.map((m) => (
    <article className="moment" key={m.id}>
      <div className="moment-art" style={{ background: `linear-gradient(135deg,hsl(${m.hue} 85% 72%),hsl(${(m.hue + 55) % 360} 80% 58%))` }}>
        <span>{m.date}</span><strong>{m.mood}</strong>
      </div>
      <div className="moment-body">
        <h3>{m.title}</h3><p>{m.content}</p>
        <div className="chips">{m.place && <span>{m.place}</span>}{(m.tags || []).map((t) => <span key={t}>#{t}</span>)}</div>
      </div>
    </article>))}</div>
}

function Circles() {
  const circles = [
    ['我们的小日子', '情侣圈 · 2 人', '128 条共同回忆', 340],
    ['死党饭局', '朋友圈 · 5 人', '下一次聚会：周六', 150],
    ['屋企人', '家人圈 · 4 人', '本周新增 6 条', 35],
  ]
  return <>
    <div className="panel-head"><div><p>CIRCLES</p><h2>只给最亲近的人</h2></div></div>
    <div className="circle-list">{circles.map(([name, meta, note, hue]) => (
      <article key={name} className="circle-card">
        <div className="circle-orb" style={{ background: `conic-gradient(from 40deg,hsl(${hue} 85% 70%),hsl(${(hue + 80) % 360} 85% 62%),hsl(${hue} 85% 70%))` }} />
        <div><h3>{name}</h3><p>{meta}</p><span>{note}</span></div><button>进入</button>
      </article>))}</div>
    <p className="panel-note">默认私密，分享逐条确认。没有公开动态，没有陌生人打扰。</p>
  </>
}

function safeList(v) { try { return Array.isArray(v) ? v : JSON.parse(v || '[]') } catch { return [] } }
function fmtDate(v) { return v ? new Date(v).toLocaleDateString('zh-HK', { month: 'numeric', day: 'numeric' }) : '今天' }
