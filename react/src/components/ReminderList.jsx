const STATUS = {
  PENDING: '未完成',
  DONE: '已完成',
  SNOOZED: '稍後提醒',
  CANCELLED: '已取消',
}

export default function ReminderList({ list, onDone, onDelete }) {
  if (!list || list.length === 0) {
    return <p className="muted">暫時沒有提醒。</p>
  }

  return (
    <ul className="reminders">
      {list.map((r) => (
        <li key={r.id}>
          <div className="reminder-main">
            <strong>{r.title}</strong>
            <span className="muted">
              {new Date(r.remindAt).toLocaleString('zh-HK')} · {STATUS[r.status] || r.status}
            </span>
          </div>
          <div className="reminder-actions">
            {r.status !== 'DONE' && (
              <button className="btn small" onClick={() => onDone(r.id)}>
                標為完成
              </button>
            )}
            <button className="btn small ghost" onClick={() => onDelete(r.id)}>
              刪除
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}