import { Delivery } from './Delivery.js';
import { ACTIVE_DELIVERY_STATUSES, DeliveryStatus, DomainError, OrderStatus } from './enums.js';
import { firstError, validateProfile } from '../utils/validation.js';

export class Rider {
  constructor(data) {
    this.riderId = data.riderId;
    this.name = data.name;
    this.phone = data.phone;
  }

  /** The delivery this rider is currently carrying (PICKED_UP / OUT_FOR_DELIVERY), if any. */
  activeDelivery(deliveries, ignoreDeliveryId = null) {
    return (
      deliveries.find(
        (d) =>
          d.riderId === this.riderId &&
          d.deliveryId !== ignoreDeliveryId &&
          ACTIVE_DELIVERY_STATUSES.includes(d.deliveryStatus),
      ) || null
    );
  }

  /** A rider handles one delivery at a time: anything accepted but not yet DELIVERED. */
  openDelivery(deliveries) {
    return (
      deliveries.find((d) => d.riderId === this.riderId && d.deliveryStatus !== DeliveryStatus.DELIVERED) || null
    );
  }

  /** Rider claims an order that is READY_FOR_PICKUP. Enforces one open delivery per rider. */
  acceptDelivery(order, deliveries, deliveryId, assignedAt) {
    if (order.status !== OrderStatus.READY_FOR_PICKUP) {
      throw new DomainError('This order is not ready for pickup.');
    }
    if (deliveries.some((d) => d.orderId === order.orderId)) {
      throw new DomainError(`Order ${order.orderId} was already accepted by another rider.`);
    }
    const open = this.openDelivery(deliveries);
    if (open) {
      throw new DomainError(
        `You already have an open delivery (${open.orderId}). Mark it Delivered before accepting another.`,
      );
    }
    return new Delivery({
      deliveryId,
      orderId: order.orderId,
      riderId: this.riderId,
      deliveryStatus: DeliveryStatus.ASSIGNED,
      deliveryNotes: order.deliveryNotes,
      assignedAt,
    });
  }

  /** User story 8. */
  viewAssignedDeliveries(deliveries) {
    return deliveries.filter((d) => d.riderId === this.riderId);
  }

  /** User story 9. Enforces "one active delivery per rider". */
  updateDeliveryStatus(delivery, next, deliveries) {
    if (delivery.riderId !== this.riderId) {
      throw new DomainError('This delivery is assigned to a different rider.');
    }
    if (next === DeliveryStatus.PICKED_UP) {
      const other = this.activeDelivery(deliveries, delivery.deliveryId);
      if (other) {
        throw new DomainError(
          `${this.name} is already delivering order ${other.orderId}. Finish it (Delivered) before picking up another.`,
        );
      }
    }
    new Delivery(delivery).advanceTo(next); // validates the transition
    return next;
  }

  /** User story 10. */
  viewCustomerContact(order) {
    return {
      name: order.deliveryName,
      phone: order.deliveryPhone,
      address: order.deliveryAddress,
      notes: order.deliveryNotes,
    };
  }

  updateProfile({ name, phone }) {
    const errors = validateProfile({ name, phone }, { needsPhone: true });
    if (Object.keys(errors).length) throw new DomainError(firstError(errors));
    this.name = name.trim();
    this.phone = phone.trim();
  }

  toJSON() {
    return { riderId: this.riderId, name: this.name, phone: this.phone };
  }
}
