function Loader({ label = 'Loading', size = 'md', overlay = false }) {
  const className = `loader loader-${size}${overlay ? ' loader-overlay' : ''}`

  return (
    <div className={className} role="status" aria-live="polite">
      <span className="loader-spinner" aria-hidden="true" />
      {label ? <span>{label}</span> : <span className="sr-only">Loading</span>}
    </div>
  )
}

export default Loader
