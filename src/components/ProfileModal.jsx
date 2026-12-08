import { useState } from 'react';
import Modal from './Modal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { getCustomer, getRestaurant, getRider } from '../services/selectors.js';
import { updateCustomerProfile } from '../services/customerService.js';
import { updateRestaurantProfile } from '../services/restaurantService.js';
import { updateRiderProfile } from '../services/riderService.js';
import {
  validateAddress,
  validateName,
  validatePhone,
} from '../utils/validation.js';

const TITLES = { customer: 'Edit customer profile', restaurant: 'Edit restaurant profile', rider: 'Edit rider profile' };

export default function ProfileModal({ role, id, onClose }) {
  const { state, act } = useApp();
  const record =
    role === 'customer' ? getCustomer(state, id) : role === 'restaurant' ? getRestaurant(state, id) : getRider(state, id);

  const [form, setForm] = useState({
    name: record.name || '',
    phone: record.phone || '',
    address: record.address || '',
  });
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const errs = {
      name: validateName(form.name, role === 'restaurant' ? 'Restaurant name' : 'Name'),
      phone: role === 'restaurant' ? null : validatePhone(form.phone),
      address: role === 'customer' ? validateAddress(form.address) : null,
    };
    const clean = Object.fromEntries(Object.entries(errs).filter(([, v]) => v));
    setErrors(clean);
    if (Object.keys(clean).length) return;

    const res = act((draft) => {
      if (role === 'customer') updateCustomerProfile(draft, id, form);
      else if (role === 'restaurant') updateRestaurantProfile(draft, id, form);
      else updateRiderProfile(draft, id, form);
    }, 'Profile updated.');
    if (res.ok) onClose();
  };

  return (
    <Modal
      title={TITLES[role]}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="btn btn-primary" type="submit" form="profile-form">
            Save changes
          </button>
        </>
      }
    >
      <form id="profile-form" onSubmit={submit} noValidate className="form">
        <Field label={role === 'restaurant' ? 'Restaurant name' : 'Full name'} error={errors.name}>
          <input className="input" value={form.name} onChange={set('name')} autoFocus />
        </Field>
        {role !== 'restaurant' && (
          <Field label="Phone number" error={errors.phone}>
            <input className="input" value={form.phone} onChange={set('phone')} inputMode="tel" />
          </Field>
        )}
        {role === 'customer' && (
          <Field label="Delivery address" error={errors.address}>
            <textarea className="input" rows={2} value={form.address} onChange={set('address')} />
          </Field>
        )}
      </form>
    </Modal>
  );
}

export function Field({ label, error, children, hint }) {
  return (
    <label className={`field${error ? ' has-error' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}
