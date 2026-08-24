function StatCard({ title, value, icon, tone = 'blue', caption }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-icon" aria-hidden="true">{icon}</div>
      <div>
        <span>{title}</span>
        <strong>{value}</strong>
        {caption ? <small>{caption}</small> : null}
      </div>
    </article>
  )
}

export default StatCard
