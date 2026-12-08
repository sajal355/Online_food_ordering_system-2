// Services mutate the *draft* state they are given. The context passes a deep
// clone and only commits it when no error is thrown, so a failed action never
// leaves half-applied changes behind.
import { Customer } from '../models/Customer.js';
import { Restaurant } from '../models/Restaurant.js';
import { Order } from '../models/Order.js';
import { findOrThrow, writeBack } from './helpers.js';
import { pushNotification } from './notifications.js';

const loadCustomer = (draft, id) => new Customer(findOrThrow(draft.customers, 'customerId', id, 'Customer'));

export function selectRestaurant(draft, customerId, restaurantId) {
  findOrThrow(draft.restaurants, 'restaurantId', restaurantId, 'Restaurant');
  const customer = loadCustomer(draft, customerId);
  customer.selectedRestaurantId = restaurantId;
  writeBack(draft.customers, 'customerId', customer);
}

export function addToCart(draft, customerId, restaurantId, itemId, quantity) {
  const customer = loadCustomer(draft, customerId);
  const restaurant = new Restaurant(findOrThrow(draft.restaurants, 'restaurantId', restaurantId, 'Restaurant'));
  customer.addToCart(restaurant, itemId, quantity);
  writeBack(draft.customers, 'customerId', customer);
}

export function updateCartQuantity(draft, customerId, itemId, quantity) {
  const customer = loadCustomer(draft, customerId);
  customer.cart.updateQuantity(itemId, quantity);
  writeBack(draft.customers, 'customerId', customer);
}

export function removeCartItem(draft, customerId, itemId) {
  const customer = loadCustomer(draft, customerId);
  customer.cart.removeItem(itemId);
  writeBack(draft.customers, 'customerId', customer);
}

export function clearCart(draft, customerId) {
  const customer = loadCustomer(draft, customerId);
  customer.cart.clear();
  writeBack(draft.customers, 'customerId', customer);
}

export function reviewCart(state, customerId) {
  const customer = new Customer(findOrThrow(state.customers, 'customerId', customerId, 'Customer'));
  const rid = customer.cart.restaurantId;
  const restaurant = rid ? state.restaurants.find((r) => r.restaurantId === rid) : null;
  const view = customer.reviewCart(restaurant ? new Restaurant(restaurant) : null);
  return { ...view, restaurantName: restaurant ? restaurant.name : null };
}

export function placeOrder(draft, customerId, details) {
  const customer = loadCustomer(draft, customerId);
  const rid = customer.cart.restaurantId;
  const raw = rid ? draft.restaurants.find((r) => r.restaurantId === rid) : null;
  const restaurant = raw ? new Restaurant(raw) : null;
  const orderId = `ORD-${draft.counters.order + 1}`;
  const order = customer.placeOrder(restaurant, details, orderId, new Date().toISOString());
  draft.counters.order += 1;
  draft.orders.push(order.toJSON());
  pushNotification(draft, {
    audience: 'restaurant',
    targetId: order.restaurantId,
    message: `New order ${order.orderId} from ${order.deliveryName} (${order.items.length} item${order.items.length === 1 ? '' : 's'}, $${order.totalPrice.toFixed(2)}).`,
  });
  if (details.saveToProfile) {
    customer.updateProfile({ name: details.name, phone: details.phone, address: details.address });
  }
  writeBack(draft.customers, 'customerId', customer);
  return new Order(order.toJSON()).toJSON();
}

export function updateCustomerProfile(draft, customerId, data) {
  const customer = loadCustomer(draft, customerId);
  customer.updateProfile(data);
  writeBack(draft.customers, 'customerId', customer);
}
