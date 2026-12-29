import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import ResultCard from '../components/ResultCard.jsx'

export default function ParentHome() {
  const [file, setFile] = useState(null)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setResult(null)

    if (!file && !text.trim()) {
      setError('請先揀一張截圖，或者貼上訊息內容。')
      return
    }

    const form = new FormData()
    if (file) form.append('file', file)
    if (text.trim()) form.append('text', text.trim())

    setLoading(true)
    try {
      const data = await api.scamCheck(form)
      setResult(data)
    } catch (err) {
      setError(err.message || '檢查失敗，請再試一次。')
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setFile(null)
    setText('')
    setResult(null)
    setError('')
  }

  return (
    <main className="parent">
      <header className="parent-head">
        <h1>幫我睇下係咪騙人</h1>
        <p className="muted">影張相，或者把訊息貼上嚟。</p>
      </header>

      {!result && (
        <form className="parent-form" onSubmit={submit}>
          <label className="big-field">
            <span>一、影相檢查</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            {file && <em className="muted">已選：{file.name}</em>}
          </label>

          <label className="big-field">
            <span>二、貼上訊息檢查</span>
            <textarea
              rows={5}
              placeholder="把收到的短訊、WhatsApp 內容貼在這裡"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button className="btn huge" type="submit" disabled={loading}>
            {loading ? '正在檢查，請等等…' : '開始檢查'}
          </button>
        </form>
      )}

      {result && (
        <>
          <ResultCard result={result} />
          {result.extracted_text && (
            <details className="extracted">
              <summary>圖片上讀到的文字</summary>
              <p>{result.extracted_text}</p>
            </details>
          )}
          <button className="btn huge" onClick={reset}>
            再檢查另一個
          </button>
        </>
      )}

      <footer className="parent-foot">
        <Link to="/child">我是子女，去管理介面</Link>
      </footer>
    </main>
  )
}