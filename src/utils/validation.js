import { PAYMENT_METHODS } from '../models/enums.js';

export function validatePhone(phone) {
  const value = String(phone ?? '').trim();
  if (!value) return 'Phone number is required.';
  if (!/^\+?[\d\s\-()]+$/.test(value)) return 'Phone may only contain digits, spaces, +, - and ().';
  const digits = value.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return 'Phone must have 7 to 15 digits.';
  return null;
}

export function validateName(name, label = 'Name') {
  const value = String(name ?? '').trim();
  if (!value) return `${label} is required.`;
  if (value.length < 2) return `${label} must be at least 2 characters.`;
  if (value.length > 60) return `${label} must be 60 characters or fewer.`;
  return null;
}

export function validateAddress(address) {
  const value = String(address ?? '').trim();
  if (!value) return 'Delivery address is required.';
  if (value.length < 5) return 'Please enter a more complete address (at least 5 characters).';
  if (value.length > 200) return 'Address must be 200 characters or fewer.';
  return null;
}

const compact = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, v]) => v));

export function validateCheckout({ name, phone, address, paymentMethod }) {
  return compact({
    name: validateName(name),
    phone: validatePhone(phone),
    address: validateAddress(address),
    paymentMethod: PAYMENT_METHODS.includes(paymentMethod) ? null : 'Choose a payment method.',
  });
}

export function validateProfile({ name, phone, address }, { needsPhone = false, needsAddress = false } = {}) {
  return compact({
    name: validateName(name),
    phone: needsPhone ? validatePhone(phone) : null,
    address: needsAddress ? validateAddress(address) : null,
  });
}

export function validateMenuItem({ name, description, price }) {
  const errors = { name: validateName(name, 'Item name') };
  const text = String(description ?? '').trim();
  if (text.length > 200) errors.description = 'Description must be 200 characters or fewer.';
  const num = Number(price);
  if (price === '' || price === null || price === undefined || Number.isNaN(num)) {
    errors.price = 'Price is required.';
  } else if (num <= 0) {
    errors.price = 'Price must be greater than 0.';
  } else if (num > 10000) {
    errors.price = 'Price looks too high.';
  } else if (Math.round(num * 100) !== num * 100 && Math.abs(num * 100 - Math.round(num * 100)) > 1e-6) {
    errors.price = 'Use at most 2 decimal places.';
  }
  return compact(errors);
}

export const firstError = (errors) => Object.values(errors)[0] || null;
