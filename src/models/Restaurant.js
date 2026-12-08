import { DomainError, OrderStatus } from './enums.js';
import { firstError, validateMenuItem, validateName } from '../utils/validation.js';
import { round2 } from '../utils/format.js';

export class Restaurant {
  constructor(data) {
    this.restaurantId = data.restaurantId;
    this.name = data.name;
    this.cuisine = data.cuisine || '';
    this.emoji = data.emoji || '🍽️';
    this.tagline = data.tagline || '';
    this.menu = (data.menu || []).map((m) => ({ ...m }));
  }

  getAvailableItems() {
    return this.menu.filter((m) => m.isAvailable);
  }

  _assertValidItem(item, ignoreItemId = null) {
    const errors = validateMenuItem(item);
    if (Object.keys(errors).length) throw new DomainError(firstError(errors));
    const dup = this.menu.some(
      (m) => m.itemId !== ignoreItemId && m.name.toLowerCase() === item.name.trim().toLowerCase(),
    );
    if (dup) throw new DomainError(`"${item.name.trim()}" is already on your menu.`);
  }

  /** User story 5. */
  addMenuItem({ name, description = '', price, isAvailable = true }, itemId) {
    this._assertValidItem({ name, description, price });
    const item = {
      itemId,
      name: name.trim(),
      description: String(description).trim(),
      price: round2(price),
      isAvailable: Boolean(isAvailable),
    };
    this.menu.push(item);
    return item;
  }

  updateMenuItem(itemId, patch) {
    const item = this.menu.find((m) => m.itemId === itemId);
    if (!item) throw new DomainError('That menu item no longer exists.');
    const merged = { ...item, ...patch };
    this._assertValidItem(merged, itemId);
    item.name = merged.name.trim();
    item.description = String(merged.description ?? '').trim();
    item.price = round2(merged.price);
    item.isAvailable = Boolean(merged.isAvailable);
    return item;
  }

  removeMenuItem(itemId) {
    if (!this.menu.some((m) => m.itemId === itemId)) throw new DomainError('That menu item no longer exists.');
    this.menu = this.menu.filter((m) => m.itemId !== itemId);
  }

  /** User story 6: only this restaurant's orders, newest first. */
  viewIncomingOrders(orders) {
    return orders
      .filter((o) => o.restaurantId === this.restaurantId)
      .sort((a, b) => b.orderDate.localeCompare(a.orderDate));
  }

  _assertOwns(order) {
    if (order.restaurantId !== this.restaurantId) {
      throw new DomainError('That order belongs to a different restaurant.');
    }
  }

  acceptOrder(order) {
    this._assertOwns(order);
    if (order.status !== OrderStatus.PENDING) {
      throw new DomainError(`Order ${order.orderId} has already been accepted.`);
    }
    order.advanceTo(OrderStatus.PREPARING);
  }

  /** User story 7. */
  updateOrderStatus(order, next) {
    this._assertOwns(order);
    order.advanceTo(next);
  }

  updateProfile({ name }) {
    const err = validateName(name, 'Restaurant name');
    if (err) throw new DomainError(err);
    this.name = name.trim();
  }

  toJSON() {
    return {
      restaurantId: this.restaurantId,
      name: this.name,
      cuisine: this.cuisine,
      emoji: this.emoji,
      tagline: this.tagline,
      menu: this.menu.map((m) => ({ ...m })),
    };
  }
}
