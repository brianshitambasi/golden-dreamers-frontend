import { useEffect, useState } from 'react';
import { api } from '../../api/client';

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { api.adminSettings().then(r => setSettings(r.data.settings)); }, []);
  if (!settings) return <div style={{ padding: 24 }}>Loading...</div>;

  const update = (path, value) => {
    const next = JSON.parse(JSON.stringify(settings));
    const parts = path.split('.');
    let cur = next;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]]) cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
    setSettings(next);
  };

  const uploadTo = async (e, setter) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const r = await api.uploadImage(file);
      setter(r.data.url);
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const save = async () => {
    setSaving(true);
    try { await api.updateSettings(settings); alert('✓ Settings saved'); }
    catch (e) { alert('Save failed: ' + (e.response?.data?.message || e.message)); }
    setSaving(false);
  };

  return (
    <>
      {/* HERO */}
      <div className="gd-card">
        <h3 className="gd-card-title">Hero section</h3>
        <label className="gd-label">Badge</label>
        <input className="gd-input" value={settings.hero?.badge || ''} onChange={e => update('hero.badge', e.target.value)} />
        <label className="gd-label">Headline</label>
        <textarea className="gd-input" rows={2} value={settings.hero?.headline || ''} onChange={e => update('hero.headline', e.target.value)} />
        <label className="gd-label">Subheadline</label>
        <input className="gd-input" value={settings.hero?.subheadline || ''} onChange={e => update('hero.subheadline', e.target.value)} />
        <label className="gd-label">Social proof count (0 hides)</label>
        <input className="gd-input" type="number" value={settings.hero?.socialProofCount || 0} onChange={e => update('hero.socialProofCount', Number(e.target.value))} />
        <label className="gd-label">YouTube / video URL</label>
        <input className="gd-input" value={settings.hero?.videoUrl || ''} onChange={e => update('hero.videoUrl', e.target.value)} />
      </div>

      {/* OFFER */}
      <div className="gd-card">
        <h3 className="gd-card-title">Offer block</h3>
        <label className="gd-label">Total value (KES)</label>
        <input className="gd-input" type="number" value={settings.offer?.totalValueKes || 0} onChange={e => update('offer.totalValueKes', Number(e.target.value))} />
        <label className="gd-label">Price today (KES)</label>
        <input className="gd-input" type="number" value={settings.offer?.priceKes || 0} onChange={e => update('offer.priceKes', Number(e.target.value))} />
        <label className="gd-label">Badge 1</label>
        <input className="gd-input" value={settings.offer?.badge1 || ''} onChange={e => update('offer.badge1', e.target.value)} />
        <label className="gd-label">Badge 2</label>
        <input className="gd-input" value={settings.offer?.badge2 || ''} onChange={e => update('offer.badge2', e.target.value)} />
        <label className="gd-label">Badge 3</label>
        <input className="gd-input" value={settings.offer?.badge3 || ''} onChange={e => update('offer.badge3', e.target.value)} />
      </div>

      {/* LEARN CARDS */}
      <div className="gd-card">
        <h3 className="gd-card-title">What You Will Learn cards</h3>
        {(settings.learnCards || []).map((c, i) => (
          <div key={i} style={{ border: '1px solid rgba(255,255,255,0.08)', padding: 12, borderRadius: 8, marginBottom: 12 }}>
            <label className="gd-label">Icon (bootstrap icon name)</label>
            <input className="gd-input" value={c.icon || ''} onChange={e => { const arr = [...settings.learnCards]; arr[i] = { ...arr[i], icon: e.target.value }; update('learnCards', arr); }} />
            <label className="gd-label">Highlighted phrase</label>
            <input className="gd-input" value={c.head || ''} onChange={e => { const arr = [...settings.learnCards]; arr[i] = { ...arr[i], head: e.target.value }; update('learnCards', arr); }} />
            <label className="gd-label">Rest of sentence</label>
            <input className="gd-input" value={c.tail || ''} onChange={e => { const arr = [...settings.learnCards]; arr[i] = { ...arr[i], tail: e.target.value }; update('learnCards', arr); }} />
            <button className="gd-btn gd-btn-danger" style={{ marginTop: 8 }} onClick={() => { const arr = [...settings.learnCards]; arr.splice(i, 1); update('learnCards', arr); }}>Remove</button>
          </div>
        ))}
        <button className="gd-btn" onClick={() => update('learnCards', [...(settings.learnCards || []), { icon: 'briefcase', head: '', tail: '' }])}>+ Add card</button>
      </div>

      {/* TRAINER */}
      <div className="gd-card">
        <h3 className="gd-card-title">Trainer — {settings.trainer?.name || 'Paul Barasa'}</h3>
        <label className="gd-label">Heading</label>
        <input className="gd-input" value={settings.trainer?.heading || ''} onChange={e => update('trainer.heading', e.target.value)} />
        <label className="gd-label">Name</label>
        <input className="gd-input" value={settings.trainer?.name || ''} onChange={e => update('trainer.name', e.target.value)} />
        <label className="gd-label">Photo</label>
        <div className="d-flex gap-2 align-items-center flex-wrap">
          <label className="gd-btn" style={{ cursor: 'pointer' }}>
            {settings.trainer?.photoUrl ? '✓ Photo uploaded — click to replace' : 'Upload photo'}
            <input type="file" accept="image/*" onChange={e => uploadTo(e, url => update('trainer.photoUrl', url))} style={{ display: 'none' }} />
          </label>
          {settings.trainer?.photoUrl && (
            <>
              <img src={settings.trainer.photoUrl} alt="trainer" style={{ height: 44, borderRadius: 8 }} />
              <button type="button" className="gd-btn gd-btn-danger" onClick={() => update('trainer.photoUrl', '')}>Remove photo</button>
            </>
          )}
        </div>
        <label className="gd-label">Bio paragraphs</label>
        {(settings.trainer?.bio || []).map((p, i) => (
          <div key={i} className="d-flex gap-2 mb-2">
            <textarea className="gd-input" rows={2} value={p} onChange={e => { const arr = [...settings.trainer.bio]; arr[i] = e.target.value; update('trainer.bio', arr); }} />
            <button className="gd-btn gd-btn-danger" onClick={() => { const arr = [...settings.trainer.bio]; arr.splice(i, 1); update('trainer.bio', arr); }}>×</button>
          </div>
        ))}
        <button className="gd-btn" onClick={() => update('trainer.bio', [...(settings.trainer?.bio || []), ''])}>+ Add bio paragraph</button>

        <label className="gd-label" style={{ marginTop: 16 }}>Callout title (WHAT PEOPLE ARE SAYING)</label>
        <input className="gd-input" value={settings.trainer?.calloutTitle || ''} onChange={e => update('trainer.calloutTitle', e.target.value)} />
        <label className="gd-label">Callout paragraphs</label>
        {(settings.trainer?.callout || []).map((p, i) => (
          <div key={i} className="d-flex gap-2 mb-2">
            <textarea className="gd-input" rows={2} value={p} onChange={e => { const arr = [...settings.trainer.callout]; arr[i] = e.target.value; update('trainer.callout', arr); }} />
            <button className="gd-btn gd-btn-danger" onClick={() => { const arr = [...settings.trainer.callout]; arr.splice(i, 1); update('trainer.callout', arr); }}>×</button>
          </div>
        ))}
        <button className="gd-btn" onClick={() => update('trainer.callout', [...(settings.trainer?.callout || []), ''])}>+ Add callout paragraph</button>
      </div>

      {/* COURSE CONTENT */}
      <div className="gd-card">
        <h3 className="gd-card-title">Course Content (modules)</h3>
        <label className="gd-label">Heading</label>
        <input className="gd-input" value={settings.courseContent?.heading || ''} onChange={e => update('courseContent.heading', e.target.value)} />
        <label className="gd-label">Subtext</label>
        <input className="gd-input" value={settings.courseContent?.sub || ''} onChange={e => update('courseContent.sub', e.target.value)} />
        <label className="gd-label">Mockup image (device / course cover — NOT trainer photo)</label>
        <div className="d-flex gap-2 align-items-center flex-wrap">
          <label className="gd-btn" style={{ cursor: 'pointer' }}>
            {settings.courseContent?.mockupUrl ? '✓ Mockup uploaded — click to replace' : 'Upload mockup'}
            <input type="file" accept="image/*" onChange={e => uploadTo(e, url => update('courseContent.mockupUrl', url))} style={{ display: 'none' }} />
          </label>
          {settings.courseContent?.mockupUrl && (
            <>
              <img src={settings.courseContent.mockupUrl} alt="mockup" style={{ height: 44, borderRadius: 8 }} />
              <button type="button" className="gd-btn gd-btn-danger" onClick={() => update('courseContent.mockupUrl', '')}>Remove mockup</button>
            </>
          )}
        </div>
        {(settings.courseContent?.modules || []).map((m, i) => (
          <div key={i} style={{ border: '1px solid rgba(255,255,255,0.08)', padding: 12, borderRadius: 8, marginTop: 12 }}>
            <div className="row g-2">
              <div className="col-md-2"><label className="gd-label">#</label><input className="gd-input" type="number" value={m.n} onChange={e => { const arr = [...settings.courseContent.modules]; arr[i] = { ...arr[i], n: Number(e.target.value) }; update('courseContent.modules', arr); }} /></div>
              <div className="col-md-10"><label className="gd-label">Title</label><input className="gd-input" value={m.title || ''} onChange={e => { const arr = [...settings.courseContent.modules]; arr[i] = { ...arr[i], title: e.target.value }; update('courseContent.modules', arr); }} /></div>
            </div>
            <label className="gd-label">Description</label>
            <textarea className="gd-input" rows={2} value={m.desc || ''} onChange={e => { const arr = [...settings.courseContent.modules]; arr[i] = { ...arr[i], desc: e.target.value }; update('courseContent.modules', arr); }} />
            <button className="gd-btn gd-btn-danger" style={{ marginTop: 8 }} onClick={() => { const arr = [...settings.courseContent.modules]; arr.splice(i, 1); update('courseContent.modules', arr); }}>Remove module</button>
          </div>
        ))}
        <button className="gd-btn" style={{ marginTop: 12 }} onClick={() => { const arr = [...(settings.courseContent?.modules || [])]; arr.push({ n: arr.length + 1, title: '', desc: '' }); update('courseContent.modules', arr); }}>+ Add module</button>
      </div>

      {/* BONUSES */}
      <div className="gd-card">
        <h3 className="gd-card-title">Bonuses</h3>
        <label className="gd-label">Heading</label>
        <input className="gd-input" value={settings.bonuses?.heading || ''} onChange={e => update('bonuses.heading', e.target.value)} />
        {(settings.bonuses?.items || []).map((b, i) => (
          <div key={i} style={{ border: '1px solid rgba(255,255,255,0.08)', padding: 12, borderRadius: 8, marginTop: 12 }}>
            <div className="row g-2">
              <div className="col-md-3"><label className="gd-label">Icon</label><input className="gd-input" value={b.icon || ''} onChange={e => { const arr = [...settings.bonuses.items]; arr[i] = { ...arr[i], icon: e.target.value }; update('bonuses.items', arr); }} /></div>
              <div className="col-md-9"><label className="gd-label">Title</label><input className="gd-input" value={b.title || ''} onChange={e => { const arr = [...settings.bonuses.items]; arr[i] = { ...arr[i], title: e.target.value }; update('bonuses.items', arr); }} /></div>
            </div>
            <label className="gd-label">Description</label>
            <textarea className="gd-input" rows={2} value={b.desc || ''} onChange={e => { const arr = [...settings.bonuses.items]; arr[i] = { ...arr[i], desc: e.target.value }; update('bonuses.items', arr); }} />
            <label className="gd-label">Optional image</label>
            <div className="d-flex gap-2 align-items-center flex-wrap">
              <label className="gd-btn" style={{ cursor: 'pointer' }}>
                {b.imageUrl ? '✓ Image set — click to replace' : 'Upload image'}
                <input type="file" accept="image/*" onChange={async e => { const file = e.target.files[0]; if (!file) return; const r = await api.uploadImage(file); const arr = [...settings.bonuses.items]; arr[i] = { ...arr[i], imageUrl: r.data.url }; update('bonuses.items', arr); }} style={{ display: 'none' }} />
              </label>
              {b.imageUrl && (
                <>
                  <img src={b.imageUrl} alt="" style={{ height: 36, borderRadius: 6 }} />
                  <button type="button" className="gd-btn gd-btn-danger" onClick={() => { const arr = [...settings.bonuses.items]; arr[i] = { ...arr[i], imageUrl: '' }; update('bonuses.items', arr); }}>Remove image</button>
                </>
              )}
            </div>
            <button className="gd-btn gd-btn-danger" style={{ marginTop: 8 }} onClick={() => { const arr = [...settings.bonuses.items]; arr.splice(i, 1); update('bonuses.items', arr); }}>Remove bonus</button>
          </div>
        ))}
        <button className="gd-btn" style={{ marginTop: 12 }} onClick={() => update('bonuses.items', [...(settings.bonuses?.items || []), { icon: 'star', title: '', desc: '', imageUrl: '' }])}>+ Add bonus</button>
      </div>

      {/* VALUE STACK */}
      <div className="gd-card">
        <h3 className="gd-card-title">Value stack</h3>
        <label className="gd-label">Total value</label>
        <input className="gd-input" type="number" value={settings.valueStack?.totalValueKes || 0} onChange={e => update('valueStack.totalValueKes', Number(e.target.value))} />
        <label className="gd-label">Price today</label>
        <input className="gd-input" type="number" value={settings.valueStack?.priceKes || 0} onChange={e => update('valueStack.priceKes', Number(e.target.value))} />
        {(settings.valueStack?.items || []).map((it, i) => (
          <div key={i} className="row g-2 mt-2">
            <div className="col-md-8"><input className="gd-input" value={it.label} onChange={e => { const arr = [...settings.valueStack.items]; arr[i] = { ...arr[i], label: e.target.value }; update('valueStack.items', arr); }} /></div>
            <div className="col-md-3"><input className="gd-input" type="number" value={it.price} onChange={e => { const arr = [...settings.valueStack.items]; arr[i] = { ...arr[i], price: Number(e.target.value) }; update('valueStack.items', arr); }} /></div>
            <div className="col-md-1"><button className="gd-btn gd-btn-danger" onClick={() => { const arr = [...settings.valueStack.items]; arr.splice(i, 1); update('valueStack.items', arr); }}>×</button></div>
          </div>
        ))}
        <button className="gd-btn" style={{ marginTop: 10 }} onClick={() => update('valueStack.items', [...(settings.valueStack?.items || []), { label: '', price: 0 }])}>+ Add line</button>
      </div>

      {/* DECISION */}
      <div className="gd-card">
        <h3 className="gd-card-title">Decision section</h3>
        <label className="gd-label">Big orange text</label>
        <input className="gd-input" value={settings.decision?.bigText || ''} onChange={e => update('decision.bigText', e.target.value)} />
        <label className="gd-label">Signature</label>
        <input className="gd-input" value={settings.decision?.signature || ''} onChange={e => update('decision.signature', e.target.value)} />
        <label className="gd-label">Bullets (Same God / oxygen / Kenya)</label>
        {(settings.decision?.bullets || []).map((b, i) => (
          <div key={i} className="d-flex gap-2 mb-2">
            <input className="gd-input" value={b} onChange={e => { const arr = [...settings.decision.bullets]; arr[i] = e.target.value; update('decision.bullets', arr); }} />
            <button className="gd-btn gd-btn-danger" onClick={() => { const arr = [...settings.decision.bullets]; arr.splice(i, 1); update('decision.bullets', arr); }}>×</button>
          </div>
        ))}
        <button className="gd-btn" onClick={() => update('decision.bullets', [...(settings.decision?.bullets || []), ''])}>+ Add bullet</button>
      </div>

      {/* FAQ */}
      <div className="gd-card">
        <h3 className="gd-card-title">FAQs</h3>
        {(settings.faqs || []).map((f, i) => (
          <div key={i} style={{ border: '1px solid rgba(255,255,255,0.08)', padding: 12, borderRadius: 8, marginBottom: 12 }}>
            <label className="gd-label">Question</label>
            <input className="gd-input" value={f.q} onChange={e => { const arr = [...settings.faqs]; arr[i] = { ...arr[i], q: e.target.value }; update('faqs', arr); }} />
            <label className="gd-label">Answer</label>
            <textarea className="gd-input" rows={2} value={f.a} onChange={e => { const arr = [...settings.faqs]; arr[i] = { ...arr[i], a: e.target.value }; update('faqs', arr); }} />
            <button className="gd-btn gd-btn-danger" style={{ marginTop: 8 }} onClick={() => { const arr = [...settings.faqs]; arr.splice(i, 1); update('faqs', arr); }}>Remove</button>
          </div>
        ))}
        <button className="gd-btn" onClick={() => update('faqs', [...(settings.faqs || []), { q: '', a: '' }])}>+ Add FAQ</button>
      </div>

      {/* CONTACT */}
      <div className="gd-card">
        <h3 className="gd-card-title">Contact</h3>
        <label className="gd-label">WhatsApp number</label>
        <input className="gd-input" value={settings.contact?.whatsapp || ''} onChange={e => update('contact.whatsapp', e.target.value)} />
        <label className="gd-label">Support email</label>
        <input className="gd-input" value={settings.contact?.email || ''} onChange={e => update('contact.email', e.target.value)} />
      </div>

      <button className="gd-btn gd-btn-primary" onClick={save} disabled={saving} style={{ padding: '12px 24px', fontSize: '0.95rem', marginBottom: 60 }}>
        {saving ? 'Saving...' : 'Save all settings'}
      </button>
    </>
  );
}
