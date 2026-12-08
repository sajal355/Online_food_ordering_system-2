import { useEffect, useRef, useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import Modal from './Modal.jsx';
import FakeQR from './FakeQR.jsx';
import { money } from '../utils/format.js';

/** Simulated wallet payment. Nothing is charged; the QR is a decorative placeholder. */
export default function PaymentModal({ amount, restaurantName, reference, onPaid, onCancel }) {
  const [verifying, setVerifying] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const pay = () => {
    setVerifying(true);
    timer.current = window.setTimeout(onPaid, 1500);
  };

  return (
    <Modal
      title="Pay with Digital Wallet"
      onClose={verifying ? () => {} : onCancel}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onCancel} disabled={verifying}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={pay} disabled={verifying}>
            {verifying ? (
              <>
                <Loader2 size={16} className="spin" /> Verifying payment…
              </>
            ) : (
              <>
                <ShieldCheck size={16} /> I've completed the payment
              </>
            )}
          </button>
        </>
      }
    >
      <div className="qr-box">
        <p className="muted">Scan with your wallet app to pay {restaurantName}</p>
        <div className="qr-frame">
          <FakeQR seed={`${reference}-${amount}`} size={210} />
        </div>
        <strong className="qr-amount">{money(amount)}</strong>
        <p className="muted">Ref: {reference}</p>
        <p className="hint">Demo only: this QR is fake and no money is charged.</p>
      </div>
    </Modal>
  );
}
