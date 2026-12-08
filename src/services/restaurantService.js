import { Restaurant } from '../models/Restaurant.js';
import { Order } from '../models/Order.js';
import { OrderStatus } from '../models/enums.js';
import { findOrThrow, writeBack } from './helpers.js';
import { pushNotification } from './notifications.js';

const loadRestaurant = (draft, id) =>
  new Restaurant(findOrThrow(draft.restaurants, 'restaurantId', id, 'Restaurant'));
const loadOrder = (draft, id) => new Order(findOrThrow(draft.orders, 'orderId', id, 'Order'));

export function addMenuItem(draft, restaurantId, data) {
  const restaurant = loadRestaurant(draft, restaurantId);
  const itemId = `${restaurantId}-${draft.counters.item + 1}`;
  const item = restaurant.addMenuItem(data, itemId);
  draft.counters.item += 1;
  writeBack(draft.restaurants, 'restaurantId', restaurant);
  return item;
}

export function updateMenuItem(draft, restaurantId, itemId, patch) {
  const restaurant = loadRestaurant(draft, restaurantId);
  const item = restaurant.updateMenuItem(itemId, patch);
  writeBack(draft.restaurants, 'restaurantId', restaurant);
  return item;
}

export function removeMenuItem(draft, restaurantId, itemId) {
  const restaurant = loadRestaurant(draft, restaurantId);
  restaurant.removeMenuItem(itemId);
  writeBack(draft.restaurants, 'restaurantId', restaurant);
}

export function acceptOrder(draft, restaurantId, orderId) {
  const restaurant = loadRestaurant(draft, restaurantId);
  const order = loadOrder(draft, orderId);
  restaurant.acceptOrder(order);
  writeBack(draft.orders, 'orderId', order);
  pushNotification(draft, {
    audience: 'customer',
    targetId: order.customerId,
    message: `${restaurant.name} accepted ${order.orderId} and is preparing it.`,
  });
}

export function updateOrderStatus(draft, restaurantId, orderId, status) {
  const restaurant = loadRestaurant(draft, restaurantId);
  const order = loadOrder(draft, orderId);
  restaurant.updateOrderStatus(order, status);
  writeBack(draft.orders, 'orderId', order);
  if (status === OrderStatus.READY_FOR_PICKUP) {
    // Broadcast to every rider profile; the first one to accept gets the delivery.
    pushNotification(draft, {
      audience: 'rider',
      targetId: null,
      message: `${restaurant.name}: order ${order.orderId} is ready for pickup. Accept it if you can deliver.`,
    });
    pushNotification(draft, {
      audience: 'customer',
      targetId: order.customerId,
      message: `${order.orderId} is ready. Waiting for a rider to pick it up.`,
    });
  }
}

export function updateRestaurantProfile(draft, restaurantId, data) {
  const restaurant = loadRestaurant(draft, restaurantId);
  restaurant.updateProfile(data);
  writeBack(draft.restaurants, 'restaurantId', restaurant);
}

export { OrderStatus };
