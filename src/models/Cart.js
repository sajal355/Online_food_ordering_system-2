import { DomainError, MAX_QTY } from './enums.js';
import { round2 } from '../utils/format.js';

export class CartItem {
  constructor({ itemId, name, unitPrice, quantity }) {
    this.itemId = itemId;
    this.name = name;
    this.unitPrice = Number(unitPrice);
    this.quantity = Number(quantity);
    this.unavailable = false; // transient flag set by Cart.syncWithMenu
  }

  get subtotal() {
    return round2(this.unitPrice * this.quantity);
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

const assertQty = (quantity) => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new DomainError('Quantity must be a whole number of at least 1.');
  }
};

export class Cart {
  constructor({ restaurantId = null, items = [] } = {}) {
    this.restaurantId = restaurantId;
    this.items = items.map((i) => new CartItem(i));
  }

  get isEmpty() {
    return this.items.length === 0;
  }

  get totalQuantity() {
    return this.items.reduce((sum, i) => sum + i.quantity, 0);
  }

  addItem(restaurantId, menuItem, quantity = 1) {
    assertQty(quantity);
    if (!menuItem) throw new DomainError('That menu item no longer exists.');
    if (menuItem.isAvailable === false) {
      throw new DomainError(`"${menuItem.name}" is currently unavailable and cannot be added.`);
    }
    if (!this.isEmpty && this.restaurantId !== restaurantId) {
      throw new DomainError(
        'Your cart already has items from another restaurant. Clear the cart to order from this one.',
      );
    }
    const existing = this.items.find((i) => i.itemId === menuItem.itemId);
    const nextQty = (existing ? existing.quantity : 0) + quantity;
    if (nextQty > MAX_QTY) {
      throw new DomainError(`You can order at most ${MAX_QTY} of the same item.`);
    }
    if (existing) {
      existing.quantity = nextQty;
      existing.unitPrice = Number(menuItem.price);
    } else {
      this.items.push(
        new CartItem({
          itemId: menuItem.itemId,
          name: menuItem.name,
          unitPrice: menuItem.price,
          quantity,
        }),
      );
    }
    this.restaurantId = restaurantId;
  }

  updateQuantity(itemId, quantity) {
    const item = this.items.find((i) => i.itemId === itemId);
    if (!item) throw new DomainError('That item is not in your cart.');
    if (!Number.isInteger(quantity)) throw new DomainError('Quantity must be a whole number.');
    if (quantity <= 0) return this.removeItem(itemId);
    if (quantity > MAX_QTY) throw new DomainError(`You can order at most ${MAX_QTY} of the same item.`);
    item.quantity = quantity;
  }

  removeItem(itemId) {
    this.items = this.items.filter((i) => i.itemId !== itemId);
    if (this.items.length === 0) this.restaurantId = null;
  }

  calculateTotal() {
    return round2(this.items.reduce((sum, i) => sum + i.subtotal, 0));
  }

  clear() {
    this.items = [];
    this.restaurantId = null;
  }

  /**
   * Refresh names/prices from the live menu and flag lines that were removed
   * or made unavailable. Returns a list of human-readable problems.
   */
  syncWithMenu(menu) {
    const issues = [];
    for (const item of this.items) {
      const live = menu.find((m) => m.itemId === item.itemId);
      if (!live) {
        item.unavailable = true;
        issues.push(`"${item.name}" was removed from the menu.`);
      } else if (!live.isAvailable) {
        item.unavailable = true;
        issues.push(`"${live.name}" is currently unavailable.`);
      } else {
        item.unavailable = false;
        item.name = live.name;
        item.unitPrice = Number(live.price);
      }
    }
    return issues;
  }

  toJSON() {
    return { restaurantId: this.restaurantId, items: this.items.map((i) => i.toJSON()) };
  }
}
