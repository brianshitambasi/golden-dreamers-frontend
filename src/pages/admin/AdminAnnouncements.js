import { useEffect, useState } from 'react';
import { api } from '../../api/client';

export default function AdminAnnouncements() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', body: '', audience: 'members' });

  const load = () => api.adminAnnouncements().then(r => setItems(r.data.items));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    await api.createAnnouncement(form);
    setForm({ title: '', body: '', audience: 'members' });
    await load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete?')) return;
    await api.deleteAnnouncement(id);
    await load();
  };

  return (
    <>
      <div className="gd-card">
        <h3 className="gd-card-title">New announcement</h3>
        <form onSubmit={create}>
          <label className="gd-label">Title</label>
          <input className="gd-input" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <label className="gd-label">Body</label>
          <textarea className="gd-input" required rows={3} value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} />
          <label className="gd-label">Audience</label>
          <select className="gd-input" value={form.audience} onChange={e => setForm({ ...form, audience: e.target.value })}>
            <option value="members">Members</option>
            <option value="all">Everyone</option>
            <option value="course">Specific course</option>
          </select>
          <button className="gd-btn gd-btn-primary" style={{ marginTop: 16 }}>Post</button>
        </form>
      </div>

      <div className="gd-card">
        {items.map(a => (
          <div key={a._id} style={{ padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="d-flex justify-content-between">
              <div>
                <div style={{ fontWeight: 600 }}>{a.title}</div>
                <div style={{ color: 'var(--gd-muted)', fontSize: '0.9rem', marginTop: 4 }}>{a.body}</div>
              </div>
              <button className="gd-btn gd-btn-danger" onClick={() => remove(a._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
