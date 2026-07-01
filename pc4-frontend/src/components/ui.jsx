export function ModuleHeader({ numero, titulo, descripcion }) {
  return (
    <header className="module-header">
      <span className="module-header__eyebrow">Modulo {numero}</span>
      <h2>{titulo}</h2>
      {descripcion && <p>{descripcion}</p>}
    </header>
  );
}

export function SubSection({ rf, titulo, descripcion, accent = "rust", children }) {
  return (
    <section className={`subsection subsection--${accent}`}>
      <div className="subsection__head">
        <span className="rf-tag">{rf}</span>
        <h3>{titulo}</h3>
      </div>
      {descripcion && <p className="subsection__desc">{descripcion}</p>}
      {children}
    </section>
  );
}

export function Card({ children, accent, tilt, className = "", ...rest }) {
  const classes = ["card"];
  if (accent) classes.push(`card--${accent}`);
  if (tilt) classes.push(`card--tilt-${tilt}`);
  if (className) classes.push(className);
  return (
    <div className={classes.join(" ")} {...rest}>
      {children}
    </div>
  );
}

export function Chip({ children, tone = "neutral" }) {
  return <span className={`chip chip--${tone}`}>{children}</span>;
}

export function Banner({ tone = "neutral", children }) {
  if (!children) return null;
  return <p className={`banner banner--${tone}`}>{children}</p>;
}

export function Spinner({ label }) {
  return (
    <div className="spinner-row">
      <span className="spinner" aria-hidden="true" />
      {label && <span>{label}</span>}
    </div>
  );
}

export function EmptyState({ title, description }) {
  return (
    <div className="empty-state">
      <p className="empty-state__title">{title}</p>
      {description && <p className="empty-state__description">{description}</p>}
    </div>
  );
}

export function Switch({ checked, onChange, label }) {
  return (
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch__track">
        <span className="switch__thumb" />
      </span>
      {label && <span className="switch__label">{label}</span>}
    </label>
  );
}

export function RatingBadge({ value = 0, max = 5 }) {
  return (
    <span className="rating-badge">
      {value.toFixed(1)} / {max}
    </span>
  );
}

export function IntentCard({ title, description, tone, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`intent-card intent-card--${tone}${selected ? " is-selected" : ""}`}
    >
      <span className="intent-card__title">{title}</span>
      <span className="intent-card__description">{description}</span>
    </button>
  );
}
