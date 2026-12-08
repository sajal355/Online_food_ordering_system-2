export const STATE_VERSION = 2;

export function createSeedState() {
  return {
    version: STATE_VERSION,
    counters: { order: 1000, delivery: 500, item: 100, notification: 0 },
    session: { customerId: 'C1', restaurantId: 'R1', riderId: 'RD1' },
    customers: [
      {
        customerId: 'C1',
        name: 'Anita Sharma',
        phone: '+977 9801234567',
        address: 'House 12, Lakeside Road, Pokhara',
        selectedRestaurantId: 'R1',
        cart: { restaurantId: null, items: [] },
      },
      {
        customerId: 'C2',
        name: 'Bikash Thapa',
        phone: '+977 9812345678',
        address: 'Flat 4B, Sunrise Apartments, Kathmandu',
        selectedRestaurantId: 'R2',
        cart: { restaurantId: null, items: [] },
      },
      {
        customerId: 'C3',
        name: 'Carla Gomez',
        phone: '+977 9823456789',
        address: '221 Baker Street, Lalitpur',
        selectedRestaurantId: 'R3',
        cart: { restaurantId: null, items: [] },
      },
    ],
    restaurants: [
      {
        restaurantId: 'R1',
        name: 'Spice Garden',
        cuisine: 'Nepali & Indian',
        emoji: '🍛',
        tagline: 'Slow-cooked curries and fresh momos',
        menu: [
          { itemId: 'R1-1', name: 'Chicken Momo', description: 'Steamed dumplings with spicy tomato achar', price: 6.5, isAvailable: true },
          { itemId: 'R1-2', name: 'Veg Thali Set', description: 'Rice, dal, seasonal vegetables, pickle and papad', price: 8.99, isAvailable: true },
          { itemId: 'R1-3', name: 'Butter Chicken', description: 'Creamy tomato gravy with tender chicken', price: 10.5, isAvailable: true },
          { itemId: 'R1-4', name: 'Garlic Naan', description: 'Tandoor-baked bread brushed with garlic butter', price: 2.5, isAvailable: true },
          { itemId: 'R1-5', name: 'Mango Lassi', description: 'Chilled yoghurt drink with ripe mango', price: 3.25, isAvailable: true },
          { itemId: 'R1-6', name: 'Gulab Jamun', description: 'Milk dumplings in rose syrup (sold out today)', price: 3.0, isAvailable: false },
        ],
      },
      {
        restaurantId: 'R2',
        name: 'Bella Pizza',
        cuisine: 'Italian',
        emoji: '🍕',
        tagline: 'Wood-fired pizza and pasta',
        menu: [
          { itemId: 'R2-1', name: 'Margherita Pizza', description: 'Tomato, mozzarella and fresh basil', price: 9.5, isAvailable: true },
          { itemId: 'R2-2', name: 'Pepperoni Pizza', description: 'Spicy pepperoni with double cheese', price: 11.75, isAvailable: true },
          { itemId: 'R2-3', name: 'Creamy Alfredo Pasta', description: 'Fettuccine in parmesan cream sauce', price: 10.0, isAvailable: true },
          { itemId: 'R2-4', name: 'Garden Salad', description: 'Crisp greens, olives and vinaigrette', price: 5.5, isAvailable: true },
          { itemId: 'R2-5', name: 'Tiramisu', description: 'Coffee-soaked layers with mascarpone', price: 4.75, isAvailable: true },
        ],
      },
      {
        restaurantId: 'R3',
        name: 'Dragon Wok',
        cuisine: 'Chinese',
        emoji: '🥡',
        tagline: 'Fast, fiery wok classics',
        menu: [
          { itemId: 'R3-1', name: 'Veg Chowmein', description: 'Stir-fried noodles with crunchy vegetables', price: 7.25, isAvailable: true },
          { itemId: 'R3-2', name: 'Chilli Chicken', description: 'Crispy chicken tossed in chilli-garlic sauce', price: 9.75, isAvailable: true },
          { itemId: 'R3-3', name: 'Hot & Sour Soup', description: 'Peppery broth with tofu and mushrooms', price: 4.5, isAvailable: true },
          { itemId: 'R3-4', name: 'Spring Rolls', description: 'Golden rolls with sweet chilli dip', price: 5.0, isAvailable: false },
        ],
      },
    ],
    riders: [
      { riderId: 'RD1', name: 'Ravi Kumar', phone: '+977 9841000001' },
      { riderId: 'RD2', name: 'Sunita Rai', phone: '+977 9841000002' },
      { riderId: 'RD3', name: 'Tom Lee', phone: '+977 9841000003' },
    ],
    orders: [],
    deliveries: [],
    notifications: [],
  };
}
