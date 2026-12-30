import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, getToken } from '../api/client.js'

const DEMO_PROFILE = {
  userId: 'demo', displayName: 'LIN', headline: 'Java 后端开发 · 正在把 AI 做进真实产品',
  bio: '在香港做 IT。白天写 Java 和微服务，晚上记录生活。这个主页本身就是我正在做的产品：React 前端、Spring Boot 业务层、Python AI 大脑。',
  city: 'Hong Kong', skillsJson: JSON.stringify(['Java', 'Spring Boot', 'MyBatis-Plus', 'MySQL', 'Redis', 'Python', 'FastAPI', 'React', 'RAG', 'Agent', 'Docker']),
  interestsJson: JSON.stringify(['健身', '记录生活', '聊天', 'AI 产品']),
  projectsJson: JSON.stringify([
    { name: 'Ukkei 日常', description: 'AI 生活记录 + 朋友小圈子：聊天即记录，AI 提取记忆，个人 RAG 回忆检索', url: 'https://github.com/jerrylin414/ukkei-ai', tech: ['React', 'Spring Boot', 'FastAPI', 'LLM'] },
    { name: 'Spring AI 项目', description: 'SSE 流式聊天、RAG 文件问答、Tool Calling、JWT 鉴权', url: 'https://github.com/jerrylin414/spring-ai-AI-J', tech: ['Java 17', 'Spring Boot', 'Spring AI', 'Redis'] },
  ]),
  githubUrl: 'https://github.com/jerrylin414', websiteUrl: '', coverHue: 18, openToWork: true,
  followerCount: 128, followingCount: 86, publicMomentCount: 42, following: false,
}

const list = (v) => { try { return Array.isArray(v) ? v : JSON.parse(v || '[]') } catch { return [] } }

export default function PublicProfile() {
  const { id } = useParams()
  const [p, setP] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (id === 'demo') { setP(DEMO_PROFILE); return }
    api.profile(id).then(setP).catch((e) => setError(e.message))
  }, [id])

  if (error) return <main className="profile-page"><p className="empty">主页加载失败：{error}</p><Link to="/">回到首页</Link></main>
  if (!p) return <main className="profile-page"><p className="empty">加载中…</p></main>

  const skills = list(p.skillsJson)
  const interests = list(p.interestsJson)
  const projects = list(p.projectsJson)
  const hue = p.coverHue ?? 18

  async function toggleFollow() {
    if (!getToken()) { location.href = '/login'; return }
    try { setP(p.following ? await api.unfollow(p.userId) : await api.follow(p.userId)) } catch (e) { setError(e.message) }
  }

  return (
    <div className="life-shell">
      <div className="aurora a1" /><div className="aurora a2" />
      <header className="life-nav">
        <a className="brand" href="/"><span className="brand-mark">日</span><span>Ukkei 日常<small>把日子，聊成回忆</small></span></a>
        <Link className="nav-cta" to="/me/edit">编辑我的主页</Link>
      </header>
      <main className="profile-page">
        <section className="view-card profile-card">
          <div className="profile-cover" style={{ background: `linear-gradient(115deg,hsl(${hue} 88% 72%),hsl(${(hue + 70) % 360} 84% 58%) 55%,hsl(${(hue + 140) % 360} 80% 62%))` }}>
            <span className="cover-badge">公开主页 · 无需登录即可查看</span>
            {p.openToWork && <span className="cover-badge work">Open to work</span>}
          </div>
          <div className="profile-main">
            <div className="profile-id">
              <div className="p-avatar" style={{ width: 104, height: 104, fontSize: 40, background: `linear-gradient(135deg,hsl(${hue} 85% 68%),hsl(${(hue + 60) % 360} 82% 56%))` }}>{(p.displayName || 'U').slice(0, 1)}</div>
              <div>
                <h2>{p.displayName}</h2>
                <span className="handle">{[p.headline, p.city].filter(Boolean).join(' · ') || '还没有写一句话介绍'}</span>
                <p>{p.bio || '这个人还没有写自我介绍，先看看他的记录和项目吧。'}</p>
                <div className="chips">{interests.map((t) => <span key={t}>#{t}</span>)}</div>
              </div>
              <div className="profile-actions">
                <button className={p.following ? 'follow-btn on' : 'follow-btn'} onClick={toggleFollow}>{p.following ? '已关注' : '关注'}</button>
                <button className="ghost-btn" onClick={() => { navigator.clipboard?.writeText(location.href); setCopied(true) }}>{copied ? '链接已复制' : '复制分享链接'}</button>
              </div>
            </div>
            <div className="profile-stats">
              <div><strong>{p.publicMomentCount}</strong><span>公开记录</span></div>
              <div><strong>{p.followerCount}</strong><span>关注者</span></div>
              <div><strong>{p.followingCount}</strong><span>正在关注</span></div>
              <div><strong>{skills.length}</strong><span>技能标签</span></div>
            </div>

            <h3 className="section-title">擅长什么</h3>
            <div className="skill-cloud">{skills.map((s) => <span key={s}>{s}</span>)}</div>

            <h3 className="section-title">项目</h3>
            <div className="project-grid">
              {projects.map((pr) => (
                <article className="project-card" key={pr.name}>
                  <h4>{pr.name}</h4><p>{pr.description}</p>
                  <div className="chips">{(pr.tech || []).map((t) => <span key={t}>{t}</span>)}</div>
                  {pr.url && <a href={pr.url} target="_blank" rel="noreferrer">查看项目 →</a>}
                </article>
              ))}
            </div>

            <div className="profile-links">
              {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer">GitHub</a>}
              {p.websiteUrl && <a href={p.websiteUrl} target="_blank" rel="noreferrer">个人网站</a>}
              <Link to="/">来 Ukkei 日常记录你的生活</Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export function EditProfile() {
  const [form, setForm] = useState(null)
  const [msg, setMsg] = useState('')
  useEffect(() => {
    if (!getToken()) { location.href = '/login'; return }
    api.myProfile().then((p) => setForm({
      headline: p.headline || '', bio: p.bio || '', city: p.city || '',
      skills: list(p.skillsJson).join(', '), interests: list(p.interestsJson).join(', '),
      projects: list(p.projectsJson), githubUrl: p.githubUrl || '', websiteUrl: p.websiteUrl || '',
      coverHue: p.coverHue ?? 18, openToWork: Boolean(p.openToWork), userId: p.userId,
    })).catch((e) => setMsg(e.message))
  }, [])
  if (!form) return <main className="profile-page"><p className="empty">{msg || '加载中…'}</p></main>
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  async function save(e) {
    e.preventDefault()
    try {
      await api.updateProfile({
        headline: form.headline, bio: form.bio, city: form.city,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        interests: form.interests.split(',').map((s) => s.trim()).filter(Boolean),
        projects: form.projects, githubUrl: form.githubUrl, websiteUrl: form.websiteUrl,
        coverHue: Number(form.coverHue), openToWork: form.openToWork,
      })
      setMsg('保存成功，可以把主页链接发给面试官了')
    } catch (err) { setMsg(err.message) }
  }
  return (
    <div className="life-shell">
      <div className="aurora a1" /><div className="aurora a2" />
      <header className="life-nav">
        <a className="brand" href="/"><span className="brand-mark">日</span><span>Ukkei 日常<small>把日子，聊成回忆</small></span></a>
        <Link className="nav-cta" to={`/u/${form.userId}`}>预览公开主页</Link>
      </header>
    <main className="profile-page">
      <form className="edit-card" onSubmit={save}>
        <h1>编辑我的主页</h1>
        <p>保存后分享链接：<code>{location.origin}/u/{form.userId}</code></p>
        <label>一句话介绍<input value={form.headline} onChange={(e) => set('headline', e.target.value)} placeholder="Java 后端开发 · 正在把 AI 做进真实产品" /></label>
        <label>关于我<textarea rows={4} value={form.bio} onChange={(e) => set('bio', e.target.value)} /></label>
        <label>城市<input value={form.city} onChange={(e) => set('city', e.target.value)} /></label>
        <label>技能（逗号分隔）<input value={form.skills} onChange={(e) => set('skills', e.target.value)} placeholder="Java, Spring Boot, Python, React" /></label>
        <label>兴趣（逗号分隔）<input value={form.interests} onChange={(e) => set('interests', e.target.value)} /></label>
        <label>GitHub<input value={form.githubUrl} onChange={(e) => set('githubUrl', e.target.value)} /></label>
        <label>个人网站<input value={form.websiteUrl} onChange={(e) => set('websiteUrl', e.target.value)} /></label>
        <label className="check"><input type="checkbox" checked={form.openToWork} onChange={(e) => set('openToWork', e.target.checked)} /> 显示 Open to work</label>
        {msg && <p className="notice">{msg}</p>}
        <button className="btn" type="submit">保存主页</button>
        <Link className="link" to={`/u/${form.userId}`}>预览公开主页</Link>
      </form>
    </main>
    </div>
  )
}
