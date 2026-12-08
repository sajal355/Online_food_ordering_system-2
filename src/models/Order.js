import { DomainError, ORDER_FLOW, STATUS_LABELS } from './enums.js';
import { round2 } from '../utils/format.js';

/** Immutable price snapshot of a menu item at the time of ordering. */
export class OrderItem {
  constructor({ itemId, name, unitPrice, quantity }) {
    this.itemId = itemId;
    this.name = name;
    this.unitPrice = Number(unitPrice);
    this.quantity = Number(quantity);
    this.subtotal = round2(this.unitPrice * this.quantity);
    Object.freeze(this);
  }

  toJSON() {
    return {
      itemId: this.itemId,
      name: this.name,
      unitPrice: this.unitPrice,
      quantity: this.quantity,
      subtotal: this.subtotal,
    };
  }
}

export class Order {
  constructor(data) {
    this.orderId = data.orderId;
    this.orderDate = data.orderDate;
    this.restaurantId = data.restaurantId;
    this.restaurantName = data.restaurantName;
    this.customerId = data.customerId;
    this.deliveryName = data.deliveryName;
    this.deliveryPhone = data.deliveryPhone;
    this.deliveryAddress = data.deliveryAddress;
    this.deliveryNotes = data.deliveryNotes || '';
    this.paymentMethod = data.paymentMethod;
    this.paymentStatus = data.paymentStatus || 'PAY_ON_DELIVERY';
    this.status = data.status;
    this.items = (data.items || []).map((i) => new OrderItem(i));
    this.totalPrice = round2(this.items.reduce((sum, i) => sum + i.subtotal, 0));
  }

  /** Orders only move forward one step at a time: PENDING -> PREPARING -> READY_FOR_PICKUP. */
  advanceTo(next) {
    const from = ORDER_FLOW.indexOf(this.status);
    const to = ORDER_FLOW.indexOf(next);
    if (to === -1) throw new DomainError(`Unknown order status "${next}".`);
    if (to === from) throw new DomainError(`Order ${this.orderId} is already ${STATUS_LABELS[next]}.`);
    if (to !== from + 1) {
      throw new DomainError(
        `Order ${this.orderId} cannot go from ${STATUS_LABELS[this.status]} to ${STATUS_LABELS[next]}.`,
      );
    }
    this.status = next;
  }

  getDetails() {
    return {
      orderId: this.orderId,
      orderDate: this.orderDate,
      restaurant: this.restaurantName,
      customer: this.deliveryName,
      phone: this.deliveryPhone,
      address: this.deliveryAddress,
      notes: this.deliveryNotes,
      payment: this.paymentMethod,
      paymentStatus: this.paymentStatus,
      status: this.status,
      items: this.items.map((i) => `${i.quantity} x ${i.name}`),
      total: this.totalPrice,
    };
  }

  toJSON() {
    return {
      orderId: this.orderId,
      orderDate: this.orderDate,
      restaurantId: this.restaurantId,
      restaurantName: this.restaurantName,
      customerId: this.customerId,
      deliveryName: this.deliveryName,
      deliveryPhone: this.deliveryPhone,
      deliveryAddress: this.deliveryAddress,
      deliveryNotes: this.deliveryNotes,
      paymentMethod: this.paymentMethod,
      paymentStatus: this.paymentStatus,
      totalPrice: this.totalPrice,
      status: this.status,
      items: this.items.map((i) => i.toJSON()),
    };
  }
}
