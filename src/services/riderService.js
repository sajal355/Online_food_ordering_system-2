import { Rider } from '../models/Rider.js';
import { Delivery } from '../models/Delivery.js';
import { Order } from '../models/Order.js';
import { DeliveryStatus, STATUS_LABELS } from '../models/enums.js';
import { findOrThrow, writeBack } from './helpers.js';
import { pushNotification } from './notifications.js';

const loadRider = (draft, id) => new Rider(findOrThrow(draft.riders, 'riderId', id, 'Rider'));

/** A rider accepts a ready order from the shared pickup board. */
export function acceptDelivery(draft, riderId, orderId) {
  const rider = loadRider(draft, riderId);
  const order = new Order(findOrThrow(draft.orders, 'orderId', orderId, 'Order'));
  const deliveryId = `DEL-${draft.counters.delivery + 1}`;
  const delivery = rider.acceptDelivery(order.toJSON(), draft.deliveries, deliveryId, new Date().toISOString());
  draft.counters.delivery += 1;
  draft.deliveries.push(delivery.toJSON());
  pushNotification(draft, {
    audience: 'restaurant',
    targetId: order.restaurantId,
    message: `${rider.name} accepted ${orderId} and is on the way to pick it up.`,
  });
  pushNotification(draft, {
    audience: 'customer',
    targetId: order.customerId,
    message: `${rider.name} accepted your order ${orderId} and is heading to ${order.restaurantName}.`,
  });
  return delivery.toJSON();
}

export function updateDeliveryStatus(draft, riderId, deliveryId, next) {
  const rider = loadRider(draft, riderId);
  const raw = findOrThrow(draft.deliveries, 'deliveryId', deliveryId, 'Delivery');
  rider.updateDeliveryStatus(raw, next, draft.deliveries);
  const delivery = new Delivery(raw);
  delivery.advanceTo(next);
  writeBack(draft.deliveries, 'deliveryId', delivery);
  const order = findOrThrow(draft.orders, 'orderId', delivery.orderId, 'Order');
  const text =
    next === DeliveryStatus.DELIVERED
      ? `${order.orderId} was delivered by ${rider.name}.`
      : `${order.orderId} is now "${STATUS_LABELS[next]}" (${rider.name}).`;
  pushNotification(draft, { audience: 'restaurant', targetId: order.restaurantId, message: text });
  pushNotification(draft, { audience: 'customer', targetId: order.customerId, message: text });
  return delivery.toJSON();
}

export function viewCustomerContact(state, riderId, deliveryId) {
  const rider = loadRider(state, riderId);
  const delivery = findOrThrow(state.deliveries, 'deliveryId', deliveryId, 'Delivery');
  const order = findOrThrow(state.orders, 'orderId', delivery.orderId, 'Order');
  return rider.viewCustomerContact(order);
}

export function updateRiderProfile(draft, riderId, data) {
  const rider = loadRider(draft, riderId);
  rider.updateProfile(data);
  writeBack(draft.riders, 'riderId', rider);
}
