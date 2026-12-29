const LABELS = {
  high: '高風險',
  medium: '要小心',
  low: '風險低',
  unknown: '判斷不到',
}

export default function ResultCard({ result }) {
  if (!result) return null

  const level = result.risk_level || 'unknown'
  const actions = result.recommended_actions || []
  const reasons = result.reasons || []

  return (
    <section className={`result result-${level}`}>
      <div className="result-level">
        <span className="dot" aria-hidden="true" />
        {LABELS[level] || LABELS.unknown}
      </div>

      <p className="result-summary">{result.summary}</p>

      {actions.length > 0 && (
        <>
          <h3>應該點做</h3>
          <ul className="result-actions">
            {actions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </>
      )}

      {reasons.length > 0 && (
        <>
          <h3>為甚麼</h3>
          <ul className="result-reasons">
            {reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}