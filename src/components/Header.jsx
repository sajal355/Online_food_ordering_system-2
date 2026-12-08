import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Bike, ChefHat, RotateCcw, ShoppingBag, UserCog, UtensilsCrossed } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { isRiderAvailable } from '../services/selectors.js';
import ConfirmDialog from './ConfirmDialog.jsx';
import ProfileModal from './ProfileModal.jsx';
import NotificationBell from './NotificationBell.jsx';

const ROLES = [
  { key: 'customer', label: 'Customer', icon: ShoppingBag, path: '/customer', idKey: 'customerId' },
  { key: 'restaurant', label: 'Restaurant', icon: ChefHat, path: '/restaurant', idKey: 'restaurantId' },
  { key: 'rider', label: 'Rider', icon: Bike, path: '/rider', idKey: 'riderId' },
];

export function roleFromPath(pathname) {
  if (pathname.startsWith('/restaurant')) return 'restaurant';
  if (pathname.startsWith('/rider')) return 'rider';
  return 'customer';
}

export default function Header() {
  const { state, act, resetDemo } = useApp();
  const { pathname } = useLocation();
  const role = ROLES.find((r) => r.key === roleFromPath(pathname));
  const [showProfile, setShowProfile] = useState(false);
  const [showReset, setShowReset] = useState(false);

  const options =
    role.key === 'customer'
      ? state.customers.map((c) => ({ id: c.customerId, label: c.name }))
      : role.key === 'restaurant'
        ? state.restaurants.map((r) => ({ id: r.restaurantId, label: r.name }))
        : state.riders.map((r) => ({
            id: r.riderId,
            label: `${r.name}${isRiderAvailable(state, r.riderId) ? '' : ' (on delivery)'}`,
          }));
  const activeId = state.session[role.idKey];

  const switchProfile = (id) =>
    act((draft) => {
      draft.session[role.idKey] = id;
    });

  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-icon">
            <UtensilsCrossed size={20} />
          </span>
          <span className="brand-name">FoodDash</span>
        </div>

        <nav className="role-tabs" aria-label="Switch role">
          {ROLES.map(({ key, label, icon: Icon, path }) => (
            <NavLink key={key} to={path} className={({ isActive }) => `role-tab${isActive ? ' active' : ''}`}>
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="profile-switch">
          <label className="sr-only" htmlFor="profile-select">
            Active {role.label}
          </label>
          <select
            id="profile-select"
            className="select"
            value={activeId}
            onChange={(e) => switchProfile(e.target.value)}
          >
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
          <NotificationBell key={`${role.key}-${activeId}`} audience={role.key} profileId={activeId} />
          <button className="btn btn-ghost btn-sm" onClick={() => setShowProfile(true)} title="Edit profile">
            <UserCog size={16} />
            <span className="hide-sm">Edit profile</span>
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowReset(true)} title="Reset demo data">
            <RotateCcw size={16} />
            <span className="hide-sm">Reset</span>
          </button>
        </div>
      </div>

      {showProfile && <ProfileModal role={role.key} id={activeId} onClose={() => setShowProfile(false)} />}
      <ConfirmDialog
        open={showReset}
        title="Reset demo data?"
        message="This deletes all orders, deliveries, cart contents, menu edits and profile edits, and restores the original sample data."
        confirmLabel="Reset demo data"
        danger
        onCancel={() => setShowReset(false)}
        onConfirm={() => {
          setShowReset(false);
          resetDemo();
        }}
      />
    </header>
  );
}
