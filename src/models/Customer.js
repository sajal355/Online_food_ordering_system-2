import { Cart } from './Cart.js';
import { Order } from './Order.js';
import { DomainError, OrderStatus, PAYMENT_METHODS, WALLET_METHOD } from './enums.js';
import { firstError, validateCheckout, validateProfile } from '../utils/validation.js';

export class Customer {
  constructor(data) {
    this.customerId = data.customerId;
    this.name = data.name;
    this.phone = data.phone;
    this.address = data.address;
    this.selectedRestaurantId = data.selectedRestaurantId || null;
    this.cart = new Cart(data.cart);
  }

  /** Available items of the restaurant (user story 1). */
  viewMenu(restaurant) {
    return restaurant.menu.filter((m) => m.isAvailable);
  }

  /** User story 2. */
  addToCart(restaurant, itemId, quantity = 1) {
    const menuItem = restaurant.menu.find((m) => m.itemId === itemId);
    this.cart.addItem(restaurant.restaurantId, menuItem, quantity);
  }

  /** Non-mutating cart view with live prices/availability (user story 3). */
  reviewCart(restaurant) {
    const copy = new Cart(this.cart.toJSON());
    const issues = restaurant ? copy.syncWithMenu(restaurant.menu) : [];
    return {
      restaurantId: copy.restaurantId,
      items: copy.items.map((i) => ({ ...i.toJSON(), unavailable: i.unavailable })),
      total: copy.calculateTotal(),
      totalQuantity: copy.totalQuantity,
      issues,
    };
  }

  /** User story 4. Returns the new Order and clears the cart. */
  placeOrder(restaurant, details, orderId, orderDate) {
    if (this.cart.isEmpty) throw new DomainError('Your cart is empty. Add something before checking out.');
    if (!restaurant || this.cart.restaurantId !== restaurant.restaurantId) {
      throw new DomainError('Your cart does not belong to this restaurant.');
    }
    const errors = validateCheckout(details);
    if (Object.keys(errors).length) throw new DomainError(firstError(errors));
    if (!PAYMENT_METHODS.includes(details.paymentMethod)) throw new DomainError('Choose a payment method.');

    if (details.paymentMethod === WALLET_METHOD && !details.walletPaid) {
      throw new DomainError('Complete the wallet payment before placing the order.');
    }

    const issues = this.cart.syncWithMenu(restaurant.menu);
    if (issues.length) {
      throw new DomainError(`Please fix your cart first. ${issues.join(' ')}`);
    }

    const order = new Order({
      orderId,
      orderDate,
      restaurantId: restaurant.restaurantId,
      restaurantName: restaurant.name,
      customerId: this.customerId,
      deliveryName: details.name.trim(),
      deliveryPhone: details.phone.trim(),
      deliveryAddress: details.address.trim(),
      deliveryNotes: (details.notes || '').trim(),
      paymentMethod: details.paymentMethod,
      paymentStatus: details.paymentMethod === WALLET_METHOD ? 'PAID' : 'PAY_ON_DELIVERY',
      status: OrderStatus.PENDING,
      items: this.cart.items.map((i) => ({
        itemId: i.itemId,
        name: i.name,
        unitPrice: i.unitPrice,
        quantity: i.quantity,
      })),
    });
    this.cart.clear();
    return order;
  }

  updateProfile({ name, phone, address }) {
    const errors = validateProfile({ name, phone, address }, { needsPhone: true, needsAddress: true });
    if (Object.keys(errors).length) throw new DomainError(firstError(errors));
    this.name = name.trim();
    this.phone = phone.trim();
    this.address = address.trim();
  }

  toJSON() {
    return {
      customerId: this.customerId,
      name: this.name,
      phone: this.phone,
      address: this.address,
      selectedRestaurantId: this.selectedRestaurantId,
      cart: this.cart.toJSON(),
    };
  }
}
