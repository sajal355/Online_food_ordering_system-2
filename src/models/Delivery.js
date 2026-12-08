import { DELIVERY_FLOW, DomainError, STATUS_LABELS } from './enums.js';

export class Delivery {
  constructor(data) {
    this.deliveryId = data.deliveryId;
    this.orderId = data.orderId;
    this.riderId = data.riderId;
    this.deliveryStatus = data.deliveryStatus;
    this.deliveryNotes = data.deliveryNotes || '';
    this.assignedAt = data.assignedAt;
  }

  /** Forward-only, one step at a time: ASSIGNED -> PICKED_UP -> OUT_FOR_DELIVERY -> DELIVERED. */
  advanceTo(next) {
    const from = DELIVERY_FLOW.indexOf(this.deliveryStatus);
    const to = DELIVERY_FLOW.indexOf(next);
    if (to === -1) throw new DomainError(`Unknown delivery status "${next}".`);
    if (to === from) throw new DomainError(`Delivery is already ${STATUS_LABELS[next]}.`);
    if (to !== from + 1) {
      throw new DomainError(
        `Delivery cannot go from ${STATUS_LABELS[this.deliveryStatus]} to ${STATUS_LABELS[next]}.`,
      );
    }
    this.deliveryStatus = next;
  }

  toJSON() {
    return {
      deliveryId: this.deliveryId,
      orderId: this.orderId,
      riderId: this.riderId,
      deliveryStatus: this.deliveryStatus,
      deliveryNotes: this.deliveryNotes,
      assignedAt: this.assignedAt,
    };
  }
}
