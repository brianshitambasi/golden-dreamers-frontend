import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client';

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [selected, setSelected] = useState(null);

  const load = useCallback(() => {
    api.getCourses().then(r => {
      const list = r.data.courses || [];
      setCourses(list);
      setSelected(prev => {
        if (!prev && list[0]) return list[0];
        if (prev) {
          const fresh = list.find(c => c._id === prev._id);
          if (fresh) return fresh;
        }
        return prev;
      });
    });
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="row g-3">
      <div className="col-md-4">
        <div className="gd-card">
          <h3 className="gd-card-title">Courses</h3>
          {courses.map(c => (
            <button key={c._id} onClick={() => setSelected(c)}
              style={{
                display: 'block', width: '100%', textAlign: 'left', padding: 12, marginBottom: 8,
                border: selected?._id === c._id ? '1px solid var(--gd-gold)' : '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8, background: 'transparent', color: '#FFFFFF', cursor: 'pointer',
              }}>
              {c.title}
            </button>
          ))}
        </div>
      </div>
      <div className="col-md-8">
        {selected && <CourseEditor course={selected} onReload={load} />}
      </div>
    </div>
  );
}

function CourseEditor({ course, onReload }) {
  const [title, setTitle] = useState(course.title);
  const [price, setPrice] = useState(course.priceKes);
  const [newModuleTitle, setNewModuleTitle] = useState('');

  useEffect(() => {
    setTitle(course.title);
    setPrice(course.priceKes);
  }, [course._id, course.title, course.priceKes]);

  const saveCourse = async () => {
    await api.updateCourse(course._id, { title, priceKes: Number(price) });
    await onReload();
    alert('Saved');
  };

  const addModule = async () => {
    if (!newModuleTitle) return;
    await api.addModule(course._id, { title: newModuleTitle });
    setNewModuleTitle('');
    await onReload();
  };

  return (
    <div>
      <div className="gd-card">
        <h3 className="gd-card-title">Course Details</h3>
        <label className="gd-label">Title</label>
        <input className="gd-input" value={title} onChange={e => setTitle(e.target.value)} />
        <label className="gd-label">Price (KES)</label>
        <input className="gd-input" type="number" value={price} onChange={e => setPrice(e.target.value)} />
        <button className="gd-btn gd-btn-primary" onClick={saveCourse} style={{ marginTop: 16 }}>Save</button>
      </div>

      <div className="gd-card">
        <h3 className="gd-card-title">Modules & Lessons</h3>
        {course.modules?.map((m) => (
          <div key={m._id} style={{ border: '1px solid rgba(255,255,255,0.08)', padding: 16, borderRadius: 8, marginBottom: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>{m.title}</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 12px' }}>
              {m.lessons?.map((l) => (
                <li key={l._id} style={{ padding: '6px 0', color: 'var(--gd-muted)', fontSize: '0.9rem' }}>
                  • {l.title} {l.videoUrl && '🎥'} {l.pdfUrl && '📄'}
                </li>
              ))}
            </ul>
            <LessonForm courseId={course._id} moduleId={m._id} onReload={onReload} />
          </div>
        ))}
        <div style={{ marginTop: 16 }}>
          <label className="gd-label">New module</label>
          <div className="d-flex gap-2">
            <input className="gd-input" placeholder="Module title" value={newModuleTitle} onChange={e => setNewModuleTitle(e.target.value)} />
            <button className="gd-btn gd-btn-primary" onClick={addModule}>Add</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function LessonForm({ courseId, moduleId, onReload }) {
  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const uploadVideo = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setUploading(true);
    try { const r = await api.uploadVideo(file); setVideoUrl(r.data.url); }
    catch (err) { alert('Upload failed'); }
    setUploading(false);
  };

  const uploadPdf = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setUploading(true);
    try { const r = await api.uploadPdf(file); setPdfUrl(r.data.url); }
    catch (err) { alert('Upload failed'); }
    setUploading(false);
  };

  const add = async () => {
    if (!title) return;
    await api.addLesson(courseId, moduleId, { title, videoUrl, pdfUrl });
    setTitle(''); setVideoUrl(''); setPdfUrl('');
    await onReload();
  };

  return (
    <div style={{ background: 'var(--gd-navy-3)', padding: 12, borderRadius: 8 }}>
      <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>+ Add lesson</div>
      <input className="gd-input" placeholder="Lesson title" value={title} onChange={e => setTitle(e.target.value)} style={{ marginBottom: 8 }} />
      <div className="d-flex gap-2 mb-2">
        <label className="gd-btn" style={{ cursor: 'pointer' }}>
          {uploading ? '...' : (videoUrl ? '🎥 Video set' : 'Upload video')}
          <input type="file" accept="video/*" onChange={uploadVideo} style={{ display: 'none' }} />
        </label>
        <label className="gd-btn" style={{ cursor: 'pointer' }}>
          {uploading ? '...' : (pdfUrl ? '📄 PDF set' : 'Upload PDF')}
          <input type="file" accept="application/pdf" onChange={uploadPdf} style={{ display: 'none' }} />
        </label>
      </div>
      <button className="gd-btn gd-btn-primary" onClick={add}>Add lesson</button>
    </div>
  );
}
