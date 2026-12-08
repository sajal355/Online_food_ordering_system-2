export class DomainError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DomainError';
  }
}

export const OrderStatus = Object.freeze({
  PENDING: 'PENDING',
  PREPARING: 'PREPARING',
  READY_FOR_PICKUP: 'READY_FOR_PICKUP',
});
export const ORDER_FLOW = [
  OrderStatus.PENDING,
  OrderStatus.PREPARING,
  OrderStatus.READY_FOR_PICKUP,
];

// ASSIGNED is the initial state of a Delivery (rider chosen, food not yet collected).
export const DeliveryStatus = Object.freeze({
  ASSIGNED: 'ASSIGNED',
  PICKED_UP: 'PICKED_UP',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
});
export const DELIVERY_FLOW = [
  DeliveryStatus.ASSIGNED,
  DeliveryStatus.PICKED_UP,
  DeliveryStatus.OUT_FOR_DELIVERY,
  DeliveryStatus.DELIVERED,
];
export const ACTIVE_DELIVERY_STATUSES = [
  DeliveryStatus.PICKED_UP,
  DeliveryStatus.OUT_FOR_DELIVERY,
];

export const WALLET_METHOD = 'Digital Wallet';
export const PAYMENT_METHODS = ['Cash on Delivery', 'Credit/Debit Card', 'Digital Wallet'];

export const STATUS_LABELS = {
  PENDING: 'Pending',
  PREPARING: 'Preparing',
  READY_FOR_PICKUP: 'Ready for pickup',
  ASSIGNED: 'Rider assigned',
  PICKED_UP: 'Picked up',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
};

export const MAX_QTY = 20;
