import { useState } from 'react';
import { api } from '../api/client';

export default function RegisterModal({ course, onClose }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [step, setStep] = useState('form');
  const [order, setOrder] = useState(null);
  const [manual, setManual] = useState(null);
  const [error, setError] = useState('');
  const [pollCount, setPollCount] = useState(0);

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setStep('pushing');
    try {
      const orderRes = await api.createOrder({
        name: form.name,
        email: form.email,
        phone: form.phone,
        country: 'Kenya',
        courseId: course._id,
      });
      const created = orderRes.data.order;
      setOrder(created);
      const stkRes = await api.initiateStk(created.id);
      setManual(stkRes.data.manualFallback);
      setStep('polling');
      poll(created.reference);
    } catch (err) {
      setError(err?.response?.data?.message || "M-Pesa did not respond. Try paying manually.");
      // If this is a network error (504/timeout), fall through to manual fallback
      if (err?.response?.status === 504 || err?.code === "ECONNABORTED" || err?.code === "ERR_NETWORK") {
        setManual({ paybill: "542542", account: order?.reference || "00104560476150", amount: course.priceKes });
        setStep("manual");
      } else {
        setStep("error");
      }
    }
  };

  const poll = (ref) => {
    let attempts = 0;
    const max = 30;
    const iv = setInterval(async () => {
      attempts++;
      setPollCount(attempts);
      try {
        const res = await api.orderStatus(ref);
        if (res.data.status === 'paid') { clearInterval(iv); setStep('paid'); }
        else if (res.data.status === 'failed') { clearInterval(iv); setStep('manual'); }
        else if (attempts >= max) { clearInterval(iv); setStep('manual'); }
      } catch (err) { /* keep polling */ }
    }, 3000);
  };

  return (
    <div className="gd-modal-backdrop" onClick={onClose}>
      <div className="gd-modal-wrap" onClick={e => e.stopPropagation()}>
        <div className="gd-modal">
          <button className="gd-modal-close" onClick={onClose} aria-label="Close">×</button>

          {step === 'form' && (
            <>
              <div className="gd-modal-eyebrow">ALMOST THERE</div>
              <h3>Where should we send your access?</h3>
              <p className="gd-modal-desc">
                Enter your details below. You will receive your login credentials at this email after payment.
              </p>
              <form onSubmit={submit}>
                <label>Full Name</label>
                <input required value={form.name} onChange={update('name')} placeholder="Enter your full name" />
                <label>Email Address</label>
                <input required type="email" value={form.email} onChange={update('email')} placeholder="Enter your email address" />
                <label>WhatsApp Number</label>
                <input required value={form.phone} onChange={update('phone')} placeholder="07XX XXX XXX" />
                <button type="submit" className="gd-cta-btn gd-modal-submit">
                  Proceed to Payment — KES {course.priceKes}
                </button>
                <div className="gd-modal-footer">Secured by M-Pesa (Safaricom Daraja). Your details are safe.</div>
              </form>
            </>
          )}

          {step === 'pushing' && (
            <div className="gd-modal-state">
              <div className="gd-spinner" />
              <p style={{ marginTop: 16, color: '#6B7280' }}>
                Sending M-Pesa prompt to <strong>{form.phone}</strong>...
              </p>
            </div>
          )}

          {step === 'polling' && (
            <>
              <div className="gd-modal-eyebrow">WAITING FOR PAYMENT</div>
              <h3>Check your phone</h3>
              <p className="gd-modal-desc">
                Enter your M-Pesa PIN on your phone to complete the payment of{' '}
                <strong>KES {course.priceKes}</strong>.
              </p>
              <div className="gd-modal-state">
                <div className="gd-spinner" />
                <p style={{ marginTop: 12, color: '#6B7280', fontSize: '0.85rem' }}>
                  Waiting... ({pollCount * 3}s / 90s)
                </p>
              </div>
              {manual && (
                <div className="gd-manual-box">
                  <div style={{ fontWeight: 700, marginBottom: 8, color: '#111827' }}>
                    Prompt didn't appear? Pay manually:
                  </div>
                  <div>Paybill: <strong>{manual.paybill}</strong></div>
                  <div>Account: <strong>{order?.reference}</strong></div>
                  <div>Amount: <strong>KES {manual.amount}</strong></div>
                </div>
              )}
            </>
          )}

          {step === 'paid' && (
            <>
              <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: 8 }}>✅</div>
              <h3 style={{ textAlign: 'center' }}>Payment confirmed!</h3>
              <p className="gd-modal-desc" style={{ textAlign: 'center' }}>
                Welcome to Golden Dreamers. Check your email <strong>{form.email}</strong> for your login credentials.
              </p>
              <a href="/login" className="gd-cta-btn gd-modal-submit" style={{ textAlign: 'center', display: 'block', textDecoration: 'none' }}>
                Login to Dashboard
              </a>
              <div className="gd-modal-footer">Use your email and the temporary password we sent you.</div>
            </>
          )}

          {step === 'manual' && (
            <>
              <div className="gd-modal-eyebrow">PAYMENT NOT CONFIRMED</div>
              <h3>Pay manually</h3>
              <p className="gd-modal-desc">
                If you didn't receive the M-Pesa prompt, use the M-Pesa menu:
              </p>
              <div className="gd-manual-box">
                <div>1. M-Pesa menu → <strong>Lipa na M-Pesa</strong> → <strong>Pay Bill</strong></div>
                <div style={{ marginTop: 6 }}>2. Business number: <strong>{manual?.paybill || '542542'}</strong></div>
                <div style={{ marginTop: 6 }}>3. Account: <strong>{order?.reference || '00104560476150'}</strong></div>
                <div style={{ marginTop: 6 }}>4. Amount: <strong>KES {course.priceKes}</strong></div>
                <div style={{ marginTop: 10, color: '#6B7280', fontSize: '0.8rem' }}>
                  We'll activate your access automatically once we receive the payment.
                </div>
              </div>
              <button className="gd-cta-btn gd-modal-submit" onClick={onClose}>Close</button>
            </>
          )}

          {step === 'error' && (
            <>
              <h3>Payment failed to start</h3>
              <p className="gd-modal-desc" style={{ color: '#DC2626' }}>{error}</p>
              <button className="gd-cta-btn gd-modal-submit" onClick={() => setStep('form')}>Try again</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
