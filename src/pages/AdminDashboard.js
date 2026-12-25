import { useState } from 'react';
import Navbar from '../components/Navbar';
import AdminOverview from './admin/AdminOverview';
import AdminStudents from './admin/AdminStudents';
import AdminOrders from './admin/AdminOrders';
import AdminCourses from './admin/AdminCourses';
import AdminTestimonials from './admin/AdminTestimonials';
import AdminAnnouncements from './admin/AdminAnnouncements';
import AdminSettings from './admin/AdminSettings';

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'bi-speedometer2' },
  { id: 'students', label: 'Students', icon: 'bi-people' },
  { id: 'orders', label: 'Orders', icon: 'bi-receipt' },
  { id: 'courses', label: 'Courses', icon: 'bi-book' },
  { id: 'testimonials', label: 'Testimonials', icon: 'bi-chat-quote' },
  { id: 'announcements', label: 'Announcements', icon: 'bi-megaphone' },
  { id: 'settings', label: 'Site Settings', icon: 'bi-gear' },
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  return (
    <div className="gd-page">
      <Navbar />
      <div className="gd-dashboard-content">
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 20 }}>Admin</h1>
        <div className="gd-tabs">
          {TABS.map(t => (
            <button key={t.id} className={`gd-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              <i className={`bi ${t.icon}`} style={{ marginRight: 6 }} />{t.label}
            </button>
          ))}
        </div>
        {tab === 'overview' && <AdminOverview />}
        {tab === 'students' && <AdminStudents />}
        {tab === 'orders' && <AdminOrders />}
        {tab === 'courses' && <AdminCourses />}
        {tab === 'testimonials' && <AdminTestimonials />}
        {tab === 'announcements' && <AdminAnnouncements />}
        {tab === 'settings' && <AdminSettings />}
      </div>
    </div>
  );
}
