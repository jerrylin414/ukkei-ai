import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, clearToken, getToken, toast } from '../api/client.js'

const PROMPTS = ['今天发生了什么小事？', '和谁一起吃饭了？', '有什么想记住的瞬间？', '今天的心情怎么样？']
const HUES = [18, 145, 222, 265, 340, 35]

function localReply(text) {
  if (/累|加班|攰/.test(text)) return '辛苦了，我帮你记下今天。先好好休息，明天再慢慢说。'
  if (/开心|好玩|正|哈哈/.test(text)) return '听起来就很开心，我已经把这一天收进你的回忆里了。'
  if (/吃|饭|海鲜|咖啡/.test(text)) return '记下来了。以后你问我去哪吃过，我会帮你找回来。'
  return '记下来了。聊着聊着，生活就被留住了。'
}

// 按北京时间打招呼，不管用户设备在哪个时区
function greeting() {
  const hour = Number(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai', hour: 'numeric', hour12: false,
  }).format(new Date()))
  const tail = '今天有什么想聊的，或者想让我帮你记住的？'
  if (hour < 5) return `夜深了。${tail}`
  if (hour < 9) return `早上好。${tail}`
  if (hour < 12) return `上午好。${tail}`
  if (hour < 14) return `中午好。${tail}`
  if (hour < 18) return `下午好。${tail}`
  return `晚上好。${tail}`
}

export default function LifeHome() {
  const [moments, setMoments] = useState([])
  const [messages, setMessages] = useState([
    { role: 'ai', text: greeting() },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState(() => new URLSearchParams(location.search).get('tab') || 'today')
  const [notice, setNotice] = useState('')
  const [chatPeer, setChatPeer] = useState(null) // 从发现/主页点发消息带过来的人
  const [notifUnread, setNotifUnread] = useState(0)
  const [circles, setCircles] = useState([])
  const endRef = useRef(null)
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()))
  useEffect(() => { // 有 token 也要验一下，失效就显示登录/注册
    if (!getToken()) return
    api.me().then(() => setLoggedIn(true)).catch((e) => {
      if (/401|未登录|过期/.test(e.message)) { clearToken(); setLoggedIn(false) }
      // 后端没启动时保留登录态，按钮照常显示我的账号
    })
  }, [])
  const social = ['world', 'discover', 'profile', 'messages', 'notifications'].includes(tab)

  useEffect(() => { // 登录后恢复 AI 聊天记录
    if (!loggedIn) return
    api.lifeHistory().then((rows) => {
      if (rows?.length) setMessages(rows.map((r) => ({ role: r.role === 'user' ? 'me' : 'ai', text: r.content })))
    }).catch(() => {})
  }, [loggedIn])
  useEffect(() => { if (messages.length <= 1) return; const box = endRef.current?.parentElement; box?.scrollTo({ top: box.scrollHeight, behavior: 'smooth' }) }, [messages])
  useEffect(() => { window.scrollTo(0, 0) }, [])

  function loadMoments() {
    // 未登录看 DB 里的公开记录，登录看自己的
    const req = loggedIn ? api.moments() : api.publicMomentsFeed()
    req.then((rows) => setMoments((rows || []).map(toMoment))).catch(() => setMoments([]))
  }
  useEffect(loadMoments, [loggedIn])
  useEffect(() => {
    if (!loggedIn) return
    api.notifications().then((rows) => setNotifUnread((rows || []).filter((n) => !n.readAt).length)).catch(() => {})
    api.circles().then((rows) => setCircles(rows || [])).catch(() => {})
  }, [loggedIn, tab])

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
      const moment = saved ? toMoment(saved)
        : { id: Date.now(), title: text.slice(0, 18), content: text, mood: '平静', place: '', tags: ['日常'], date: '刚刚', hue: 18 }
      setMoments((m) => [moment, ...m.filter((x) => x.id !== moment.id)])
      setMessages((m) => [...m, { role: 'ai', text: reply }])
      setNotice(loggedIn ? '已保存到你的时间线' : '先体验一下，登录后就会保存到你的时间线')
      setTimeout(() => setNotice(''), 2600)
    } catch (err) {
      setMessages((m) => [...m, { role: 'ai', text: `刚才没保存成功：${err.message}` }])
    } finally { setSending(false) }
  }

  function startChat(peer) {
    setChatPeer(peer)
    setTab('messages')
  }

  return (
    <div className={tab === 'world' ? 'life-shell world-mode' : 'life-shell'}>
      <div className="aurora a1" /><div className="aurora a2" /><div className="grain" />
      <header className="life-nav">
        <a className="brand" href="/"><span className="brand-mark">日</span><span>Ukkei 日常<small>聊着聊着，生活就被记下来了</small></span></a>
        <nav>
          {[['today', '今天'], ['timeline', '时间线'], ['circles', '小圈子'], ['recall', '回忆'], ['world', '世界'], ['discover', '发现'], ['profile', '主页'], ['messages', '消息'], ['notifications', '通知']].map(([k, label]) => (
            <button key={k} className={(tab === k ? 'active ' : '') + (k === 'world' ? 'world-nav-btn' : '')} onClick={() => setTab(k)}>
              {k === 'world' ? '🌍 ' : ''}{label}{k === 'notifications' && notifUnread > 0 && <em className="nav-badge">{notifUnread}</em>}
            </button>
          ))}
        </nav>
        <Link className="nav-cta" to={loggedIn ? '/me/edit' : '/login'}>{loggedIn ? '我的账号' : '登录 / 注册'}</Link>
      </header>

      {social ? (
        <main className="social-main" key={tab}>
          {tab === 'world' && <World loggedIn={loggedIn} onChat={startChat} />}
          {tab === 'discover' && <Discover loggedIn={loggedIn} onChat={startChat} />}
          {tab === 'profile' && <MyProfile loggedIn={loggedIn} onChat={startChat} />}
          {tab === 'messages' && <MessagesView loggedIn={loggedIn} peer={chatPeer} />}
          {tab === 'notifications' && <Notifications loggedIn={loggedIn} onRead={() => setNotifUnread(0)} />}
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
            <div><strong>{loggedIn ? circles.length : '—'}</strong><span>个小圈子</span></div>
          </div>
          {!loggedIn && <p className="panel-note"><Link to="/login">登录</Link>后这里就是你自己的生活数字。</p>}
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
            <button type="button" className="icon-btn" title="照片记录" onClick={() => toast('照片记录快来了，先用文字记下这一刻吧')}>＋</button>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="说说今天吧，例如：下班和朋友吃了火锅…" />
            <button className="send-btn" disabled={sending || !input.trim()}>发送</button>
          </form>
        </section>

        <section className="side-panel">
          {tab === 'circles' ? (
            <Circles loggedIn={loggedIn} circles={circles} setCircles={setCircles} myMoments={moments} reloadMoments={loadMoments} />
          ) : tab === 'recall' ? (
            <Recall loggedIn={loggedIn} query={query} setQuery={setQuery} filtered={filtered} />
          ) : (
            <>
              <div className="panel-head"><div><p>{tab === 'today' ? 'TODAY' : 'TIMELINE'}</p><h2>{tab === 'today' ? '今日小卡片' : '你的时间线'}</h2></div><span>{new Date().toLocaleDateString('zh-HK', { month: 'long', day: 'numeric' })}</span></div>
              {!loggedIn && <p className="panel-note">大家的公开记录，<Link to="/login">登录</Link>后开始记录你自己的生活。</p>}
              <MomentList moments={tab === 'today' ? moments.slice(0, 3) : moments} loggedIn={loggedIn} circles={circles} reload={loadMoments} mine />
            </>
          )}
        </section>
      </main>)}

      {!social && <section className="feature-strip">
        <article><span>01</span><h3>聊天即记录</h3><p>文字、照片、语音随手发，AI 自动提取人物、地点、心情和标签。</p></article>
        <article><span>02</span><h3>问问过去</h3><p>问一句“上次去西贡是什么时候”，从自己的生活里找答案。</p></article>
        <article><span>03</span><h3>亲密小圈子</h3><p>情侣、死党、家人各一个圈子，逐条选择分享，不做公开朋友圈。</p></article>
        <article><span>04</span><h3>月度回忆册</h3><p>每月自动生成一本小册子，年底可以印成实体相册。</p></article>
      </section>}
      <nav className="bottom-nav">
        {[['today', '今天', '☀️'], ['world', '世界', '🌍'], ['discover', '发现', '🧭'], ['profile', '主页', '🏠'], ['messages', '消息', '💬'], ['circles', '小圈子', '👥']].map(([k, label, icon]) => (
          <button key={k} className={(tab === k ? 'active ' : '') + (k === 'world' ? 'world-nav-btn' : '')} onClick={() => setTab(k)}><span className="bn-icon">{icon}</span>{label}</button>
        ))}
      </nav>
      <footer className="life-footer">Ukkei 日常 · 聊着聊着，生活就被记下来了</footer>
    </div>
  )
}

function toMoment(r, i = 0) {
  return {
    id: r.id, userId: r.userId, circleId: r.circleId, title: r.title, content: r.content,
    mood: r.mood || '平静', place: r.place, tags: safeList(r.tagsJson), people: safeList(r.peopleJson),
    visibility: r.visibility || 'PRIVATE', date: fmtDate(r.occurredAt), hue: HUES[i % HUES.length],
    likeCount: r.likeCount || 0, commentCount: r.commentCount || 0, liked: Boolean(r.liked),
  }
}

function MomentList({ moments, loggedIn, circles = [], reload, mine = false }) {
  if (!moments.length) return <p className="empty">还没有记录，先在左边聊一句吧。</p>
  return <div className="moment-list">{moments.map((m) => (
    <MomentCard key={m.id} m={m} loggedIn={loggedIn} circles={circles} reload={reload} mine={mine} />
  ))}</div>
}

// 评论串：顶层评论 + 回复（parentId），回复缩进并显示 @谁
function CommentThread({ comments, canComment, onSubmit, loginHint }) {
  const [draft, setDraft] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  async function submit(e) {
    e.preventDefault()
    if (!draft.trim()) return
    await onSubmit(draft.trim(), replyTo?.id ?? null)
    setDraft(''); setReplyTo(null)
  }
  const tops = (comments || []).filter((c) => !c.parentId)
  const repliesOf = (id) => (comments || []).filter((c) => c.parentId === id)
  const line = (c, isReply) => (
    <p key={c.id} className={isReply ? 'comment-line reply' : 'comment-line'}>
      <strong>{c.displayName}</strong>
      {c.replyToName && <span className="reply-to"> 回复 @{c.replyToName}</span>}
      ：{c.content}
      {canComment && <button className="reply-btn" onClick={() => setReplyTo(c)}>回复</button>}
    </p>
  )
  return (
    <div className="comment-box">
      {comments === null && <p className="comment-line">加载评论…</p>}
      {tops.map((c) => (
        <div key={c.id}>
          {line(c, false)}
          {repliesOf(c.id).map((r) => line(r, true))}
        </div>
      ))}
      {comments !== null && !comments.length && <p className="comment-line">还没有评论，来说第一句。</p>}
      {!canComment && loginHint}
      {canComment && (
        <form className="comment-form" onSubmit={submit}>
          {replyTo && (
            <span className="replying">回复 @{replyTo.displayName}
              <button type="button" onClick={() => setReplyTo(null)}>✕</button>
            </span>
          )}
          <input value={draft} maxLength={1000} onChange={(e) => setDraft(e.target.value)}
            placeholder={replyTo ? `回复 ${replyTo.displayName}…` : '友善地聊聊…'} />
          <button className="act-btn" disabled={!draft.trim()}>评论</button>
        </form>
      )}
    </div>
  )
}

// 心情图标：蓝白主题小星球，奶油主题小兔子，嘴型随心情变
function MoodIcon({ mood }) {
  const sad = /难过|伤心|低落|累|疲惫/.test(mood || '')
  const happy = /开心|快乐|兴奋|幸福|满足/.test(mood || '')
  const mouth = sad ? 'M54 66 Q60 61 66 66' : happy ? 'M53 59 Q60 67 67 59' : 'M55 62 Q60 64 65 62'
  const bunnyMouth = sad ? 'M54 86 Q60 81 66 86' : happy ? 'M53 79 Q60 87 67 79' : 'M55 82 Q60 84 65 82'
  return (
    <span className="mood-icon" title={mood}>
      <svg viewBox="0 0 120 100" className="mood-planet" aria-hidden="true">
        <ellipse className="mascot-ring" cx="60" cy="58" rx="52" ry="15" />
        <circle className="mascot-body" cx="60" cy="50" r="34" />
        <circle className="mascot-eye" cx="50" cy="50" r="3.4" />
        <circle className="mascot-eye" cx="70" cy="50" r="3.4" />
        <path className="mascot-mouth" d={mouth} />
        <circle className="mascot-cheek" cx="42" cy="59" r="4.5" />
        <circle className="mascot-cheek" cx="78" cy="59" r="4.5" />
      </svg>
      <svg viewBox="0 0 120 110" className="mood-bunny" aria-hidden="true">
        <ellipse className="bunny-ear" cx="42" cy="26" rx="11" ry="26" />
        <ellipse className="bunny-ear" cx="78" cy="26" rx="11" ry="26" />
        <ellipse className="bunny-ear-in" cx="42" cy="28" rx="5" ry="17" />
        <ellipse className="bunny-ear-in" cx="78" cy="28" rx="5" ry="17" />
        <circle className="bunny-face" cx="60" cy="72" r="34" />
        <circle className="mascot-eye" cx="49" cy="70" r="3.4" />
        <circle className="mascot-eye" cx="71" cy="70" r="3.4" />
        <path className="mascot-mouth" d={bunnyMouth} />
        <circle className="mascot-cheek" cx="41" cy="79" r="5" />
        <circle className="mascot-cheek" cx="79" cy="79" r="5" />
      </svg>
    </span>
  )
}

function MomentCard({ m, loggedIn, circles, reload, mine }) {
  const [liked, setLiked] = useState(m.liked)
  const [likes, setLikes] = useState(m.likeCount || 0)
  const [open, setOpen] = useState(false)
  const [comments, setComments] = useState(null)
  const [draft, setDraft] = useState('')
  const [err, setErr] = useState('')
  const real = loggedIn && typeof m.id === 'number'

  async function toggleLike() {
    if (!real) { setErr('登录后才能点赞'); return }
    try {
      const r = liked ? await api.unlike(m.id) : await api.like(m.id)
      setLiked(r.liked); setLikes(r.likeCount)
    } catch (e) { setErr(e.message) }
  }
  async function toggleComments() {
    setOpen(!open)
    if (!open && comments === null) {
      try { setComments(await api.comments(m.id)) } catch (e) { setErr(e.message) }
    }
  }
  async function addComment(content, parentId) {
    try {
      const c = await api.addComment(m.id, { content, parentId })
      setComments((cs) => [...(cs || []), c])
    } catch (e2) { setErr(e2.message) }
  }
  async function changeVis(v) {
    const [visibility, circleId] = v.split(':')
    try {
      await api.setVisibility(m.id, { visibility, circleId: circleId ? Number(circleId) : null })
      reload?.()
    } catch (e) { setErr(e.message) }
  }
  async function remove() {
    if (!confirm('删除这条记录？')) return
    try { await api.deleteMoment(m.id); reload?.() } catch (e) { setErr(e.message) }
  }

  return (
    <article className="moment">
      <div className="moment-art" style={{ background: `linear-gradient(135deg,hsl(${m.hue} 85% 72%),hsl(${(m.hue + 55) % 360} 80% 58%))` }}>
        <span>{m.date}</span><MoodIcon mood={m.mood} />
      </div>
      <div className="moment-body">
        <h3>{m.title}</h3><p>{m.content}</p>
        <div className="chips">
          {m.place && <span>{m.place}</span>}
          {(m.tags || []).map((t) => <span key={t}>#{t}</span>)}
          {mine && real && <span className="vis-chip">{visLabel(m.visibility)}</span>}
        </div>
        <div className="moment-actions">
          <button className={liked ? 'act-btn on' : 'act-btn'} onClick={toggleLike}>♥ {likes || ''} 点赞</button>
          <button className="act-btn" onClick={toggleComments}>评论{m.commentCount ? ` ${m.commentCount}` : ''}</button>
          {mine && real && (
            <>
              <select className="vis-select" value={m.visibility === 'CIRCLE' ? `CIRCLE:${m.circleId}` : m.visibility}
                onChange={(e) => changeVis(e.target.value)} title="可见性">
                <option value="PRIVATE">私密</option>
                <option value="PUBLIC">公开</option>
                {circles.map((c) => <option key={c.id} value={`CIRCLE:${c.id}`}>分享到「{c.name}」</option>)}
              </select>
              <button className="act-btn danger" onClick={remove}>删除</button>
            </>
          )}
        </div>
        {err && <p className="error">{err}</p>}
        {open && (
          <CommentThread comments={comments} canComment={real} onSubmit={addComment}
            loginHint={<p className="panel-note">登录后可以评论。</p>} />
        )}
      </div>
    </article>
  )
}

function visLabel(v) {
  return v === 'PUBLIC' ? '公开' : v === 'CIRCLE' ? '圈子可见' : '私密'
}

function LoginHint({ text }) {
  return (
    <section className="view-card login-hint">
      <h2>{text}</h2>
      <p>登录后，这里就是你自己的主页和时间线。</p>
      <Link className="nav-cta" to="/login">去登录 / 注册</Link>
    </section>
  )
}

function Circles({ loggedIn, circles, setCircles, myMoments, reloadMoments }) {
  const [name, setName] = useState('')
  const [active, setActive] = useState(null)
  const [rows, setRows] = useState([])
  const [memberId, setMemberId] = useState('')
  const [err, setErr] = useState('')

  async function create(e) {
    e.preventDefault()
    if (!name.trim()) return
    try {
      const c = await api.createCircle({ name: name.trim() })
      setCircles((cs) => [c, ...cs]); setName('')
    } catch (e2) { setErr(e2.message) }
  }
  async function enter(c) {
    setActive(c); setErr('')
    try { setRows((await api.circleMoments(c.id) || []).map(toMoment)) }
    catch (e) { setErr(e.message) }
  }
  async function addMember(e) {
    e.preventDefault()
    try {
      await api.addMember(active.id, { userId: Number(memberId) })
      setMemberId(''); setErr('')
      const fresh = await api.circles()
      setCircles(fresh || [])
      setActive((fresh || []).find((c) => c.id === active.id) || active)
    } catch (e2) { setErr(e2.message) }
  }
  async function share(m) {
    try { await api.setVisibility(m.id, { visibility: 'CIRCLE', circleId: active.id }); reloadMoments(); enter(active) }
    catch (e) { setErr(e.message) }
  }

  if (!loggedIn) {
    return <LoginHint text="只给最亲近的人" />
  }

  if (active) {
    const mine = myMoments.filter((m) => typeof m.id === 'number' && !(m.visibility === 'CIRCLE' && m.circleId === active.id))
    return <>
      <div className="panel-head">
        <div><p>CIRCLE</p><h2>{active.name}</h2></div>
        <button className="ghost-btn" onClick={() => setActive(null)}>返回</button>
      </div>
      <p className="panel-note">成员：{(active.members || []).map((m) => m.displayName).join('、') || '只有你'}</p>
      <form className="inline-form" onSubmit={addMember}>
        <input value={memberId} onChange={(e) => setMemberId(e.target.value.replace(/\D/g, ''))} placeholder="输入对方用户 ID 拉进圈子" />
        <button className="send-btn" disabled={!memberId}>拉人</button>
      </form>
      {err && <p className="error">{err}</p>}
      <MomentList moments={rows} loggedIn={loggedIn} circles={circles} reload={() => enter(active)} />
      {!!mine.length && <>
        <h3 className="section-title">分享我的记录到这个圈子</h3>
        {mine.slice(0, 5).map((m) => (
          <div key={m.id} className="share-row"><span>{m.title}</span><button className="ghost-btn" onClick={() => share(m)}>分享</button></div>
        ))}
      </>}
    </>
  }

  return <>
    <div className="panel-head"><div><p>CIRCLES</p><h2>只给最亲近的人</h2></div></div>
    <form className="inline-form" onSubmit={create}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="新圈子名字，例如：我们的小日子" />
      <button className="send-btn" disabled={!name.trim()}>新建圈子</button>
    </form>
    {err && <p className="error">{err}</p>}
    <div className="circle-list">
      {circles.map((c, i) => (
        <article key={c.id} className="circle-card">
          <div className="circle-orb" style={{ background: `conic-gradient(from 40deg,hsl(${HUES[i % HUES.length]} 85% 70%),hsl(${(HUES[i % HUES.length] + 80) % 360} 85% 62%),hsl(${HUES[i % HUES.length]} 85% 70%))` }} />
          <div><h3>{c.name}</h3><p>{(c.members || []).length} 位成员</p><span>{(c.members || []).map((m) => m.displayName).join('、')}</span></div>
          <button onClick={() => enter(c)}>进入</button>
        </article>
      ))}
      {!circles.length && <p className="empty">还没有圈子，建一个把最亲近的人拉进来。</p>}
    </div>
    <p className="panel-note">默认私密，分享逐条确认。没有公开动态，没有陌生人打扰。</p>
  </>
}

function Recall({ loggedIn, query, setQuery, filtered }) {
  const [answer, setAnswer] = useState('')
  const [hits, setHits] = useState(null)
  const [asking, setAsking] = useState(false)
  const [err, setErr] = useState('')

  async function ask(e) {
    e.preventDefault()
    if (!query.trim() || asking) return
    if (!loggedIn) { setErr('登录后 AI 才能从你的记录里找答案'); return }
    setAsking(true); setErr('')
    try {
      const r = await api.recall({ question: query.trim() })
      setAnswer(r.answer || '')
      setHits((r.hits || []).map((h, i) => toMoment({
        id: h.id, title: h.title, content: h.content, mood: h.mood, place: h.place,
        tagsJson: '[]', visibility: 'PRIVATE', occurredAt: h.occurredAt,
      }, i)))
    } catch (e2) { setErr(e2.message) } finally { setAsking(false) }
  }

  return <>
    <div className="panel-head"><div><p>RECALL</p><h2>问问过去</h2></div></div>
    <form onSubmit={ask}>
      <input className="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="例如：上次去西贡吃了什么？" />
      <button className="send-btn recall-btn" disabled={asking || !query.trim()}>{asking ? '回忆中…' : '让 AI 回忆'}</button>
    </form>
    <p className="panel-note">输入时即时过滤下面的记录；点「让 AI 回忆」，我会从你的记录里帮你找答案。</p>
    {err && <p className="error">{err}</p>}
    {answer && <div className="recall-answer">{answer}</div>}
    <MomentList moments={hits !== null ? hits : filtered} loggedIn={loggedIn} />
    {hits !== null && <button className="link" onClick={() => { setHits(null); setAnswer('') }}>回到全部记录</button>}
  </>
}

function safeList(v) { try { return Array.isArray(v) ? v : JSON.parse(v || '[]') } catch { return [] } }
function fmtDate(v) { return v ? new Date(v).toLocaleDateString('zh-HK', { month: 'numeric', day: 'numeric' }) : '今天' }


function Avatar({ person, size = 56 }) {
  const name = person.name || person.displayName || 'U'
  const hue = person.hue ?? person.coverHue ?? 18
  return <div className="p-avatar" style={{ width: size, height: size, fontSize: size * 0.38, background: `linear-gradient(135deg,hsl(${hue} 85% 68%),hsl(${(hue + 60) % 360} 82% 56%))` }}>{name.slice(0, 1)}</div>
}

function Discover({ loggedIn, onChat }) {
  const nav = useNavigate()
  const [people, setPeople] = useState(null)
  const [filter, setFilter] = useState('全部')
  const [err, setErr] = useState('')

  useEffect(() => {
    api.discover().then((rows) => setPeople((rows || []).map((p) => ({
      id: p.userId, name: p.displayName, bio: p.bio || p.headline || '还没有写自我介绍',
      city: p.city || '', tags: [...safeList(p.interestsJson), ...safeList(p.skillsJson)].slice(0, 4),
      records: p.publicMomentCount, followers: p.followerCount, hue: p.coverHue ?? 18, following: p.following,
    })))).catch((e) => setErr(e.message))
  }, [loggedIn])

  const source = people || []
  const filters = ['全部', ...new Set(source.flatMap((u) => u.tags))].slice(0, 8)
  const list = source.filter((u) => filter === '全部' || u.tags.includes(filter))

  async function toggle(u) {
    if (!loggedIn) { nav('/login'); return }
    try {
      const p = u.following ? await api.unfollow(u.id) : await api.follow(u.id)
      setPeople((ps) => ps.map((x) => x.id === u.id ? { ...x, following: p.following, followers: p.followerCount } : x)); toast(p.following ? `已关注 ${u.name}` : `已取关 ${u.name}`, 'ok')
    } catch (e) { setErr(e.message) }
  }
  async function block(u) {
    if (!confirm(`拉黑 ${u.name}？对方将不能关注你、不能给你发消息。`)) return
    try { await api.block(u.id); setPeople((ps) => ps.filter((x) => x.id !== u.id)); toast(`已拉黑 ${u.name}`, 'ok') }
    catch (e) { setErr(e.message) }
  }
  async function report(u) {
    const reason = prompt(`举报 ${u.name} 的原因：`)
    if (!reason) return
    try { await api.report(u.id, { reason }); toast('已提交举报，我们会处理','ok') }
    catch (e) { setErr(e.message) }
  }

  return (
    <section className="view-card">
      <div className="view-head">
        <div><p>DISCOVER</p><h2>发现有趣的人</h2><span>{loggedIn ? '看看别人怎样记录生活，关注后可以私聊。' : '先看看大家怎样记录生活，登录后就能关注和私聊。'}</span></div>
        <div className="filter-row">{filters.map((f) => <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>{f}</button>)}</div>
      </div>
      {err && <p className="error">{err}</p>}
      {people === null && <p className="empty">加载中…</p>}
      <div className="people-grid">
        {list.map((u, i) => (
          <article className="person-card" key={u.id} style={{ animationDelay: `${i * 60}ms` }}>
            <div className="person-cover" style={{ background: `linear-gradient(120deg,hsl(${u.hue} 88% 74%),hsl(${(u.hue + 70) % 360} 84% 60%))` }} />
            <div className="person-body">
              <Avatar person={u} size={62} />
              <h3>{u.name}</h3><span className="handle">{u.city}</span>
              <p>{u.bio}</p>
              <div className="chips">{u.tags.map((t) => <span key={t}>#{t}</span>)}</div>
              <div className="person-meta"><span><strong>{u.records}</strong> 公开记录</span><span><strong>{Number(u.followers).toLocaleString()}</strong> 关注者</span></div>
              <div className="person-actions">
                <button className={u.following ? 'follow-btn on' : 'follow-btn'} onClick={() => toggle(u)}>{u.following ? '已关注' : '关注'}</button>
                <button className="ghost-btn" onClick={() => nav(`/u/${u.id}`)}>看主页</button>
                {loggedIn && <button className="ghost-btn" onClick={() => onChat(u)}>发消息</button>}
              </div>
              {loggedIn && (
                <div className="person-safety">
                  <button onClick={() => block(u)}>拉黑</button>
                  <button onClick={() => report(u)}>举报</button>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
      {loggedIn && people !== null && !list.length && <p className="empty">暂时没有其他用户，邀请朋友来记录生活吧。</p>}
      {!loggedIn && !list.length && <p className="empty">这个标签下暂时没有人，换一个看看。</p>}
    </section>
  )
}

function MyProfile({ loggedIn, onChat }) {
  const [p, setP] = useState(null)
  const [rows, setRows] = useState([])
  const [err, setErr] = useState('')
  useEffect(() => {
    if (!loggedIn) return
    api.myProfile().then((me) => {
      setP(me)
      return api.publicMoments(me.userId)
    }).then((r) => setRows((r || []).map(toMoment))).catch((e) => setErr(e.message))
  }, [loggedIn])

  if (!loggedIn) return <LoginHint text="登录后查看你的主页" />
  if (err) return <section className="view-card"><p className="error">{err}</p></section>
  if (!p) return <section className="view-card"><p className="empty">加载中…</p></section>
  const hue = p.coverHue ?? 18
  const skills = safeList(p.skillsJson)
  return (
    <section className="view-card profile-card">
      <div className="profile-cover" style={{ background: `linear-gradient(115deg,hsl(${hue} 88% 72%),hsl(${(hue + 70) % 360} 84% 58%) 55%,hsl(${(hue + 140) % 360} 80% 62%))` }}>
        <span className="cover-badge">我的主页</span>
        {p.openToWork && <span className="cover-badge work">Open to work</span>}
      </div>
      <div className="profile-main">
        <div className="profile-id">
          <Avatar person={{ name: p.displayName, hue }} size={104} />
          <div>
            <h2>{p.displayName}</h2>
            <span className="handle">{[p.headline, p.city].filter(Boolean).join(' · ') || '还没有写一句话介绍'}</span>
            <p>{p.bio || '还没有写自我介绍，去编辑主页补上吧。'}</p>
            <div className="chips">{safeList(p.interestsJson).map((t) => <span key={t}>#{t}</span>)}</div>
          </div>
          <div className="profile-actions">
            <Link className="follow-btn" to="/me/edit">编辑主页</Link>
            <Link className="ghost-btn" to={`/u/${p.userId}`}>公开主页</Link>
          </div>
        </div>
        <div className="profile-stats">
          <div><strong>{p.publicMomentCount}</strong><span>公开记录</span></div>
          <div><strong>{p.followerCount}</strong><span>关注者</span></div>
          <div><strong>{p.followingCount}</strong><span>正在关注</span></div>
          <div><strong>{skills.length}</strong><span>技能标签</span></div>
        </div>
        {!!skills.length && <>
          <h3 className="section-title">擅长什么</h3>
          <div className="skill-cloud">{skills.map((s) => <span key={s}>{s}</span>)}</div>
        </>}
        <div className="panel-head"><div><p>PUBLIC TIMELINE</p><h2>公开时间线</h2></div><span>把记录改成公开就会出现在这里</span></div>
        <MomentList moments={rows} loggedIn={loggedIn} />
      </div>
    </section>
  )
}


function MessagesView({ loggedIn, peer }) {
  const [chats, setChats] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [history, setHistory] = useState([])
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const [err, setErr] = useState('')
  const endRef = useRef(null)
  const active = chats.find((c) => c.id === activeId)
  // 新建会话：peer 还不在列表里时先占个位，发第一条才真正建会话
  const pendingPeer = loggedIn && peer && !chats.some((c) => c.peerId === peer.id) ? peer : null
  const shownPeer = active ? active.person : pendingPeer

  function loadChats(selectPeerId) {
    return api.conversations().then((rows) => {
      const list = (rows || []).map((c) => ({
        id: c.id, peerId: c.peerId, unread: c.unreadCount,
        time: fmtTime(c.lastMessageAt), last: c.lastMessage,
        person: { id: c.peerId, name: c.peerName, city: c.peerHeadline || '', hue: c.peerCoverHue ?? 18 },
      }))
      setChats(list)
      if (selectPeerId) {
        const hit = list.find((c) => c.peerId === selectPeerId)
        if (hit) open(hit)
      }
      return list
    }).catch((e) => setErr(e.message))
  }
  useEffect(() => { if (loggedIn) loadChats(peer?.id) }, [loggedIn]) // eslint-disable-line
  useEffect(() => { const box = endRef.current?.parentElement; box?.scrollTo({ top: box.scrollHeight, behavior: 'smooth' }) }, [history, typing, active?.msgs])

  async function open(c) {
    setActiveId(c.id)
    setChats((cs) => cs.map((x) => x.id === c.id ? { ...x, unread: 0 } : x))
    if (!loggedIn) return
    try {
      const rows = await api.history(c.id)
      setHistory((rows || []).map((m) => ({ role: m.senderId === c.peerId ? 'them' : 'me', text: m.content })))
    } catch (e) { setErr(e.message) }
  }

  async function send(e) {
    e.preventDefault()
    const text = draft.trim()
    if (!text || !shownPeer) return
    setDraft(''); setErr('')
    if (!loggedIn) return
    setHistory((h) => [...h, { role: 'me', text }])
    try {
      await api.sendMessage(shownPeer.id, { content: text })
      await loadChats(shownPeer.id)
    } catch (e2) {
      setErr(e2.message)
      setHistory((h) => h.slice(0, -1))
      setDraft(text)
    }
  }

  const msgs = loggedIn ? history : (active?.msgs || [])
  return (
    <section className="view-card dm-card">
      <aside className="dm-list">
        <div className="panel-head"><div><p>MESSAGES</p><h2>消息</h2></div></div>
        {!loggedIn && <p className="panel-note"><Link to="/login">登录</Link>后就能和朋友私聊。</p>}
        {pendingPeer && (
          <button className="dm-item active" onClick={() => { setActiveId(null); setHistory([]) }}>
            <Avatar person={pendingPeer} size={48} />
            <span className="dm-meta"><strong>{pendingPeer.name}</strong><small>新会话，打个招呼吧</small></span>
          </button>
        )}
        {chats.map((c) => (
          <button key={c.id} className={c.id === activeId ? 'dm-item active' : 'dm-item'} onClick={() => open(c)}>
            <Avatar person={c.person} size={48} />
            <span className="dm-meta"><strong>{c.person.name}</strong><small>{loggedIn ? c.last : c.msgs[c.msgs.length - 1]?.text}</small></span>
            <span className="dm-side"><small>{c.time}</small>{c.unread > 0 && <em>{c.unread}</em>}</span>
          </button>
        ))}
        {loggedIn && !chats.length && !pendingPeer && <p className="empty">还没有会话，去发现页找人聊聊。</p>}
        <p className="panel-note">陌生人未回复前最多先发 3 条，拉黑后双方不能再发，防骚扰。</p>
      </aside>
      <div className="dm-window">
        {shownPeer ? <>
          <div className="chat-head">
            <Avatar person={shownPeer} size={44} />
            <div><strong>{shownPeer.name}</strong><span><i /> {shownPeer.city || 'Ukkei 日常用户'}</span></div>
            <span className="private-pill">AI 防诈骗守护中</span>
          </div>
          <div className="messages dm-messages">
            {msgs.map((m, i) => <div key={i} className={`bubble ${m.role === 'me' ? 'me' : 'ai'}`}>{m.text}</div>)}
            {!msgs.length && <p className="empty">还没有消息，说第一句吧。</p>}
            {typing && <div className="bubble ai typing"><span /><span /><span /></div>}
            <div ref={endRef} />
          </div>
          {err && <p className="error dm-error">{err}</p>}
          <form className="composer" onSubmit={send}>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`给 ${shownPeer.name} 发消息…`} />
            <button className="send-btn" disabled={!draft.trim()}>发送</button>
          </form>
        </> : <p className="empty dm-empty">选一个会话开始聊天</p>}
      </div>
    </section>
  )
}

function fmtTime(v) {
  if (!v) return ''
  const d = new Date(v)
  const today = new Date().toDateString() === d.toDateString()
  return today ? d.toLocaleTimeString('zh-HK', { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('zh-HK', { month: 'numeric', day: 'numeric' })
}

function Notifications({ loggedIn, onRead }) {
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    if (!loggedIn) return
    api.notifications().then(setRows).catch((e) => setErr(e.message))
  }, [loggedIn])
  if (!loggedIn) return <LoginHint text="登录后查看通知" />

  async function readAll() {
    try {
      await api.readAllNotifications()
      setRows((rs) => (rs || []).map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })))
      onRead?.()
    } catch (e) { setErr(e.message) }
  }
  const icon = { FOLLOW: '＋', LIKE: '♥', COMMENT: '💬', MESSAGE: '✉', WORLD_LIKE: '🌍', WORLD_COMMENT: '🌍' }
  return (
    <section className="view-card">
      <div className="view-head">
        <div><p>NOTIFICATIONS</p><h2>通知</h2><span>关注、点赞、评论和私信都在这里。</span></div>
        <button className="ghost-btn" onClick={readAll}>全部已读</button>
      </div>
      {err && <p className="error">{err}</p>}
      {rows === null && <p className="empty">加载中…</p>}
      <div className="notif-list">
        {(rows || []).map((n) => (
          <article key={n.id} className={n.readAt ? 'notif-item' : 'notif-item unread'}>
            <span className="notif-icon">{icon[n.type] || '·'}</span>
            <div><p>{n.content}</p><small>{fmtTime(n.createdAt)}</small></div>
            {!n.readAt && <em className="notif-dot" />}
          </article>
        ))}
        {rows !== null && !rows.length && <p className="empty">还没有通知，去发现页认识新朋友吧。</p>}
      </div>
    </section>
  )
}

const MOODS = ['开心', '平静', '满足', '疲惫', '期待', '难过', '释然']

function World({ loggedIn, onChat }) {
  const [posts, setPosts] = useState(null)
  const [topics, setTopics] = useState([])
  const [sort, setSort] = useState('latest')
  const [topic, setTopic] = useState('')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [err, setErr] = useState('')
  const [draft, setDraft] = useState('')
  const [draftTopic, setDraftTopic] = useState('')
  const [mood, setMood] = useState('平静')
  const [anonymous, setAnonymous] = useState(false)
  const [posting, setPosting] = useState(false)

  async function load(nextPage = 1, append = false) {
    try {
      const r = await api.worldPosts({ sort, topic: topic || undefined, keyword: keyword.trim() || undefined, page: nextPage, size: 20 })
      setPosts((ps) => append ? [...(ps || []), ...r.posts] : r.posts)
      setPage(r.page); setHasMore(r.hasMore); setErr('')
    } catch (e) { setErr(e.message) }
  }
  useEffect(() => { load(1) }, [loggedIn, sort, topic]) // eslint-disable-line
  useEffect(() => { api.worldTopics().then(setTopics).catch(() => {}) }, [])
  // 从主页动态跳过来：滚到那帖并高亮，找不到就提示消失
  useEffect(() => {
    const target = new URLSearchParams(location.search).get('post')
    if (!target || posts === null) return
    const el = document.getElementById(`world-post-${target}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.classList.add('post-highlight')
      setTimeout(() => el.classList.remove('post-highlight'), 2600)
    } else if (posts.length) {
      toast('帖子已经消失啦~', 'error')
    }
    history.replaceState(null, '', location.pathname)
  }, [posts]) // eslint-disable-line

  async function publish(e) {
    e.preventDefault()
    if (!draft.trim() || posting) return
    setPosting(true)
    try {
      const post = await api.createWorldPost({
        content: draft.trim(), topic: draftTopic.trim() || null, mood, anonymous,
      })
      setPosts((ps) => [post, ...(ps || [])])
      setDraft(''); setDraftTopic(''); setErr('')
      api.worldTopics().then(setTopics).catch(() => {})
    } catch (e2) { setErr(e2.message) } finally { setPosting(false) }
  }

  return (
    <section className="view-card world-card">
      <div className="view-head">
        <div><p>WORLD</p><h2>🌍 世界广场</h2>
          <span>{loggedIn ? '看看全世界的人在聊什么，也可以匿名说一句心里话。' : '看看大家在聊什么，登录后你也能说一句。'}</span></div>
        <div className="filter-row">
          {[['latest', '最新'], ['hot', '热门'], ['following', '关注']].map(([k, label]) => (
            <button key={k} className={sort === k ? 'active' : ''} onClick={() => setSort(k)}>{label}</button>
          ))}
        </div>
      </div>

      {loggedIn ? (
        <form className="world-compose" onSubmit={publish}>
          <textarea rows={3} maxLength={2000} value={draft} onChange={(e) => setDraft(e.target.value)}
            placeholder="此刻想对世界说点什么？" />
          <div className="world-compose-row">
            <input className="world-topic-input" maxLength={50} value={draftTopic}
              onChange={(e) => setDraftTopic(e.target.value)} placeholder="话题，如：夜晚" />
            <select className="vis-select" value={mood} onChange={(e) => setMood(e.target.value)}>
              {MOODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <label className="switch">
              <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
              <span className="track" /> 匿名星球人
            </label>
            <button className="send-btn" disabled={posting || !draft.trim()}>{posting ? '发布中…' : '发布到世界'}</button>
          </div>
        </form>
      ) : (
        <p className="panel-note">登录后可以发帖、点赞、评论，<Link to="/login">去登录</Link>。</p>
      )}

      <div className="world-tools">
        <div className="filter-row">
          <button className={!topic ? 'active' : ''} onClick={() => setTopic('')}>全部话题</button>
          {topics.map((t) => (
            <button key={t.topic} className={topic === t.topic ? 'active' : ''}
              onClick={() => setTopic(topic === t.topic ? '' : t.topic)}>#{t.topic} {t.postCount}</button>
          ))}
        </div>
        {loggedIn && (
          <form className="world-search" onSubmit={(e) => { e.preventDefault(); load(1) }}>
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索帖子…" />
            <button className="act-btn" type="submit">搜索</button>
          </form>
        )}
      </div>

      {err && <p className="error">{err}</p>}
      {posts === null && <p className="empty">加载中…</p>}
      <div className="world-list">
        {(posts || []).map((post, i) => (
          <WorldPostCard key={post.id} post={post} index={i} loggedIn={loggedIn} onChat={onChat}
            onRemove={(id) => setPosts((ps) => ps.filter((x) => x.id !== id))} />
        ))}
      </div>
      {posts !== null && !posts.length && (
        <p className="empty">{sort === 'following' ? '关注的人还没在世界发帖，先去发现页关注几个朋友。' : '世界还很安静，来发第一帖吧。'}</p>
      )}
      {loggedIn && hasMore && (
        <button className="ghost-btn world-more" onClick={() => load(page + 1, true)}>加载更多</button>
      )}
    </section>
  )
}

function WorldPostCard({ post, index, loggedIn, onChat, onRemove }) {
  const nav = useNavigate()
  const [liked, setLiked] = useState(post.liked)
  const [likes, setLikes] = useState(post.likeCount || 0)
  const [commentCount, setCommentCount] = useState(post.commentCount || 0)
  const [open, setOpen] = useState(false)
  const [comments, setComments] = useState(null)
  const [draft, setDraft] = useState('')
  const [err, setErr] = useState('')
  const real = loggedIn

  async function toggleLike() {
    if (!real) { toast('登录后才能点赞', 'error'); return }
    try {
      const r = liked ? await api.unlikeWorldPost(post.id) : await api.likeWorldPost(post.id)
      setLiked(r.liked); setLikes(r.likeCount)
    } catch (e) { setErr(e.message) }
  }
  async function toggleComments() {
    setOpen(!open)
    if (!open && comments === null) {
      try { setComments(await api.worldComments(post.id)) } catch (e) { setErr(e.message) }
    }
  }
  async function addComment(content, parentId) {
    try {
      const c = await api.addWorldComment(post.id, { content, parentId })
      setComments((cs) => [...(cs || []), c])
      setCommentCount((n) => n + 1)
    } catch (e2) { setErr(e2.message) }
  }
  async function remove() {
    if (!confirm('删除这条帖子？')) return
    try { await api.deleteWorldPost(post.id); onRemove(post.id) } catch (e) { setErr(e.message) }
  }
  async function block() {
    if (!confirm(`拉黑 ${post.authorName}？对方的帖子将不再出现。`)) return
    try { await api.block(post.authorId); onRemove(post.id) } catch (e) { setErr(e.message) }
  }
  async function report() {
    const reason = prompt('举报这条帖子的原因：')
    if (!reason) return
    try { await api.reportWorldPost(post.id, { reason }); toast('已提交举报，我们会处理','ok') }
    catch (e) { setErr(e.message) }
  }

  return (
    <article id={`world-post-${post.id}`} className="world-post" style={{ animationDelay: `${(index % 10) * 60}ms` }}>
      <div className="world-post-head">
        <Avatar person={{ name: post.authorName, hue: post.authorHue ?? 18 }} size={48} />
        <div className="world-author">
          <strong>{post.authorName}{post.mine && <em className="mine-tag">我的</em>}</strong>
          <small>{[post.authorHeadline, post.city, post.createdAt ? fmtTime(post.createdAt) : ''].filter(Boolean).join(' · ')}</small>
        </div>
        <div className="chips">
          {post.topic && <span>#{post.topic}</span>}
          {post.mood && <MoodIcon mood={post.mood} />}
        </div>
      </div>
      <p className="world-content">{post.content}</p>
      <div className="moment-actions">
        <button className={liked ? 'act-btn on' : 'act-btn'} onClick={toggleLike}>♥ {likes || ''} 点赞</button>
        <button className="act-btn" onClick={toggleComments}>评论{commentCount ? ` ${commentCount}` : ''}</button>
        {real && post.authorId && !post.mine && (
          <>
            <button className="act-btn" onClick={() => nav(`/u/${post.authorId}`)}>看主页</button>
            <button className="act-btn" onClick={() => onChat({ id: post.authorId, name: post.authorName, hue: post.authorHue ?? 18 })}>发私信</button>
          </>
        )}
        {real && post.mine && <button className="act-btn danger" onClick={remove}>删除</button>}
      </div>
      {real && !post.mine && (
        <div className="person-safety">
          <button onClick={report}>举报帖子</button>
          {post.authorId && <button onClick={block}>拉黑作者</button>}
        </div>
      )}
      {err && <p className="error">{err}</p>}
      {open && (
        <CommentThread comments={comments} canComment={real} onSubmit={addComment}
          loginHint={<p className="comment-line">登录后参与评论。<button className="act-btn" onClick={() => nav('/login')}>去登录</button></p>} />
      )}
    </article>
  )
}
