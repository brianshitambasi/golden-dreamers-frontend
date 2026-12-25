import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function MemberDashboard() {
  const { user } = useAuth();
  const [enrolments, setEnrolments] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.myCourses(), api.myAnnouncements(), api.myOrders()])
      .then(([c, a, o]) => {
        setEnrolments(c.data.enrolments || []);
        setAnnouncements(a.data.announcements || []);
        setOrders(o.data.orders || []);
      }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="gd-page"><Navbar /><div className="gd-dashboard-content text-center">Loading...</div></div>;

  return (
    <div className="gd-page">
      <Navbar />
      <div className="gd-dashboard-content">
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 4 }}>Welcome back, {user?.name?.split(' ')[0]}</h1>
        <p style={{ color: 'var(--gd-muted)', marginBottom: 32 }}>Your training dashboard</p>

        {announcements.length > 0 && (
          <div className="gd-card">
            <h2 className="gd-card-title">📢 Announcements</h2>
            {announcements.slice(0, 3).map(a => (
              <div key={a._id} style={{ padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontWeight: 600 }}>{a.title}</div>
                <div style={{ color: 'var(--gd-muted)', fontSize: '0.9rem', marginTop: 4 }}>{a.body}</div>
              </div>
            ))}
          </div>
        )}

        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '24px 0 12px' }}>My Courses</h2>
        {enrolments.length === 0 ? (
          <div className="gd-card text-center" style={{ padding: 40 }}>
            <p style={{ color: 'var(--gd-muted)' }}>You have no active enrolments yet.</p>
            <Link to="/" className="gd-btn gd-btn-primary" style={{ marginTop: 12 }}>Browse training</Link>
          </div>
        ) : (
          <div className="row g-3">
            {enrolments.map(e => (
              <div className="col-md-6" key={e._id}>
                <div className="gd-card h-100">
                  <div style={{ fontSize: '0.72rem', color: 'var(--gd-gold)', letterSpacing: '0.1em', fontWeight: 700, marginBottom: 6 }}>ENROLLED</div>
                  <h3 className="gd-card-title">{e.course?.title}</h3>
                  <p className="gd-card-desc">{e.course?.trainerName || 'Golden Dreamers Team'}</p>
                  <Link to={`/dashboard/course/${e.course._id}`} className="gd-btn gd-btn-primary">Continue learning →</Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '32px 0 12px' }}>Order History</h2>
        <div className="gd-card" style={{ overflowX: 'auto', padding: 0 }}>
          <table className="gd-table">
            <thead><tr><th>Reference</th><th>Course</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id}>
                  <td><code>{o.reference}</code></td>
                  <td>{o.course?.title || '—'}</td>
                  <td>KES {o.amountKes}</td>
                  <td><span className={`gd-status-badge gd-status-${o.status}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
