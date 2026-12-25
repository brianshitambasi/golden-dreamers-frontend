import { useEffect, useState } from 'react';
import { api } from '../../api/client';

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.adminStats().then(r => setStats(r.data)); }, []);
  if (!stats) return <div className="text-center p-4">Loading...</div>;
  return (
    <div className="gd-stat-grid">
      <div className="gd-stat"><div className="gd-stat-label">Members</div><div className="gd-stat-value">{stats.users}</div></div>
      <div className="gd-stat"><div className="gd-stat-label">Orders</div><div className="gd-stat-value">{stats.orders}</div></div>
      <div className="gd-stat"><div className="gd-stat-label">Paid Orders</div><div className="gd-stat-value">{stats.paidOrders}</div></div>
      <div className="gd-stat"><div className="gd-stat-label">Enrolments</div><div className="gd-stat-value">{stats.enrolments}</div></div>
      <div className="gd-stat"><div className="gd-stat-label">Revenue (KES)</div><div className="gd-stat-value">{stats.revenueKes.toLocaleString()}</div></div>
    </div>
  );
}
