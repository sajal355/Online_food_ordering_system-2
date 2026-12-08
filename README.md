# Online Food Ordering System (FoodDash)

A React (Vite) demo that implements the 10 user stories from the UML class, use case, sequence and activity diagrams: **Customer**, **Restaurant** and **Rider** views with live profile switching.

Live site: https://sajal355.github.io/Online_food_ordering_system/

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build locally
```

Requires Node 18+.

## Publish to GitHub Pages

The project uses `base: './'` and a `HashRouter`, so it works under `/Online_food_ordering_system/` with no extra config.

**Option A: GitHub Actions (included)**
1. Push this project to `https://github.com/sajal355/Online_food_ordering_system` (branch `main`).
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml` and publishes the site.

**Option B: manual**
1. `npm run build`
2. Publish the contents of `dist/` (e.g. push them to a `gh-pages` branch and set Pages to that branch).

## Demo script (2 minutes)

1. **Customer** tab, *Anita*: pick **Spice Garden**, add items. Try the "Unavailable" Gulab Jamun (blocked with a message).
2. Open **Cart**, change quantities, remove an item, then check out (try empty fields to see validation) and place the order.
3. Switch to **Restaurant → Bella Pizza**: no orders and a different menu. Switch to **Spice Garden**: Anita's order is there.
4. Accept → **Mark ready for pickup**. Every rider is notified (bell icon) and sees the order under **Available pickups**.
5. **Rider** tab → any rider taps **Accept delivery** (first one wins; the restaurant and customer are notified). Then view the address and **customer contact**, and go Picked up → Out for delivery → Delivered.
6. Switch to another order and try to accept it with a rider who still has an open delivery: it is blocked until that one is **Delivered**.
7. At checkout choose **Digital Wallet**: a demo QR code pops up; confirm the payment and the order is placed as *Paid online*.
8. Use the **search bar** on the customer Menu tab, in *Restaurants* or *Food* mode.
9. **Reset** (top right) restores the sample data.

## Project structure

```
src/
  models/     Customer, Cart/CartItem, Restaurant, Order/OrderItem, Rider, Delivery, enums (UML classes)
  services/   customerService, restaurantService, riderService, selectors, seed, storage (localStorage)
  context/    AppContext (state, toasts, safe "act" wrapper, reset)
  components/ Header (role + profile switcher), Modal, Toasts, StatusBadge, Steps, ...
  pages/      CustomerPage, RestaurantPage, RiderPage
```

## How the UML maps to the code

| UML | Code |
| --- | --- |
| `Customer.viewMenu / addToCart / placeOrder` | `models/Customer.js` |
| `Cart` / `CartItem` (`addItem`, `updateQuantity`, `removeItem`, `calculateTotal`, `clear`) | `models/Cart.js` |
| `Restaurant` menu CRUD, `viewIncomingOrders`, `acceptOrder`, `updateOrderStatus` | `models/Restaurant.js` |
| `Order`, `OrderItem`, `getDetails()` | `models/Order.js` |
| `Rider.viewAssignedDeliveries / updateDeliveryStatus / viewCustomerContact`, `Delivery` | `models/Rider.js`, `models/Delivery.js` |
| `OrderStatus`, `DeliveryStatus` | `models/enums.js` |

## Rules enforced

- Unavailable items cannot be added; a cart holds items from **one restaurant** only.
- Empty carts cannot be checked out; name, phone, address and payment method are validated.
- Orders are linked to the chosen restaurant and store **immutable price snapshots**. Later menu price changes do not alter past orders.
- If an item in the cart is removed or made unavailable before checkout, checkout is blocked until it is removed.
- Order status moves forward one step: `PENDING → PREPARING → READY_FOR_PICKUP`. A restaurant only sees and changes its own orders.
- Riders are not assigned by the restaurant. A ready order is broadcast to all riders and the first to accept gets it.
- **One delivery at a time per rider.** A rider with an accepted delivery that is not yet `DELIVERED` cannot accept another; nobody can pick up a second order while one is `PICKED_UP` / `OUT_FOR_DELIVERY`.
- Notifications (bell in the header): restaurant gets new orders and rider updates; customer gets every order/delivery step; riders get ready-for-pickup alerts.
- Digital Wallet orders require the (fake, demo-only) QR payment step before the order exists.
- Customers can search restaurants (name/cuisine) or food (dish names across all restaurants).
- Failed actions never leave half-applied changes (every action runs on a copy of the state and is committed only on success).
- State persists in `localStorage`; **Reset** clears it.

> **Note:** a delivery starts as `ASSIGNED` (rider chosen, food not yet collected). This extra state sits before the three statuses in the class diagram so that "assigned but not yet picked up" can be shown.
