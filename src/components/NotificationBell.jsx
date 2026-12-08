import { useState } from 'react';
import { Bell } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getNotifications } from '../services/selectors.js';
import { markAllRead } from '../services/notifications.js';
import { formatDate } from '../utils/format.js';

export default function NotificationBell({ audience, profileId }) {
  const { state, act } = useApp();
  const [open, setOpen] = useState(false);
  const items = getNotifications(state, audience, profileId);
  const unread = items.filter((n) => n.unread).length;

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (!next && unread > 0) act((d) => markAllRead(d, audience, profileId));
  };

  return (
    <div className="bell">
      <button className="btn btn-ghost btn-sm" onClick={toggle} aria-label={`Notifications (${unread} unread)`} aria-expanded={open}>
        <Bell size={16} />
        {unread > 0 && <span className="count">{unread}</span>}
      </button>
      {open && (
        <div className="bell-panel" role="dialog" aria-label="Notifications">
          <div className="bell-head">
            <strong>Notifications</strong>
            <button className="btn btn-ghost btn-sm" onClick={toggle}>
              Close{unread > 0 ? ' & mark read' : ''}
            </button>
          </div>
          {items.length === 0 ? (
            <p className="muted pad">Nothing yet.</p>
          ) : (
            <ul className="bell-list">
              {items.slice(0, 30).map((n) => (
                <li key={n.id} className={n.unread ? 'unread' : ''}>
                  <span>{n.message}</span>
                  <small className="muted">{formatDate(n.createdAt)}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
