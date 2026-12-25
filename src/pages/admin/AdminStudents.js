import { useEffect, useState } from 'react';
import { api } from '../../api/client';

export default function AdminStudents() {
  const [data, setData] = useState(null);
  const [q, setQ] = useState('');
  useEffect(() => { api.adminStudents({ q }).then(r => setData(r.data)); }, [q]);
  return (
    <>
      <input className="gd-input" placeholder="Search by name, email or phone..." value={q} onChange={e => setQ(e.target.value)} style={{ marginBottom: 16, maxWidth: 400 }} />
      <div className="gd-card" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="gd-table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Country</th><th>Joined</th></tr></thead>
          <tbody>
            {data?.items?.map(u => (
              <tr key={u._id}>
                <td>{u.name}</td><td>{u.email}</td><td>{u.phone}</td><td>{u.country}</td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
