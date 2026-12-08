import { useState } from 'react';
import { Bike, Hourglass, ChefHat, ClipboardList, MapPin, Pencil, Phone, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import {
  getDeliveryForOrder,
  getOrdersForRestaurant,
  getRestaurant,
  getRider,
} from '../services/selectors.js';
import {
  acceptOrder,
  addMenuItem,
  removeMenuItem,
  updateMenuItem,
  updateOrderStatus,
} from '../services/restaurantService.js';
import { OrderStatus, STATUS_LABELS } from '../models/enums.js';
import { foodEmoji, formatDate, money, paymentLabel } from '../utils/format.js';
import { validateMenuItem } from '../utils/validation.js';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Steps from '../components/Steps.jsx';
import { Field } from '../components/ProfileModal.jsx';

export default function RestaurantPage() {
  const { state } = useApp();
  const restaurant = getRestaurant(state, state.session.restaurantId);
  return <RestaurantView key={restaurant.restaurantId} restaurant={restaurant} />;
}

function RestaurantView({ restaurant }) {
  const { state } = useApp();
  const [tab, setTab] = useState('orders');
  const orders = getOrdersForRestaurant(state, restaurant.restaurantId);
  const pending = orders.filter((o) => o.status === OrderStatus.PENDING).length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>
            {restaurant.emoji} {restaurant.name}
          </h1>
          <p className="muted">
            {restaurant.cuisine} · {orders.length} order{orders.length === 1 ? '' : 's'} · {restaurant.menu.length} menu items
          </p>
        </div>
      </div>

      <div className="tabs" role="tablist">
        <button className={`tab${tab === 'orders' ? ' active' : ''}`} role="tab" aria-selected={tab === 'orders'} onClick={() => setTab('orders')}>
          <ClipboardList size={16} /> Incoming orders
          {pending > 0 && <span className="count">{pending}</span>}
        </button>
        <button className={`tab${tab === 'menu' ? ' active' : ''}`} role="tab" aria-selected={tab === 'menu'} onClick={() => setTab('menu')}>
          <UtensilsCrossed size={16} /> Manage menu
        </button>
      </div>

      {tab === 'orders' ? <OrdersPanel restaurant={restaurant} orders={orders} /> : <MenuPanel restaurant={restaurant} />}
    </div>
  );
}

/* -------------------------------------------------------------- Orders */

const STEPS = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'PREPARING', label: 'Preparing' },
  { key: 'READY_FOR_PICKUP', label: 'Ready for pickup' },
];

function OrdersPanel({ restaurant, orders }) {
  const { state } = useApp();
  const [filter, setFilter] = useState('ALL');
  const shown = filter === 'ALL' ? orders : orders.filter((o) => o.status === filter);

  if (orders.length === 0) {
    return (
      <EmptyState icon={ChefHat} title="No orders yet">
        When a customer orders from {restaurant.name}, it shows up here. Switch to the Customer role to place one.
      </EmptyState>
    );
  }

  return (
    <div>
      <div className="chips">
        {['ALL', ...STEPS.map((s) => s.key)].map((f) => (
          <button key={f} className={`chip${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'ALL' ? 'All' : STATUS_LABELS[f]}
            <span className="count">{f === 'ALL' ? orders.length : orders.filter((o) => o.status === f).length}</span>
          </button>
        ))}
      </div>
      {shown.length === 0 && <EmptyState title="No orders with this status" />}
      <div className="stack">
        {shown.map((o) => (
          <OrderCard key={o.orderId} order={o} restaurant={restaurant} delivery={getDeliveryForOrder(state, o.orderId)} />
        ))}
      </div>
    </div>
  );
}

function OrderCard({ order, restaurant, delivery }) {
  const { state, act } = useApp();
  const rider = delivery ? getRider(state, delivery.riderId) : null;

  const next =
    order.status === OrderStatus.PENDING
      ? OrderStatus.PREPARING
      : order.status === OrderStatus.PREPARING
        ? OrderStatus.READY_FOR_PICKUP
        : null;

  const advance = () => {
    if (order.status === OrderStatus.PENDING) {
      act((d) => acceptOrder(d, restaurant.restaurantId, order.orderId), `Accepted ${order.orderId}. Now preparing.`);
    } else {
      act(
        (d) => updateOrderStatus(d, restaurant.restaurantId, order.orderId, next),
        `${order.orderId} is ready. Riders have been notified.`,
      );
    }
  };

  return (
    <article className="card">
      <div className="card-head">
        <div>
          <h3>{order.orderId}</h3>
          <span className="muted">{formatDate(order.orderDate)}</span>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <Steps steps={STEPS} current={order.status} />

      <div className="grid-2">
        <div>
          <h5>Items</h5>
          <ul className="plain-list">
            {order.items.map((i) => (
              <li key={i.itemId}>
                {i.quantity} × {i.name} <span className="muted">{money(i.subtotal)}</span>
              </li>
            ))}
          </ul>
          <p className="total-line">
            Total <strong>{money(order.totalPrice)}</strong> · {paymentLabel(order)}
          </p>
        </div>
        <div>
          <h5>Customer</h5>
          <p>
            <strong>{order.deliveryName}</strong>
          </p>
          <p className="icon-line">
            <Phone size={14} /> {order.deliveryPhone}
          </p>
          <p className="icon-line">
            <MapPin size={14} /> {order.deliveryAddress}
          </p>
          {order.deliveryNotes && <p className="muted">Note: {order.deliveryNotes}</p>}
        </div>
      </div>

      <div className="card-actions">
        {next && (
          <button className="btn btn-primary" onClick={advance}>
            {order.status === OrderStatus.PENDING ? 'Accept & start preparing' : 'Mark ready for pickup'}
          </button>
        )}

        {order.status === OrderStatus.READY_FOR_PICKUP && !delivery && (
          <p className="rider-line waiting">
            <Hourglass size={14} /> Waiting for a rider to accept this pickup. All riders have been notified.
          </p>
        )}

        {delivery && rider && (
          <p className="rider-line">
            <Bike size={14} /> Accepted by <strong>{rider.name}</strong> ({rider.phone}) · <StatusBadge status={delivery.deliveryStatus} />
          </p>
        )}
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- Menu */

const EMPTY_FORM = { name: '', description: '', price: '', isAvailable: true };

function MenuPanel({ restaurant }) {
  const { act } = useApp();
  const [editing, setEditing] = useState(null); // null | 'new' | item
  const [toRemove, setToRemove] = useState(null);

  return (
    <div>
      <div className="toolbar">
        <h2 className="section-title">Menu ({restaurant.menu.length})</h2>
        <button className="btn btn-primary" onClick={() => setEditing('new')}>
          <Plus size={16} /> Add item
        </button>
      </div>

      {restaurant.menu.length === 0 && (
        <EmptyState icon={UtensilsCrossed} title="Your menu is empty">
          Add your first item so customers can order from you.
        </EmptyState>
      )}

      <div className="menu-list">
        {restaurant.menu.map((item) => (
          <article key={item.itemId} className={`menu-item${item.isAvailable ? '' : ' unavailable'}`}>
            <div className="food-art" aria-hidden="true">
              {foodEmoji(item.name)}
            </div>
            <div className="menu-info">
              <div className="menu-title">
                <h4>{item.name}</h4>
                <span className={`badge ${item.isAvailable ? 'badge-available' : 'badge-unavailable'}`}>
                  {item.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <p className="muted">{item.description || 'No description.'}</p>
              <strong className="price">{money(item.price)}</strong>
            </div>
            <div className="menu-actions row">
              <label className="switch" title="Toggle availability">
                <input
                  type="checkbox"
                  checked={item.isAvailable}
                  onChange={(e) =>
                    act(
                      (d) => updateMenuItem(d, restaurant.restaurantId, item.itemId, { isAvailable: e.target.checked }),
                      `${item.name} is now ${e.target.checked ? 'available' : 'unavailable'}.`,
                    )
                  }
                />
                <span className="slider" />
                <span className="sr-only">Available</span>
              </label>
              <button className="icon-btn" onClick={() => setEditing(item)} aria-label={`Edit ${item.name}`}>
                <Pencil size={16} />
              </button>
              <button className="icon-btn danger" onClick={() => setToRemove(item)} aria-label={`Remove ${item.name}`}>
                <Trash2 size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>

      {editing && (
        <ItemForm
          key={editing === 'new' ? 'new' : editing.itemId}
          initial={editing === 'new' ? EMPTY_FORM : editing}
          isNew={editing === 'new'}
          onClose={() => setEditing(null)}
          onSave={(form) => {
            const res =
              editing === 'new'
                ? act((d) => addMenuItem(d, restaurant.restaurantId, form), `Added ${form.name.trim()} to the menu.`)
                : act((d) => updateMenuItem(d, restaurant.restaurantId, editing.itemId, form), `Updated ${form.name.trim()}.`);
            if (res.ok) setEditing(null);
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(toRemove)}
        title="Remove menu item?"
        message={toRemove ? `"${toRemove.name}" will disappear from the customer menu immediately. Past orders are not affected.` : ''}
        confirmLabel="Remove"
        danger
        onCancel={() => setToRemove(null)}
        onConfirm={() => {
          const item = toRemove;
          setToRemove(null);
          act((d) => removeMenuItem(d, restaurant.restaurantId, item.itemId), `Removed ${item.name}.`);
        }}
      />
    </div>
  );
}

function ItemForm({ initial, isNew, onClose, onSave }) {
  const [form, setForm] = useState({
    name: initial.name,
    description: initial.description,
    price: String(initial.price),
    isAvailable: initial.isAvailable,
  });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const errs = validateMenuItem(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({ ...form, price: Number(form.price) });
  };

  return (
    <Modal
      title={isNew ? 'Add menu item' : 'Edit menu item'}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit" form="item-form">
            {isNew ? 'Add item' : 'Save changes'}
          </button>
        </>
      }
    >
      <form id="item-form" className="form" onSubmit={submit} noValidate>
        <Field label="Item name" error={errors.name}>
          <input className="input" value={form.name} onChange={set('name')} autoFocus />
        </Field>
        <Field label="Description" error={errors.description}>
          <textarea className="input" rows={2} value={form.description} onChange={set('description')} />
        </Field>
        <Field label="Price ($)" error={errors.price}>
          <input className="input" value={form.price} onChange={set('price')} inputMode="decimal" />
        </Field>
        <label className="check">
          <input
            type="checkbox"
            checked={form.isAvailable}
            onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
          />
          Available to order
        </label>
      </form>
    </Modal>
  );
}
