export default function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="empty">
      {Icon && <Icon size={36} />}
      <h4>{title}</h4>
      {children && <p className="muted">{children}</p>}
    </div>
  );
}
