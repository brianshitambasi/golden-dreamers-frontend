import { useEffect, useState } from 'react';
import { api } from '../../api/client';

export default function AdminOrders() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('');
  useEffect(() => { api.adminOrders({ status }).then(r => setData(r.data)); }, [status]);
  return (
    <>
      <select className="gd-input" style={{ marginBottom: 16, maxWidth: 240 }} value={status} onChange={e => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="processing">Processing</option>
        <option value="paid">Paid</option>
        <option value="failed">Failed</option>
      </select>
      <div className="gd-card" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="gd-table">
          <thead><tr><th>Reference</th><th>Student</th><th>Course</th><th>Amount</th><th>Status</th><th>Receipt</th></tr></thead>
          <tbody>
            {data?.items?.map(o => (
              <tr key={o._id}>
                <td><code>{o.reference}</code></td>
                <td>{o.user?.name}<br /><span style={{ color: 'var(--gd-muted)', fontSize: '0.8rem' }}>{o.user?.email}</span></td>
                <td>{o.course?.title}</td><td>KES {o.amountKes}</td>
                <td><span className={`gd-status-badge gd-status-${o.status}`}>{o.status}</span></td>
                <td>{o.mpesaReceipt || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
