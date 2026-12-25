import { useEffect, useState } from 'react';

// Demo names shown while REACT_APP_DEMO_PAYMENTS=true
// ⚠️ Set REACT_APP_DEMO_PAYMENTS=false in .env before going live so only real paid orders appear
const DEMO_ITEMS = [
  { name: 'James from Nairobi', amount: 850, when: '21 minutes ago' },
  { name: 'Ian from Thika', amount: 850, when: '39 minutes ago' },
  { name: 'Samuel from Eldoret', amount: 850, when: '50 minutes ago' },
  { name: 'Nancy from Kisumu', amount: 850, when: '2 minutes ago' },
  { name: 'Stella from Eldoret', amount: 850, when: '8 minutes ago' },
  { name: 'Catherine from Thika', amount: 850, when: '21 minutes ago' },
  { name: 'Kevin from Mombasa', amount: 850, when: '50 minutes ago' },
  { name: 'Lucy from Nakuru', amount: 850, when: '34 minutes ago' },
];

const DEMO_MODE = process.env.REACT_APP_DEMO_PAYMENTS === 'true';

export default function RecentPaymentToast({ items }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  // Build the list to display:
  // - Demo mode: real orders if any, otherwise demo names
  // - Live mode: real orders ONLY (hide the toast when there are none)
  const realItems = (items || []).map(it => ({
    name: it.name,
    label: `${it.name}${it.location ? ' from ' + it.location : ''}`,
    amount: it.amount,
    when: formatAgo(it.paidAt),
  }));

  const list = DEMO_MODE
    ? (realItems.length ? realItems : DEMO_ITEMS.map(d => ({ ...d, label: d.name, when: d.when })))
    : realItems;

  useEffect(() => {
    if (!list.length) return;
    const initial = setTimeout(() => setVisible(true), 3000);
    const rotate = setInterval(() => {
      setIndex(i => (i + 1) % list.length);
      setVisible(false);
      setTimeout(() => setVisible(true), 200);
    }, 8000);
    return () => { clearTimeout(initial); clearInterval(rotate); };
  }, [list.length]);

  if (!visible || !list.length) return null;
  const current = list[index % list.length];
  const initial = (current.label || 'M')[0].toUpperCase();

  return (
    <div className="gd-toast">
      <div className="gd-toast-avatar">{initial}</div>
      <div className="gd-toast-body">
        <div className="gd-toast-name">{current.label}</div>
        <div className="gd-toast-sub">Just paid KES{current.amount} ✅</div>
        <div className="gd-toast-when">{current.when}</div>
      </div>
    </div>
  );
}

function formatAgo(dateStr) {
  if (!dateStr) return 'just now';
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
  if (diff < 1) return 'just now';
  if (diff < 60) return `${diff} minutes ago`;
  const h = Math.floor(diff / 60);
  return `${h} hour${h > 1 ? 's' : ''} ago`;
}
