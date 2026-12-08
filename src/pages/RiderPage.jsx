import { useState } from 'react';
import { Bike, CheckCircle2, MapPin, Package, Phone, StickyNote, Store } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getActiveDeliveryForRider, getAvailablePickups, getDeliveriesForRider, getOpenDeliveryForRider, getOrder, getRider } from '../services/selectors.js';
import { acceptDelivery, updateDeliveryStatus, viewCustomerContact } from '../services/riderService.js';
import { DELIVERY_FLOW, DeliveryStatus, STATUS_LABELS } from '../models/enums.js';
import { formatDate, money, paymentLabel } from '../utils/format.js';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Steps from '../components/Steps.jsx';

export default function RiderPage() {
  const { state } = useApp();
  const rider = getRider(state, state.session.riderId);
  return <RiderView key={rider.riderId} rider={rider} />;
}

const STEPS = DELIVERY_FLOW.map((k) => ({ key: k, label: STATUS_LABELS[k] }));
const NEXT_LABEL = {
  PICKED_UP: 'Mark picked up',
  OUT_FOR_DELIVERY: 'Mark out for delivery',
  DELIVERED: 'Mark delivered',
};

function RiderView({ rider }) {
  const { state } = useApp();
  const deliveries = getDeliveriesForRider(state, rider.riderId);
  const active = getOpenDeliveryForRider(state, rider.riderId);
  const pickups = getAvailablePickups(state);
  const current = deliveries.filter((d) => d.deliveryStatus !== DeliveryStatus.DELIVERED);
  const done = deliveries.filter((d) => d.deliveryStatus === DeliveryStatus.DELIVERED);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>🛵 {rider.name}</h1>
          <p className="muted icon-line">
            <Phone size={14} /> {rider.phone}
          </p>
        </div>
        <span className={`availability ${active ? 'busy' : 'free'}`}>
          <span className="pulse" />
          {active ? `On delivery · ${active.orderId}` : 'Available'}
        </span>
      </div>

      {active && (
        <div className="alert alert-info">
          <span>
            One delivery at a time: you can accept another pickup only after <strong>{active.orderId}</strong> is
            marked Delivered.
          </span>
        </div>
      )}

      <h2 className="section-title">Available pickups ({pickups.length})</h2>
      {pickups.length === 0 ? (
        <EmptyState icon={Package} title="No orders waiting for a rider">
          When a restaurant marks an order Ready for pickup, it appears here for every rider. First to accept gets it.
        </EmptyState>
      ) : (
        <div className="stack">
          {pickups.map((o) => (
            <PickupCard key={o.orderId} order={o} rider={rider} open={active} />
          ))}
        </div>
      )}

      <h2 className="section-title">My deliveries ({current.length})</h2>
      {current.length === 0 && (
        <EmptyState icon={Bike} title="No deliveries assigned">
          Accept a pickup above and it will appear here.
        </EmptyState>
      )}
      <div className="stack">
        {current.map((d) => (
          <DeliveryCard key={d.deliveryId} delivery={d} rider={rider} activeOther={active && active.deliveryId !== d.deliveryId ? active : null} />
        ))}
      </div>

      {done.length > 0 && (
        <>
          <h2 className="section-title mt">Completed ({done.length})</h2>
          <div className="stack">
            {done.map((d) => {
              const order = getOrder(state, d.orderId);
              return (
                <article key={d.deliveryId} className="card compact">
                  <div className="card-head">
                    <div>
                      <strong>
                        {d.orderId} · {order ? order.deliveryName : ''}
                      </strong>
                      <div className="muted">{order ? order.deliveryAddress : ''}</div>
                    </div>
                    <StatusBadge status={d.deliveryStatus} />
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function PickupCard({ order, rider, open }) {
  const { act } = useApp();
  return (
    <article className="card pickup">
      <div className="card-head">
        <div>
          <h3>
            {order.orderId} · {order.restaurantName}
          </h3>
          <span className="icon-line muted">
            <Store size={14} /> Ready since {formatDate(order.orderDate)}
          </span>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <div className="meta-row">
        <span>
          <MapPin size={14} /> Deliver to {order.deliveryAddress}
        </span>
        <span>
          {order.items.reduce((n, i) => n + i.quantity, 0)} item(s) · {money(order.totalPrice)} · {paymentLabel(order)}
        </span>
      </div>
      <div className="card-actions">
        <button
          className="btn btn-primary"
          disabled={Boolean(open)}
          onClick={() => act((d) => acceptDelivery(d, rider.riderId, order.orderId), `You accepted ${order.orderId}. Head to ${order.restaurantName}!`)}
        >
          <CheckCircle2 size={16} /> Accept delivery
        </button>
        {open && <p className="hint warn">Finish {open.orderId} (mark Delivered) before accepting another.</p>}
      </div>
    </article>
  );
}

function DeliveryCard({ delivery, rider, activeOther }) {
  const { state, act } = useApp();
  const [showContact, setShowContact] = useState(false);
  const order = getOrder(state, delivery.orderId);
  if (!order) return null;

  const idx = DELIVERY_FLOW.indexOf(delivery.deliveryStatus);
  const next = DELIVERY_FLOW[idx + 1];
  const blocked = next === DeliveryStatus.PICKED_UP && Boolean(activeOther);
  const contact = viewCustomerContact(state, rider.riderId, delivery.deliveryId);

  const advance = () =>
    act(
      (d) => updateDeliveryStatus(d, rider.riderId, delivery.deliveryId, next),
      next === DeliveryStatus.DELIVERED ? `${order.orderId} delivered. You're available again!` : `${order.orderId}: ${STATUS_LABELS[next]}.`,
    );

  return (
    <article className="card">
      <div className="card-head">
        <div>
          <h3>
            {order.orderId} <span className="muted">· {formatDate(delivery.assignedAt)}</span>
          </h3>
          <span className="icon-line muted">
            <Store size={14} /> Pick up from {order.restaurantName}
          </span>
        </div>
        <StatusBadge status={delivery.deliveryStatus} />
      </div>

      <Steps steps={STEPS} current={delivery.deliveryStatus} />

      <div className="grid-2">
        <div>
          <h5>Deliver to</h5>
          <p>
            <strong>{contact.name}</strong>
          </p>
          <p className="icon-line">
            <MapPin size={14} /> {contact.address}
          </p>
        </div>
        <div>
          <h5>Order</h5>
          <ul className="plain-list">
            {order.items.map((i) => (
              <li key={i.itemId}>
                {i.quantity} × {i.name}
              </li>
            ))}
          </ul>
          <p className="total-line">
            {money(order.totalPrice)} · {paymentLabel(order)}
          </p>
        </div>
      </div>

      <div className="contact-box">
        {showContact ? (
          <div>
            <p className="icon-line">
              <Phone size={16} />
              <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>
                <strong>{contact.phone}</strong>
              </a>
            </p>
            {delivery.deliveryNotes ? (
              <p className="icon-line">
                <StickyNote size={16} /> {delivery.deliveryNotes}
              </p>
            ) : (
              <p className="muted">No delivery notes.</p>
            )}
          </div>
        ) : (
          <p className="muted">Customer contact hidden until you need it.</p>
        )}
        <button className="btn btn-ghost btn-sm" onClick={() => setShowContact((s) => !s)}>
          <Phone size={14} /> {showContact ? 'Hide contact' : 'View customer contact'}
        </button>
      </div>

      <div className="card-actions">
        {next && (
          <button className="btn btn-primary" onClick={advance} disabled={blocked}>
            {next === DeliveryStatus.DELIVERED ? <CheckCircle2 size={16} /> : <Package size={16} />}
            {NEXT_LABEL[next]}
          </button>
        )}
        {blocked && (
          <p className="hint warn">
            You are already delivering {activeOther.orderId}. Mark it Delivered before picking up this order.
          </p>
        )}
      </div>
    </article>
  );
}
