import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, mediaUrl } from '../api/client';
import Navbar from '../components/Navbar';

export default function MemberCourse() {
  const { courseId } = useParams();
  const [data, setData] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.myCourse(courseId).then(r => {
      setData(r.data);
      const first = r.data.course?.modules?.[0]?.lessons?.[0];
      if (first) setActiveLesson(first);
    }).finally(() => setLoading(false));
  }, [courseId]);

  const markComplete = async (lessonId) => {
    await api.completeLesson(courseId, lessonId);
    const r = await api.myCourse(courseId);
    setData(r.data);
  };

  const isCompleted = (lessonId) => data?.enrolment?.progress?.find(p => p.lessonId === lessonId)?.completed;

  if (loading) return <div className="gd-page"><Navbar /><div className="gd-dashboard-content text-center">Loading...</div></div>;
  if (!data) return <div className="gd-page"><Navbar /><div className="gd-dashboard-content">Not found</div></div>;

  const { course, enrolment } = data;
  const totalLessons = course.modules?.reduce((s, m) => s + (m.lessons?.length || 0), 0) || 0;
  const doneCount = enrolment?.progress?.filter(p => p.completed).length || 0;

  return (
    <div className="gd-page">
      <Navbar />
      <div className="gd-dashboard-content">
        <Link to="/dashboard" style={{ color: 'var(--gd-gold)', textDecoration: 'none', fontSize: '0.9rem' }}>← Back to dashboard</Link>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '12px 0 4px' }}>{course.title}</h1>
        <p style={{ color: 'var(--gd-muted)', marginBottom: 24 }}>{doneCount} of {totalLessons} lessons completed</p>

        <div className="row g-3">
          <div className="col-md-4">
            <div className="gd-card" style={{ padding: 0, overflow: 'hidden' }}>
              {course.modules?.map((mod, i) => (
                <div key={mod._id}>
                  <div style={{ padding: '12px 16px', background: 'rgba(212,175,55,0.08)', color: 'var(--gd-gold)', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.05em' }}>
                    MODULE {i + 1}
                  </div>
                  <div style={{ padding: '4px 0' }}>
                    {mod.lessons?.map((l) => (
                      <button key={l._id} onClick={() => setActiveLesson(l)}
                        style={{
                          display: 'block', width: '100%', textAlign: 'left',
                          padding: '10px 16px', border: 'none',
                          background: activeLesson?._id === l._id ? 'rgba(212,175,55,0.1)' : 'transparent',
                          color: activeLesson?._id === l._id ? 'var(--gd-gold)' : '#E5E7EB',
                          cursor: 'pointer', fontSize: '0.9rem',
                        }}>
                        {isCompleted(l._id) ? '✅ ' : '▶ '} {l.title}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-md-8">
            {activeLesson && (
              <div className="gd-card">
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 12 }}>{activeLesson.title}</h2>
                {activeLesson.videoUrl ? (
                  <video controls src={mediaUrl(activeLesson.videoUrl)} style={{ width: '100%', borderRadius: 12, background: '#000' }} />
                ) : (
                  <div style={{ padding: 60, textAlign: 'center', background: 'var(--gd-navy-3)', borderRadius: 12, color: 'var(--gd-muted)' }}>
                    <i className="bi bi-camera-video" style={{ fontSize: '2rem' }} />
                    <p className="mt-2">No video uploaded for this lesson yet.</p>
                  </div>
                )}
                {activeLesson.pdfUrl && (
                  <div style={{ marginTop: 16 }}>
                    <a href={mediaUrl(activeLesson.pdfUrl)} target="_blank" rel="noreferrer" className="gd-btn">
                      <i className="bi bi-file-earmark-pdf" /> Download PDF notes
                    </a>
                  </div>
                )}
                <div style={{ marginTop: 20 }}>
                  {isCompleted(activeLesson._id) ? (
                    <span className="gd-status-badge gd-status-paid">✓ Completed</span>
                  ) : (
                    <button className="gd-btn gd-btn-primary" onClick={() => markComplete(activeLesson._id)}>Mark as complete</button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
