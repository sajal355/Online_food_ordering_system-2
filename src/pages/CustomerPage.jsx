import { useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  Receipt,
  ShoppingCart,
  Trash2,
  UtensilsCrossed,
  Phone,
  MapPin,
  Bike,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getCustomer, getDeliveryForOrder, getOrdersForCustomer, getRider } from '../services/selectors.js';
import {
  addToCart,
  clearCart,
  placeOrder,
  removeCartItem,
  reviewCart,
  selectRestaurant,
  updateCartQuantity,
} from '../services/customerService.js';
import { OrderStatus, PAYMENT_METHODS, DeliveryStatus, WALLET_METHOD } from '../models/enums.js';
import { foodEmoji, formatDate, money, paymentLabel } from '../utils/format.js';
import { validateCheckout } from '../utils/validation.js';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Steps from '../components/Steps.jsx';
import { Field } from '../components/ProfileModal.jsx';
import MenuTab from './MenuTab.jsx';
import PaymentModal from '../components/PaymentModal.jsx';

export default function CustomerPage() {
  const { state } = useApp();
  const customer = getCustomer(state, state.session.customerId);
  return <CustomerView key={customer.customerId} customer={customer} />;
}

function CustomerView({ customer }) {
  const { state, act } = useApp();
  const [tab, setTab] = useState('menu');
  const [placed, setPlaced] = useState(null);

  const restaurant =
    state.restaurants.find((r) => r.restaurantId === customer.selectedRestaurantId) || state.restaurants[0];
  const cart = reviewCart(state, customer.customerId);
  const orders = getOrdersForCustomer(state, customer.customerId);

  const tabs = [
    { key: 'menu', label: 'Menu', icon: UtensilsCrossed },
    { key: 'cart', label: 'Cart', icon: ShoppingCart, count: cart.totalQuantity },
    { key: 'orders', label: 'My orders', icon: Receipt, count: orders.length },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Hi, {customer.name.split(' ')[0]} 👋</h1>
          <p className="muted">What are you craving today?</p>
        </div>
      </div>

      <div className="tabs" role="tablist">
        {tabs.map(({ key, label, icon: Icon, count }) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            className={`tab${tab === key ? ' active' : ''}`}
            onClick={() => setTab(key)}
          >
            <Icon size={16} />
            {label}
            {count > 0 && <span className="count">{count}</span>}
          </button>
        ))}
      </div>

      {tab === 'menu' && (
        <MenuTab customer={customer} restaurant={restaurant} cart={cart} onAdded={() => setPlaced(null)} />
      )}
      {tab === 'cart' && (
        <CartTab
          customer={customer}
          cart={cart}
          placed={placed}
          onPlaced={(o) => setPlaced(o)}
          goMenu={() => setTab('menu')}
          goOrders={() => {
            setPlaced(null);
            setTab('orders');
          }}
        />
      )}
      {tab === 'orders' && <OrdersTab orders={orders} goMenu={() => setTab('menu')} />}
    </div>
  );
}

/* ---------------------------------------------------------------- Cart */

function CartTab({ customer, cart, placed, onPlaced, goMenu, goOrders }) {
  const { act } = useApp();

  if (placed) {
    return (
      <div className="card confirmation">
        <CheckCircle2 size={44} className="ok-icon" />
        <h2>Order placed!</h2>
        <p className="muted">
          Order <strong>{placed.orderId}</strong> was sent to <strong>{placed.restaurantName}</strong>.
        </p>
        <ul className="plain-list">
          {placed.items.map((i) => (
            <li key={i.itemId}>
              {i.quantity} × {i.name} <span className="muted">{money(i.subtotal)}</span>
            </li>
          ))}
        </ul>
        <p>
          Total: <strong>{money(placed.totalPrice)}</strong> · {paymentLabel(placed)}
        </p>
        <p className="muted">
          Deliver to {placed.deliveryName}, {placed.deliveryAddress}
        </p>
        <button className="btn btn-primary" onClick={goOrders}>
          Track my order
        </button>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <EmptyState icon={ShoppingCart} title="Your cart is empty">
        Add some dishes from the menu, then come back here to check out.
        <br />
        <button className="btn btn-primary mt" onClick={goMenu}>
          Browse menu
        </button>
      </EmptyState>
    );
  }

  const blocked = cart.issues.length > 0;

  return (
    <div className="two-col">
      <section className="card">
        <div className="card-head">
          <h2>Your cart · {cart.restaurantName}</h2>
          <button className="btn btn-ghost btn-sm" onClick={() => act((d) => clearCart(d, customer.customerId), 'Cart cleared.')}>
            <Trash2 size={14} /> Clear
          </button>
        </div>

        {blocked && (
          <div className="alert alert-error">
            <span>
              {cart.issues.join(' ')} Remove those items to continue.
            </span>
          </div>
        )}

        <ul className="cart-list">
          {cart.items.map((item) => (
            <li key={item.itemId} className={item.unavailable ? 'unavailable' : ''}>
              <span className="food-art sm" aria-hidden="true">
                {foodEmoji(item.name)}
              </span>
              <div className="grow">
                <strong>{item.name}</strong>
                <div className="muted">
                  {money(item.unitPrice)} each
                  {item.unavailable && <span className="badge badge-unavailable ml">Unavailable</span>}
                </div>
              </div>
              <div className="stepper">
                <button
                  className="icon-btn"
                  aria-label={`Decrease ${item.name}`}
                  onClick={() => act((d) => updateCartQuantity(d, customer.customerId, item.itemId, item.quantity - 1))}
                >
                  <Minus size={14} />
                </button>
                <span>{item.quantity}</span>
                <button
                  className="icon-btn"
                  aria-label={`Increase ${item.name}`}
                  onClick={() => act((d) => updateCartQuantity(d, customer.customerId, item.itemId, item.quantity + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>
              <strong className="line-total">{money(item.subtotal)}</strong>
              <button
                className="icon-btn danger"
                aria-label={`Remove ${item.name}`}
                onClick={() => act((d) => removeCartItem(d, customer.customerId, item.itemId), `Removed ${item.name}.`)}
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
        <div className="total-row">
          <span>Total</span>
          <strong>{money(cart.total)}</strong>
        </div>
      </section>

      <CheckoutForm
        key={`${customer.name}|${customer.phone}|${customer.address}`}
        customer={customer}
        blocked={blocked}
        total={cart.total}
        restaurantName={cart.restaurantName}
        onPlaced={onPlaced}
      />
    </div>
  );
}

function CheckoutForm({ customer, blocked, total, restaurantName, onPlaced }) {
  const { act } = useApp();
  const [form, setForm] = useState({
    name: customer.name,
    phone: customer.phone,
    address: customer.address,
    notes: '',
    paymentMethod: PAYMENT_METHODS[0],
    saveToProfile: false,
  });
  const [errors, setErrors] = useState({});
  const [paying, setPaying] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const errs = validateCheckout(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (form.paymentMethod === WALLET_METHOD) {
      setPaying(true); // show the fake QR first; the order is created once payment is confirmed
      return;
    }
    place(form);
  };

  const place = (details) => {
    const res = act((d) => placeOrder(d, customer.customerId, details));
    if (res.ok) onPlaced(res.result);
  };

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>Checkout</h2>
      <Field label="Full name" error={errors.name}>
        <input className="input" value={form.name} onChange={set('name')} autoComplete="name" />
      </Field>
      <Field label="Phone number" error={errors.phone}>
        <input className="input" value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" />
      </Field>
      <Field label="Delivery address" error={errors.address}>
        <textarea className="input" rows={2} value={form.address} onChange={set('address')} />
      </Field>
      <Field label="Delivery notes (optional)" hint="Gate code, landmarks, etc. The rider can see this.">
        <input className="input" value={form.notes} onChange={set('notes')} maxLength={120} />
      </Field>
      <fieldset className={`field${errors.paymentMethod ? ' has-error' : ''}`}>
        <legend className="field-label">Payment method</legend>
        <div className="radio-group">
          {PAYMENT_METHODS.map((m) => (
            <label key={m} className={`radio${form.paymentMethod === m ? ' checked' : ''}`}>
              <input
                type="radio"
                name="payment"
                value={m}
                checked={form.paymentMethod === m}
                onChange={set('paymentMethod')}
              />
              {m}
            </label>
          ))}
        </div>
        {errors.paymentMethod && <span className="field-error">{errors.paymentMethod}</span>}
      </fieldset>
      <label className="check">
        <input
          type="checkbox"
          checked={form.saveToProfile}
          onChange={(e) => setForm((f) => ({ ...f, saveToProfile: e.target.checked }))}
        />
        Save these details to my profile
      </label>
      <button className="btn btn-primary btn-lg" type="submit" disabled={blocked}>
        {form.paymentMethod === WALLET_METHOD ? 'Pay & place order' : 'Place order'}
      </button>
      {blocked && <p className="field-error">Fix the unavailable items in your cart to place the order.</p>}
      {paying && (
        <PaymentModal
          amount={total}
          restaurantName={restaurantName}
          reference={`PAY-${customer.customerId}-${Math.round(total * 100)}`}
          onCancel={() => setPaying(false)}
          onPaid={() => {
            setPaying(false);
            place({ ...form, walletPaid: true });
          }}
        />
      )}
    </form>
  );
}

/* -------------------------------------------------------------- Orders */

const ORDER_STEPS = [
  { key: 'PENDING', label: 'Received' },
  { key: 'PREPARING', label: 'Preparing' },
  { key: 'READY_FOR_PICKUP', label: 'Ready' },
  { key: 'PICKED_UP', label: 'Picked up' },
  { key: 'OUT_FOR_DELIVERY', label: 'On the way' },
  { key: 'DELIVERED', label: 'Delivered' },
];

function OrdersTab({ orders, goMenu }) {
  const { state } = useApp();
  if (orders.length === 0) {
    return (
      <EmptyState icon={Receipt} title="No orders yet">
        Your placed orders and their live status will appear here.
        <br />
        <button className="btn btn-primary mt" onClick={goMenu}>
          Order something
        </button>
      </EmptyState>
    );
  }
  return (
    <div className="stack">
      {orders.map((o) => {
        const delivery = getDeliveryForOrder(state, o.orderId);
        const rider = delivery ? getRider(state, delivery.riderId) : null;
        const current =
          delivery && delivery.deliveryStatus !== DeliveryStatus.ASSIGNED ? delivery.deliveryStatus : o.status;
        return (
          <article key={o.orderId} className="card">
            <div className="card-head">
              <div>
                <h3>
                  {o.orderId} · {o.restaurantName}
                </h3>
                <span className="muted">{formatDate(o.orderDate)}</span>
              </div>
              <StatusBadge status={delivery && delivery.deliveryStatus !== DeliveryStatus.ASSIGNED ? delivery.deliveryStatus : o.status} />
            </div>
            <Steps steps={ORDER_STEPS} current={current} />
            <ul className="plain-list">
              {o.items.map((i) => (
                <li key={i.itemId}>
                  {i.quantity} × {i.name} <span className="muted">{money(i.subtotal)}</span>
                </li>
              ))}
            </ul>
            <div className="meta-row">
              <span>
                <MapPin size={14} /> {o.deliveryAddress}
              </span>
              <span>
                <Phone size={14} /> {o.deliveryPhone}
              </span>
              <strong>
                {paymentLabel(o)} · {money(o.totalPrice)}
              </strong>
            </div>
            {rider && (
              <p className="rider-line">
                <Bike size={14} /> Rider: <strong>{rider.name}</strong> ({rider.phone})
                {delivery.deliveryStatus === DeliveryStatus.ASSIGNED ? ' · heading to the restaurant' : ''}
              </p>
            )}
            {!rider && o.status === OrderStatus.READY_FOR_PICKUP && (
              <p className="rider-line waiting">Waiting for a rider to accept your order…</p>
            )}
          </article>
        );
      })}
    </div>
  );
}
