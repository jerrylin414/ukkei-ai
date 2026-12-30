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
  const [person, setPerson] = useState(PEOPLE[0])
  const social = ['discover','profile','messages'].includes(tab)
  const endRef = useRef(null)
  const loggedIn = Boolean(getToken())

  // 只滚聊天框内部，不拽整个页面；首屏不滚
  useEffect(() => { if (messages.length <= 1) return; const box = endRef.current?.parentElement; box?.scrollTo({ top: box.scrollHeight, behavior: 'smooth' }) }, [messages])
  useEffect(() => { window.scrollTo(0, 0) }, [])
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
          {[['today', '今天'], ['timeline', '时间线'], ['circles', '小圈子'], ['recall', '回忆'], ['discover', '发现'], ['profile', '主页'], ['messages', '消息']].map(([k, label]) => (
            <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{label}</button>
          ))}
        </nav>
        <Link className="nav-cta" to={loggedIn ? '/me/edit' : '/login'}>{loggedIn ? '我的账号' : '登录 / 注册'}</Link>
      </header>

      {social ? (
        <main className="social-main" key={tab}>
          {tab === 'discover' && <Discover onOpen={(u) => { setPerson(u); setTab('profile') }} />}
          {tab === 'profile' && <Profile person={person} onChat={() => setTab('messages')} />}
          {tab === 'messages' && <MessagesView />}
        </main>
      ) : (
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
      </main>)}

      {!social && <section className="feature-strip">
        <article><span>01</span><h3>聊天即记录</h3><p>文字、照片、语音随手发，AI 自动提取人物、地点、心情和标签。</p></article>
        <article><span>02</span><h3>个人记忆检索</h3><p>问一句“上次去西贡是什么时候”，从自己的生活里找答案。</p></article>
        <article><span>03</span><h3>亲密小圈子</h3><p>情侣、死党、家人各一个圈子，逐条选择分享，不做公开朋友圈。</p></article>
        <article><span>04</span><h3>月度回忆册</h3><p>每月自动生成一本小册子，年底可以印成实体相册。</p></article>
      </section>}
      <nav className="bottom-nav">
        {[['today','今天','☀️'],['discover','发现','🧭'],['profile','主页','🏠'],['messages','消息','💬'],['circles','小圈子','👥']].map(([k,label,icon]) => (
          <button key={k} className={tab===k?'active':''} onClick={() => setTab(k)}><span className="bn-icon">{icon}</span>{label}</button>
        ))}
      </nav>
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


const PEOPLE = [
  { id: 'u1', name: '阿晴', handle: '@ching.daily', bio: '在香港慢慢生活，喜欢海边、咖啡和胶片。', city: '西贡', tags: ['海边', '咖啡', '胶片'], records: 186, followers: 1280, hue: 18, mood: '开心' },
  { id: 'u2', name: 'Marcus', handle: '@marcus.runs', bio: '夜跑爱好者，记录每一次维港的风。', city: '尖沙咀', tags: ['跑步', '夜景', '音乐'], records: 243, followers: 3420, hue: 222, mood: '平静' },
  { id: 'u3', name: '小满', handle: '@siu.mun', bio: '探店雷达，目标是吃遍旺角小巷。', city: '旺角', tags: ['美食', '探店', '甜品'], records: 312, followers: 5620, hue: 340, mood: '满足' },
  { id: 'u4', name: '阿哲', handle: '@azhe.codes', bio: '白天写代码，晚上记录生活。', city: '沙田', tags: ['编程', '健身', '电影'], records: 98, followers: 640, hue: 265, mood: '专注' },
  { id: 'u5', name: 'Yuki', handle: '@yuki.days', bio: '把普通日子过成小节日。', city: '铜锣湾', tags: ['穿搭', '展览', '花'], records: 421, followers: 8910, hue: 300, mood: '开心' },
  { id: 'u6', name: '大雄', handle: '@hung.hikes', bio: '周末不是在山上，就是在去山上的路上。', city: '大埔', tags: ['行山', '露营', '摄影'], records: 167, followers: 2130, hue: 145, mood: '自由' },
  { id: 'u7', name: 'Mia', handle: '@mia.reads', bio: '读书、写字、喝茶，慢生活实验中。', city: '中环', tags: ['阅读', '茶', '手帐'], records: 154, followers: 1980, hue: 35, mood: '平静' },
  { id: 'u8', name: '阿Ken', handle: '@ken.eats', bio: '茶餐厅观察员，冻柠茶走甜。', city: '深水埗', tags: ['茶餐厅', '街头', '怀旧'], records: 278, followers: 4310, hue: 8, mood: '满足' },
]

function Avatar({ person, size = 56 }) {
  return <div className="p-avatar" style={{ width: size, height: size, fontSize: size * 0.38, background: `linear-gradient(135deg,hsl(${person.hue} 85% 68%),hsl(${(person.hue + 60) % 360} 82% 56%))` }}>{person.name.slice(0, 1)}</div>
}

function Discover({ onOpen }) {
  const [following, setFollowing] = useState(() => new Set(['u3']))
  const [filter, setFilter] = useState('全部')
  const filters = ['全部', '美食', '海边', '跑步', '摄影', '阅读']
  const list = PEOPLE.filter((u) => filter === '全部' || u.tags.includes(filter))
  const toggle = (id) => setFollowing((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  return (
    <section className="view-card">
      <div className="view-head">
        <div><p>DISCOVER</p><h2>发现有趣的人</h2><span>看看别人怎样记录生活，关注后可以在小圈子外互动。</span></div>
        <div className="filter-row">{filters.map((f) => <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>{f}</button>)}</div>
      </div>
      <div className="people-grid">
        {list.map((u, i) => (
          <article className="person-card" key={u.id} style={{ animationDelay: `${i * 60}ms` }}>
            <div className="person-cover" style={{ background: `linear-gradient(120deg,hsl(${u.hue} 88% 74%),hsl(${(u.hue + 70) % 360} 84% 60%))` }} />
            <div className="person-body">
              <Avatar person={u} size={62} />
              <h3>{u.name}</h3><span className="handle">{u.handle} · {u.city}</span>
              <p>{u.bio}</p>
              <div className="chips">{u.tags.map((t) => <span key={t}>#{t}</span>)}</div>
              <div className="person-meta"><span><strong>{u.records}</strong> 公开记录</span><span><strong>{u.followers.toLocaleString()}</strong> 关注者</span></div>
              <div className="person-actions">
                <button className={following.has(u.id) ? 'follow-btn on' : 'follow-btn'} onClick={() => toggle(u.id)}>{following.has(u.id) ? '已关注' : '关注'}</button>
                <button className="ghost-btn" onClick={() => onOpen(u)}>看主页</button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!list.length && <p className="empty">这个标签下暂时没有人，换一个看看。</p>}
    </section>
  )
}

function Profile({ person, onChat }) {
  const [following, setFollowing] = useState(false)
  const posts = [
    { id: 'p1', title: `${person.city}的傍晚`, content: '天色慢慢暗下来，街灯一盏一盏亮起，今天也值得被记住。', mood: person.mood, place: person.city, tags: person.tags.slice(0, 2), date: '今天', hue: person.hue },
    { id: 'p2', title: '小小的仪式感', content: '给自己买了一束花，放在窗边，房间一下子温柔了。', mood: '开心', place: person.city, tags: ['日常'], date: '昨天', hue: (person.hue + 60) % 360 },
    { id: 'p3', title: '周末出走计划', content: '下个周末想去一个没去过的地方，带上相机和好心情。', mood: '期待', place: '', tags: ['出行', '摄影'], date: '3 天前', hue: (person.hue + 120) % 360 },
  ]
  return (
    <section className="view-card profile-card">
      <div className="profile-cover" style={{ background: `linear-gradient(115deg,hsl(${person.hue} 88% 72%),hsl(${(person.hue + 70) % 360} 84% 58%) 55%,hsl(${(person.hue + 140) % 360} 80% 62%))` }}>
        <span className="cover-badge">公开主页</span>
      </div>
      <div className="profile-main">
        <div className="profile-id">
          <Avatar person={person} size={104} />
          <div>
            <h2>{person.name}</h2>
            <span className="handle">{person.handle} · {person.city}</span>
            <p>{person.bio}</p>
            <div className="chips">{person.tags.map((t) => <span key={t}>#{t}</span>)}</div>
          </div>
          <div className="profile-actions">
            <button className={following ? 'follow-btn on' : 'follow-btn'} onClick={() => setFollowing(!following)}>{following ? '已关注' : '关注'}</button>
            <button className="ghost-btn" onClick={onChat}>发消息</button>
          </div>
        </div>
        <div className="profile-stats">
          <div><strong>{person.records}</strong><span>公开记录</span></div>
          <div><strong>{person.followers.toLocaleString()}</strong><span>关注者</span></div>
          <div><strong>312</strong><span>正在关注</span></div>
          <div><strong>48</strong><span>连续记录天数</span></div>
        </div>
        <div className="panel-head"><div><p>PUBLIC TIMELINE</p><h2>公开时间线</h2></div><span>私密记录不会出现在这里</span></div>
        <MomentList moments={posts} />
      </div>
    </section>
  )
}

const CHATS = [
  { id: 'c1', person: PEOPLE[0], unread: 2, time: '21:42', msgs: [
    { role: 'them', text: '你上次去西贡那家海鲜店叫什么来着？' },
    { role: 'me', text: '全记海鲜，码头边那家，记得订位' },
    { role: 'them', text: '好！这周六去，你来不来？' },
  ] },
  { id: 'c2', person: PEOPLE[2], unread: 0, time: '18:05', msgs: [
    { role: 'them', text: '旺角新开的甜品店我替你试了' },
    { role: 'me', text: '怎么样，值得排队吗' },
    { role: 'them', text: '杨枝甘露绝了，下次一起' },
  ] },
  { id: 'c3', person: PEOPLE[1], unread: 1, time: '昨天', msgs: [
    { role: 'them', text: '今晚维港夜跑，来不来' },
  ] },
  { id: 'c4', person: PEOPLE[5], unread: 0, time: '周一', msgs: [
    { role: 'me', text: '大东山的日出照片太好看了' },
    { role: 'them', text: '下次带你去，凌晨四点出发那种' },
  ] },
]
const REPLIES = ['哈哈，好呀', '记下来了，回头细说', '这个可以有，周末安排上', '你这么一说我也想去了']

function MessagesView() {
  const [chats, setChats] = useState(CHATS)
  const [activeId, setActiveId] = useState('c1')
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef(null)
  const active = chats.find((c) => c.id === activeId)
  useEffect(() => { const box = endRef.current?.parentElement; box?.scrollTo({ top: box.scrollHeight, behavior: 'smooth' }) }, [active?.msgs, typing])

  function open(id) {
    setActiveId(id)
    setChats((cs) => cs.map((c) => c.id === id ? { ...c, unread: 0 } : c))
  }
  function send(e) {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    setDraft('')
    setChats((cs) => cs.map((c) => c.id === activeId ? { ...c, time: '刚刚', msgs: [...c.msgs, { role: 'me', text }] } : c))
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      const reply = REPLIES[Math.floor(Math.random() * REPLIES.length)]
      setChats((cs) => cs.map((c) => c.id === activeId ? { ...c, msgs: [...c.msgs, { role: 'them', text: reply }] } : c))
    }, 1100)
  }
  return (
    <section className="view-card dm-card">
      <aside className="dm-list">
        <div className="panel-head"><div><p>MESSAGES</p><h2>消息</h2></div></div>
        {chats.map((c) => (
          <button key={c.id} className={c.id === activeId ? 'dm-item active' : 'dm-item'} onClick={() => open(c.id)}>
            <Avatar person={c.person} size={48} />
            <span className="dm-meta"><strong>{c.person.name}</strong><small>{c.msgs[c.msgs.length - 1]?.text}</small></span>
            <span className="dm-side"><small>{c.time}</small>{c.unread > 0 && <em>{c.unread}</em>}</span>
          </button>
        ))}
        <p className="panel-note">演示数据。正式版走 WebSocket，陌生人首条消息有限制，防骚扰和诈骗。</p>
      </aside>
      <div className="dm-window">
        <div className="chat-head">
          <Avatar person={active.person} size={44} />
          <div><strong>{active.person.name}</strong><span><i /> {active.person.city} · {active.person.handle}</span></div>
          <span className="private-pill">AI 防诈骗守护中</span>
        </div>
        <div className="messages dm-messages">
          {active.msgs.map((m, i) => <div key={i} className={`bubble ${m.role === 'me' ? 'me' : 'ai'}`}>{m.text}</div>)}
          {typing && <div className="bubble ai typing"><span /><span /><span /></div>}
          <div ref={endRef} />
        </div>
        <form className="composer" onSubmit={send}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`给 ${active.person.name} 发消息…`} />
          <button className="send-btn" disabled={!draft.trim()}>发送</button>
        </form>
      </div>
    </section>
  )
}
