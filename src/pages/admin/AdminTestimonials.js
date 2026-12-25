import { useEffect, useState } from 'react';
import { api } from '../../api/client';

const EMPTY_FORM = {
  name: '',
  location: '',
  message: '',
  caption: 'Course feedback',
  type: 'image',
  section: 'testimonials',
  borderColor: 'none',
  imageUrl: '',
  videoUrl: '',
  rating: 5,
  isPublished: true,
  order: 0,
};

export default function AdminTestimonials() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = () => api.adminTestimonials().then(r => {
    const sorted = [...(r.data.items || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
    setItems(sorted);
  });

  useEffect(() => { load(); }, []);

  const startEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name || '',
      location: item.location || '',
      message: item.message || '',
      caption: item.caption || 'Course feedback',
      type: item.type || 'image',
      section: item.section || 'testimonials',
      borderColor: item.borderColor || 'none',
      imageUrl: item.imageUrl || '',
      videoUrl: item.videoUrl || '',
      rating: item.rating || 5,
      isPublished: item.isPublished !== false,
      order: item.order || 0,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => { setEditingId(null); setForm(EMPTY_FORM); };

  const upload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setUploading(true);
    try {
      const r = await api.uploadImage(file);
      setForm(f => ({ ...f, imageUrl: r.data.url, type: 'image' }));
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    }
    setUploading(false);
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editingId) await api.updateTestimonial(editingId, form);
      else await api.createTestimonial(form);
      cancelEdit();
      await load();
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this testimonial?')) return;
    await api.deleteTestimonial(id);
    if (editingId === id) cancelEdit();
    await load();
  };

  const togglePublished = async (item) => {
    await api.updateTestimonial(item._id, { ...item, isPublished: !item.isPublished });
    await load();
  };

  return (
    <>
      <div className="gd-card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="gd-card-title" style={{ margin: 0 }}>
            {editingId ? '✏️ Edit testimonial' : 'Add testimonial / proof screenshot'}
          </h3>
          {editingId && (
            <button className="gd-btn" onClick={cancelEdit}>Cancel edit</button>
          )}
        </div>

        <form onSubmit={save}>
          <div className="row g-2">
            <div className="col-md-6">
              <label className="gd-label">Type</label>
              <select className="gd-input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="image">Image screenshot (WhatsApp / proof)</option>
                <option value="video">Video testimonial (YouTube URL)</option>
                <option value="text">Text only</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="gd-label">Where it appears</label>
              <select className="gd-input" value={form.section} onChange={e => setForm({ ...form, section: e.target.value })}>
                <option value="testimonials">Testimonials section (2-col masonry)</option>
                <option value="proof">What People Are Saying (3-col proof)</option>
              </select>
            </div>
          </div>

          {form.type === 'image' && (
            <>
              <label className="gd-label">Screenshot image</label>
              <div className="d-flex gap-2 align-items-center">
                <label className="gd-btn" style={{ cursor: 'pointer' }}>
                  {uploading ? 'Uploading...' : (form.imageUrl ? '✓ Image set — click to replace' : 'Upload screenshot')}
                  <input type="file" accept="image/*" onChange={upload} style={{ display: 'none' }} />
                </label>
                {form.imageUrl && <img src={form.imageUrl} alt="preview" style={{ height: 40, borderRadius: 6 }} />}
              </div>
            </>
          )}

          {form.type === 'video' && (
            <>
              <label className="gd-label">YouTube URL</label>
              <input className="gd-input" placeholder="https://youtu.be/..." value={form.videoUrl}
                onChange={e => setForm({ ...form, videoUrl: e.target.value })} />
            </>
          )}

          <div className="row g-2">
            <div className="col-md-6">
              <label className="gd-label">Caption (bottom bar text)</label>
              <input className="gd-input" value={form.caption}
                onChange={e => setForm({ ...form, caption: e.target.value })}
                placeholder="Course feedback / Video testimonial" />
            </div>
            <div className="col-md-3">
              <label className="gd-label">Border (proof only)</label>
              <select className="gd-input" value={form.borderColor} onChange={e => setForm({ ...form, borderColor: e.target.value })}>
                <option value="none">None</option>
                <option value="red">Red</option>
                <option value="orange">Orange</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="gd-label">Order</label>
              <input className="gd-input" type="number" value={form.order}
                onChange={e => setForm({ ...form, order: Number(e.target.value) })} />
            </div>
          </div>

          <div className="row g-2">
            <div className="col-md-4">
              <label className="gd-label">Name (optional)</label>
              <input className="gd-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="col-md-4">
              <label className="gd-label">Location (optional)</label>
              <input className="gd-input" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="col-md-4">
              <label className="gd-label">Message (optional)</label>
              <input className="gd-input" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, fontSize: '0.85rem', color: 'var(--text-muted-dark)' }}>
            <input type="checkbox" checked={form.isPublished} onChange={e => setForm({ ...form, isPublished: e.target.checked })} />
            Published (visible on landing page)
          </label>

          <div className="d-flex gap-2 mt-3">
            <button className="gd-btn gd-btn-primary" type="submit">
              {editingId ? 'Save changes' : 'Add'}
            </button>
            {editingId && <button type="button" className="gd-btn" onClick={cancelEdit}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="gd-card" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="gd-table">
          <thead>
            <tr>
              <th>Preview</th>
              <th>Type</th>
              <th>Section</th>
              <th>Caption</th>
              <th>Order</th>
              <th>Published</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map(t => (
              <tr key={t._id} style={editingId === t._id ? { background: 'rgba(249,115,22,0.08)' } : {}}>
                <td>
                  {t.imageUrl
                    ? <img src={t.imageUrl} alt="" style={{ height: 48, borderRadius: 6 }} />
                    : (t.videoUrl ? '🎥 Video' : '📝 Text')}
                </td>
                <td>{t.type}</td>
                <td>{t.section}</td>
                <td>{t.caption}</td>
                <td>{t.order}</td>
                <td>
                  <button
                    className={`gd-status-badge ${t.isPublished ? 'gd-status-paid' : 'gd-status-failed'}`}
                    style={{ border: 'none', cursor: 'pointer' }}
                    onClick={() => togglePublished(t)}
                    title="Click to toggle"
                  >
                    {t.isPublished ? 'Published' : 'Hidden'}
                  </button>
                </td>
                <td>
                  <div className="d-flex gap-2">
                    <button className="gd-btn" onClick={() => startEdit(t)}>Edit</button>
                    <button className="gd-btn gd-btn-danger" onClick={() => remove(t._id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted-dark)', padding: 40 }}>
                  No testimonials yet. Add one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
