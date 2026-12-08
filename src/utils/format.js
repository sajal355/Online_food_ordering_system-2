export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export const money = (n) => `$${Number(n || 0).toFixed(2)}`;

export const formatDate = (iso) => {
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso);
  }
};

const EMOJI_RULES = [
  [/pizza|margherita|pepperoni/i, '🍕'],
  [/burger/i, '🍔'],
  [/noodle|ramen|chow|pasta|spaghetti/i, '🍜'],
  [/momo|dumpling|gyoza/i, '🥟'],
  [/biryani|rice|thali|curry|dal/i, '🍛'],
  [/chicken|wings|tikka|kebab/i, '🍗'],
  [/salad|veg/i, '🥗'],
  [/fries/i, '🍟'],
  [/soup/i, '🍲'],
  [/naan|bread|garlic/i, '🥖'],
  [/cake|dessert|brownie|gulab|ice|tiramisu/i, '🍰'],
  [/lassi|juice|coke|cola|drink|tea|coffee|soda|water/i, '🥤'],
  [/spring roll|roll|wrap/i, '🌯'],
  [/fish|prawn|shrimp/i, '🍤'],
];

export const foodEmoji = (name = '') => {
  for (const [re, emoji] of EMOJI_RULES) if (re.test(name)) return emoji;
  return '🍽️';
};

export const paymentLabel = (order) =>
  order.paymentStatus === 'PAID'
    ? `Paid online (${order.paymentMethod})`
    : `Collect on delivery · ${order.paymentMethod}`;
