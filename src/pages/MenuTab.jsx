import { useState } from 'react';
import { Minus, Plus, Search, UtensilsCrossed, X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { addToCart, clearCart, selectRestaurant } from '../services/customerService.js';
import { MAX_QTY } from '../models/enums.js';
import { foodEmoji, money } from '../utils/format.js';
import EmptyState from '../components/EmptyState.jsx';

const MODES = [
  { key: 'restaurants', label: 'Restaurants' },
  { key: 'food', label: 'Food' },
];

export default function MenuTab({ customer, restaurant, cart, onAdded }) {
  const { state, act } = useApp();
  const [mode, setMode] = useState('restaurants');
  const [query, setQuery] = useState('');
  const [qty, setQty] = useState({});

  const q = query.trim().toLowerCase();
  const restaurants =
    mode === 'restaurants' && q
      ? state.restaurants.filter((r) => `${r.name} ${r.cuisine}`.toLowerCase().includes(q))
      : state.restaurants;
  const foodResults =
    mode === 'food' && q
      ? state.restaurants
          .flatMap((r) =>
            r.menu
              .filter((m) => `${m.name} ${m.description}`.toLowerCase().includes(q))
              .map((m) => ({ ...m, restaurantId: r.restaurantId, restaurantName: r.name, restaurantEmoji: r.emoji })),
          )
          .sort((a, b) => Number(b.isAvailable) - Number(a.isAvailable) || a.price - b.price)
      : null;

  const available = restaurant.menu.filter((m) => m.isAvailable);
  const cartElsewhere = cart.restaurantId && cart.restaurantId !== restaurant.restaurantId;
  const getQty = (id) => qty[id] || 1;
  const bump = (id, d) => setQty((s) => ({ ...s, [id]: Math.min(MAX_QTY, Math.max(1, (s[id] || 1) + d)) }));

  const add = (item, restaurantId, restaurantName) => {
    const n = getQty(item.itemId);
    const res = act(
      (d) => addToCart(d, customer.customerId, restaurantId, item.itemId, n),
      `Added ${n} × ${item.name} (${restaurantName}) to your cart.`,
    );
    if (res.ok) {
      setQty((s) => ({ ...s, [item.itemId]: 1 }));
      onAdded();
    }
  };

  const openRestaurant = (id) => {
    act((d) => selectRestaurant(d, customer.customerId, id));
    setQuery('');
    setMode('restaurants');
  };

  return (
    <section>
      <div className="search-bar">
        <div className="search-input">
          <Search size={18} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={mode === 'food' ? 'Search for a dish, e.g. pizza, momo…' : 'Search restaurants or cuisines…'}
            aria-label={mode === 'food' ? 'Search food' : 'Search restaurants'}
          />
          {query && (
            <button className="icon-btn" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>
        <div className="segmented" role="group" aria-label="Search in">
          {MODES.map((m) => (
            <button key={m.key} className={mode === m.key ? 'active' : ''} aria-pressed={mode === m.key} onClick={() => setMode(m.key)}>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {cartElsewhere && (
        <div className="alert alert-warn">
          <span>
            Your cart contains items from <strong>{cart.restaurantName}</strong>. You can only order from one
            restaurant at a time.
          </span>
          <button className="btn btn-sm btn-ghost" onClick={() => act((d) => clearCart(d, customer.customerId), 'Cart cleared.')}>
            Clear cart
          </button>
        </div>
      )}

      {foodResults ? (
        <>
          <h2 className="section-title">
            {foodResults.length} dish{foodResults.length === 1 ? '' : 'es'} matching “{query.trim()}”
          </h2>
          {foodResults.length === 0 && (
            <EmptyState icon={Search} title="No dishes found">
              Try a different word, or search restaurants instead.
            </EmptyState>
          )}
          <div className="menu-list">
            {foodResults.map((item) => (
              <MenuRow
                key={item.itemId}
                item={item}
                label={
                  <button className="link-btn" onClick={() => openRestaurant(item.restaurantId)}>
                    {item.restaurantEmoji} {item.restaurantName}
                  </button>
                }
                qty={getQty(item.itemId)}
                bump={(d) => bump(item.itemId, d)}
                onAdd={() => add(item, item.restaurantId, item.restaurantName)}
              />
            ))}
          </div>
        </>
      ) : (
        <>
          <h2 className="section-title">{q ? `Restaurants matching “${query.trim()}”` : 'Choose a restaurant'}</h2>
          {restaurants.length === 0 && (
            <EmptyState icon={Search} title="No restaurants found">
              Try another name or cuisine, or search for a dish instead.
            </EmptyState>
          )}
          <div className="restaurant-grid">
            {restaurants.map((r) => (
              <button
                key={r.restaurantId}
                className={`restaurant-card${r.restaurantId === restaurant.restaurantId ? ' selected' : ''}`}
                onClick={() => act((d) => selectRestaurant(d, customer.customerId, r.restaurantId))}
                aria-pressed={r.restaurantId === restaurant.restaurantId}
              >
                <span className="restaurant-emoji">{r.emoji}</span>
                <span className="restaurant-info">
                  <strong>{r.name}</strong>
                  <small>{r.cuisine}</small>
                  <small className="muted">{r.menu.filter((m) => m.isAvailable).length} items available</small>
                </span>
              </button>
            ))}
          </div>

          <h2 className="section-title">
            {restaurant.emoji} {restaurant.name} menu
          </h2>
          <p className="muted mb">{restaurant.tagline}</p>

          {available.length === 0 && (
            <EmptyState icon={UtensilsCrossed} title="Nothing available right now">
              {restaurant.name} has no available items at the moment. Try another restaurant or check back soon.
            </EmptyState>
          )}

          <div className="menu-list">
            {restaurant.menu.map((item) => (
              <MenuRow
                key={item.itemId}
                item={item}
                qty={getQty(item.itemId)}
                bump={(d) => bump(item.itemId, d)}
                onAdd={() => add(item, restaurant.restaurantId, restaurant.name)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function MenuRow({ item, label, qty, bump, onAdd }) {
  return (
    <article className={`menu-item${item.isAvailable ? '' : ' unavailable'}`}>
      <div className="food-art" aria-hidden="true">
        {foodEmoji(item.name)}
      </div>
      <div className="menu-info">
        <div className="menu-title">
          <h4>{item.name}</h4>
          {!item.isAvailable && <span className="badge badge-unavailable">Unavailable</span>}
        </div>
        {label && <div className="muted">{label}</div>}
        <p className="muted">{item.description || 'No description.'}</p>
        <strong className="price">{money(item.price)}</strong>
      </div>
      <div className="menu-actions">
        {item.isAvailable && (
          <div className="stepper" aria-label={`Quantity for ${item.name}`}>
            <button className="icon-btn" onClick={() => bump(-1)} aria-label="Decrease">
              <Minus size={14} />
            </button>
            <span>{qty}</span>
            <button className="icon-btn" onClick={() => bump(1)} aria-label="Increase">
              <Plus size={14} />
            </button>
          </div>
        )}
        <button
          className={`btn btn-primary btn-sm${item.isAvailable ? '' : ' looks-disabled'}`}
          aria-disabled={!item.isAvailable}
          onClick={onAdd}
        >
          <Plus size={14} /> Add
        </button>
      </div>
    </article>
  );
}
