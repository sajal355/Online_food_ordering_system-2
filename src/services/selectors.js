import { ACTIVE_DELIVERY_STATUSES, DeliveryStatus } from '../models/enums.js';

export const getCustomer = (state, id) =>
  state.customers.find((c) => c.customerId === id) || state.customers[0];
export const getRestaurant = (state, id) =>
  state.restaurants.find((r) => r.restaurantId === id) || state.restaurants[0];
export const getRider = (state, id) => state.riders.find((r) => r.riderId === id) || state.riders[0];

export const getDeliveryForOrder = (state, orderId) =>
  state.deliveries.find((d) => d.orderId === orderId) || null;

export const getActiveDeliveryForRider = (state, riderId) =>
  state.deliveries.find(
    (d) => d.riderId === riderId && ACTIVE_DELIVERY_STATUSES.includes(d.deliveryStatus),
  ) || null;

export const isRiderAvailable = (state, riderId) => !getActiveDeliveryForRider(state, riderId);

export const getOrdersForCustomer = (state, customerId) =>
  state.orders
    .filter((o) => o.customerId === customerId)
    .sort((a, b) => b.orderDate.localeCompare(a.orderDate));

export const getOrdersForRestaurant = (state, restaurantId) =>
  state.orders
    .filter((o) => o.restaurantId === restaurantId)
    .sort((a, b) => b.orderDate.localeCompare(a.orderDate));

export const getDeliveriesForRider = (state, riderId) =>
  state.deliveries
    .filter((d) => d.riderId === riderId)
    .sort((a, b) => {
      const aDone = a.deliveryStatus === DeliveryStatus.DELIVERED ? 1 : 0;
      const bDone = b.deliveryStatus === DeliveryStatus.DELIVERED ? 1 : 0;
      return aDone - bDone || b.assignedAt.localeCompare(a.assignedAt);
    });

export const getOrder = (state, orderId) => state.orders.find((o) => o.orderId === orderId) || null;

export const getOpenDeliveryForRider = (state, riderId) =>
  state.deliveries.find((d) => d.riderId === riderId && d.deliveryStatus !== DeliveryStatus.DELIVERED) || null;

/** Orders waiting for any rider to accept them (visible to every rider profile). */
export const getAvailablePickups = (state) =>
  state.orders
    .filter((o) => o.status === 'READY_FOR_PICKUP' && !state.deliveries.some((d) => d.orderId === o.orderId))
    .sort((a, b) => a.orderDate.localeCompare(b.orderDate));

export const getNotifications = (state, audience, profileId) =>
  state.notifications
    .filter((n) => n.audience === audience && (n.targetId === null || n.targetId === profileId))
    .map((n) => ({ ...n, unread: !n.readBy.includes(profileId) }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
