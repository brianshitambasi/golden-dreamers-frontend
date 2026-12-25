import { useEffect, useState } from 'react';
import RegisterModal from '../components/RegisterModal';
import StickyCTA from '../components/StickyCTA';
import RecentPaymentToast from '../components/RecentPaymentToast';
import { api } from '../api/client';

const FALLBACK_LEARN = [
  { icon: 'briefcase', head: "sell your company's products online", tail: 'even without running any online advert' },
  { icon: 'people', head: 'register new downlines fast', tail: 'using simple online methods that work' },
  { icon: 'globe', head: 'reach a large online audience', tail: 'across Africa and present your MLM offer clearly' },
  { icon: 'display', head: 'automate your prospecting', tail: 'so a system automatically replies and convinces prospects for you, even while you sleep' },
  { icon: 'phone', head: 'run Facebook ads from your mobile phone', tail: 'for product sales and registrations' },
  { icon: 'file-earmark-text', head: 'Facebook ad script and template', tail: 'you can edit for your MLM product or offer' },
  { icon: 'exclamation-circle', head: 'fix any Facebook ad issues or restrictions', tail: 'in just a few clicks and get back to running ads fast' },
];

export default function Landing() {
  const [settings, setSettings] = useState(null);
  const [courses, setCourses] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [proof, setProof] = useState([]);
  const [recent, setRecent] = useState([]);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    api.getPublicSettings().then(r => setSettings(r.data.settings)).catch(() => {});
    api.getCourses().then(r => setCourses(r.data.courses || [])).catch(() => {});
    api.getPublicTestimonials().then(r => {
      setTestimonials(r.data.testimonials || []);
      setProof(r.data.proof || []);
    }).catch(() => {});
    api.getRecentPayments().then(r => setRecent(r.data.items || [])).catch(() => {});
  }, []);

  const course = courses[0];
  const price = course?.priceKes || settings?.offer?.priceKes || 700;
  const totalValue = settings?.offer?.totalValueKes || 80000;
  const openModal = () => setShowModal(true);

  return (
    <div className="gd-landing">
      <Hero settings={settings} />
      <OfferCard settings={settings} price={price} totalValue={totalValue} onBuy={openModal} />
      <LearnSection settings={settings} onBuy={openModal} price={price} />
      <TestimonialsSection testimonials={testimonials} onBuy={openModal} price={price} />
      <TrainerSection settings={settings} proof={proof} />
      <CourseContentSection settings={settings} course={course} onBuy={openModal} price={price} />
      <BonusesSection settings={settings} />
      <ValueStackSection settings={settings} price={price} onBuy={openModal} />
      <DecisionSection settings={settings} onBuy={openModal} price={price} />
      <FAQSection settings={settings} />
      <FooterSection contact={settings?.contact} />

      {showModal && course && <RegisterModal course={course} onClose={() => setShowModal(false)} />}
      <StickyCTA price={price} totalValue={totalValue} onBuy={openModal} />
      <RecentPaymentToast items={recent} />
    </div>
  );
}

function youtubeEmbed(url) {
  if (!url) return '';
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}

function Hero({ settings }) {
  const hero = settings?.hero || {};
  const headline = hero.headline || 'Learn Step by Step How to Get Massive Sales and Downlines for Your MLM Business';
  const highlights = ['Step by Step', 'Massive Sales'];
  const parts = [];
  let remaining = headline;
  highlights.forEach(hl => {
    const idx = remaining.indexOf(hl);
    if (idx >= 0) {
      if (idx > 0) parts.push({ text: remaining.slice(0, idx), hl: false });
      parts.push({ text: hl, hl: true });
      remaining = remaining.slice(idx + hl.length);
    }
  });
  if (remaining) parts.push({ text: remaining, hl: false });
  const finalParts = parts.length ? parts : [{ text: headline, hl: false }];

  return (
    <section className="gd-hero-outer">
      <div className="gd-content text-center">
        <span className="gd-badge-pill"><span className="gd-dot" />{hero.badge || 'VIDEO TRAINING FOR NETWORK MARKETERS'}</span>
        <h1 className="gd-hero-h1">
          {finalParts.map((p, i) => p.hl ? <span key={i} className="gd-hl">{p.text}</span> : <span key={i}>{p.text}</span>)}
        </h1>
        <p className="gd-hero-sub">{hero.subheadline || 'Using the internet and your mobile phone.'}</p>
        {hero.socialProofCount > 0 && (
          <div className="gd-proof-pill">
            <i className="bi bi-people" />
            <strong>{hero.socialProofCount.toLocaleString()}</strong>
            <span>network marketers have taken this training</span>
          </div>
        )}
        <div className="gd-video-caption">Watch the video below to see what the training covers.</div>
        {hero.videoUrl ? (
          <div className="gd-video-wrap">
            <iframe src={youtubeEmbed(hero.videoUrl)} title="Training video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
        ) : (
          <div className="gd-video-wrap gd-video-placeholder"><div><i className="bi bi-play-circle" style={{ fontSize: '4rem' }} /><div className="mt-3">Training video coming soon</div></div></div>
        )}
      </div>
    </section>
  );
}

function OfferCard({ settings, price, totalValue, onBuy }) {
  const offer = settings?.offer || {};
  return (
    <section className="gd-offer-outer">
      <div className="gd-offer-card">
        <div className="gd-offer-value">Total value inside: <del>KES {totalValue.toLocaleString()}</del></div>
        <div className="gd-offer-label">Your price today</div>
        <button className="gd-cta-btn gd-cta-btn-lg gd-cta-glow" onClick={onBuy}>Get This Training — KES {price}</button>
        <div className="gd-trust-row">
          <span><i className="bi bi-lightning-charge" /> {offer.badge1 || 'Course access after payment'}</span>
          <span><i className="bi bi-phone" /> {offer.badge2 || 'Watch on any phone'}</span>
          <span><i className="bi bi-shield-check" /> {offer.badge3 || 'Pay once, never again'}</span>
        </div>
      </div>
    </section>
  );
}

function LearnSection({ settings, onBuy, price }) {
  const cards = settings?.learnCards?.length ? settings.learnCards : FALLBACK_LEARN;
  return (
    <section className="gd-sheet gd-sheet-light">
      <div className="gd-content">
        <span className="gd-section-pill">WHAT YOU WILL LEARN</span>
        <h2 className="gd-h2">Everything This Training Covers</h2>
        <p className="gd-h2-sub">Practical skills you can start using immediately. No laptop needed. No prior experience required</p>
        <div className="gd-learn-stack">
          {cards.map((c, i) => (
            <div className="gd-learn-card" key={i}>
              <div className="gd-learn-icon"><i className={`bi bi-${c.icon || 'check2-circle'}`} /></div>
              <div className="gd-learn-text">How to <strong>{c.head}</strong>, {c.tail}</div>
            </div>
          ))}
        </div>
        <div className="gd-center-cta"><button className="gd-cta-btn gd-cta-btn-lg" onClick={onBuy}>Get This Training — KES {price}</button></div>
      </div>
    </section>
  );
}

function TestimonialsSection({ testimonials, onBuy, price }) {
  const videos = testimonials.filter(t => t.type === 'video' || t.videoUrl);
  const images = testimonials.filter(t => t.imageUrl && !t.videoUrl);

  return (
    <section className="gd-sheet gd-sheet-gray">
      <div className="gd-content">
        <span className="gd-section-pill">TESTIMONIALS</span>
        <h2 className="gd-h2">Testimonials from the Golden Dreamers Course</h2>
        <p className="gd-h2-sub">Messages and feedback from people who have interacted with the training and the work.</p>

        {videos.map(v => (
          <div className="gd-testi-video-card" key={v._id}>
            <div className="gd-testi-video-frame">
              <iframe src={youtubeEmbed(v.videoUrl)} title={v.name || 'Testimonial'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
            </div>
            <div className="gd-testi-caption-bar"><span className="gd-green-dot" />{v.caption || 'Video testimonial'}</div>
          </div>
        ))}

        {images.length > 0 && (
          <div className="gd-masonry-flex">
            {[0, 1].map(colIdx => (
              <div key={colIdx} className="gd-masonry-col">
                {images.filter((_, i) => i % 2 === colIdx).map(img => (
                  <div className="gd-testi-image-card" key={img._id}>
                    <img src={img.imageUrl} alt={img.caption || 'Testimonial'} loading="lazy" />
                    <div className="gd-testi-caption-bar"><span className="gd-green-dot" />{img.caption || 'Course feedback'}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {testimonials.length === 0 && (
          <div className="gd-testi-empty">
            <i className="bi bi-chat-quote" style={{ fontSize: '2rem', color: '#F97316' }} />
            <p>Real feedback from our members will appear here as they come in.</p>
          </div>
        )}

        <div className="gd-center-cta"><button className="gd-cta-btn gd-cta-btn-lg" onClick={onBuy}>Get This Training — KES {price}</button></div>
      </div>
    </section>
  );
}

function TrainerSection({ settings, proof }) {
  const t = settings?.trainer || {};
  const bio = t.bio?.length ? t.bio : [];
  const proofImages = proof.filter(p => p.imageUrl);
  const proofVideos = proof.filter(p => p.videoUrl);
  const dividerText = t.calloutTitle || 'WHAT PEOPLE ARE SAYING';

  return (
    <>
      <section className="gd-sheet gd-sheet-white">
        <div className="gd-content">
          <span className="gd-section-pill">{t.pill || 'YOUR TRAINER'}</span>
          <h2 className="gd-h2">{t.heading || 'Meet Paul Barasa'}</h2>
          <div className="gd-trainer-row">
            <div className="gd-trainer-photo">
              {t.photoUrl ? <img src={t.photoUrl} alt={t.name || 'Trainer'} /> : (
                <><i className="bi bi-person-badge" style={{ fontSize: '4rem', color: '#F97316' }} /><div>{t.name || 'Paul Barasa'}</div></>
              )}
            </div>
            <div className="gd-trainer-bio">
              <p><strong>My name is {t.name || 'Paul Barasa'}.</strong></p>
              {bio.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
        </div>
      </section>

      <section className="gd-sheet gd-sheet-white gd-sheet-tight">
        <div className="gd-content">
          {proofImages.length > 0 && (
            <>
              <div className="gd-divider-text">{dividerText}</div>
              <div className="gd-proof-masonry-flex">
                {[0, 1, 2].map(colIdx => (
                  <div key={colIdx} className="gd-masonry-col">
                    {proofImages.filter((_, i) => i % 3 === colIdx).map(p => (
                      <div key={p._id} className={`gd-proof-card border-${p.borderColor || 'none'}`}>
                        <img src={p.imageUrl} alt={p.caption || 'Proof'} loading="lazy" />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </>
          )}

          {proofVideos.length > 0 && (
            <>
              <div className="gd-divider-text">{dividerText}</div>
              <div className="gd-proof-videos-3">
                {proofVideos.map(v => (
                  <div key={v._id} className="gd-proof-video-card">
                    <div className="gd-testi-video-frame">
                      <iframe src={youtubeEmbed(v.videoUrl)} title={v.name || 'Testimonial'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                    </div>
                    <div className="gd-proof-video-caption">{v.caption || dividerText}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="gd-callout">
            {(t.callout || []).map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>
      </section>
    </>
  );
}

function CourseContentSection({ settings, course, onBuy, price }) {
  const cc = settings?.courseContent || {};
  const modules = cc.modules?.length ? cc.modules : [];
  return (
    <section className="gd-sheet gd-sheet-gray">
      <div className="gd-content">
        <span className="gd-section-pill">{cc.pill || 'COURSE CONTENT'}</span>
        <h2 className="gd-h2">{cc.heading || 'Everything Inside The Training'}</h2>
        <p className="gd-h2-sub">{cc.sub || 'Ten practical video modules. Watch everything on your phone at your own pace.'}</p>
        {cc.mockupUrl ? (
          <div className="gd-mockup-wrap"><div className="gd-mockup-inner"><img src={cc.mockupUrl} alt="Course mockup" style={{ maxWidth: '100%', borderRadius: 12 }} /></div></div>
        ) : (
          <div className="gd-mockup-wrap">
            <div className="gd-mockup-css">
              <div className="gd-mockup-laptop">
                <div className="gd-mockup-screen">
                  <div className="gd-mockup-cover">
                    <div className="gd-mockup-cover-title">{cc.heading || 'Everything Inside The Training'}</div>
                    <div className="gd-mockup-cover-by">Golden Dreamers</div>
                  </div>
                </div>
                <div className="gd-mockup-laptop-base" />
              </div>
              <div className="gd-mockup-phone">
                <div className="gd-mockup-phone-screen">
                  <div className="gd-mockup-cover-title">Golden Dreamers</div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div className="gd-modules-stack">
          {modules.map((m) => (
            <div className="gd-module-card" key={m.n || m._id || m.title}>
              <div className="gd-module-num">{m.n}</div>
              <div className="gd-module-body">
                <div className="gd-module-title">{m.title}</div>
                {m.desc && <div className="gd-module-desc">{m.desc}</div>}
              </div>
            </div>
          ))}
        </div>
        <div className="gd-center-cta"><button className="gd-cta-btn gd-cta-btn-lg" onClick={onBuy}>Get This Training — KES {price}</button></div>
      </div>
    </section>
  );
}

function BonusesSection({ settings }) {
  const b = settings?.bonuses || {};
  const items = b.items || [];
  return (
    <section className="gd-sheet gd-sheet-white">
      <div className="gd-content">
        <span className="gd-section-pill">{b.pill || 'INCLUDED FREE'}</span>
        <h2 className="gd-h2">{b.heading || 'You Also Get These Bonuses'}</h2>
        <p className="gd-h2-sub">{b.sub || 'Every one of these comes with your access at no extra charge.'}</p>
        <div className="gd-bonuses-stack">
          {items.map((item, i) => (
            <div className="gd-bonus-card" key={i}>
              <div className="gd-bonus-icon"><i className={`bi bi-${item.icon || 'star'}`} /></div>
              <div className="gd-bonus-body">
                <div className="gd-bonus-title">{item.title}</div>
                {item.imageUrl && <div className="gd-bonus-screenshot"><img src={item.imageUrl} alt={item.title} style={{ maxWidth: '100%', borderRadius: 12 }} /></div>}
                <div className="gd-bonus-desc">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ValueStackSection({ settings, price, onBuy }) {
  const v = settings?.valueStack || {};
  return (
    <section className="gd-value-outer">
      <div className="gd-content text-center">
        <span className="gd-dark-pill">{v.pill || 'WHAT YOU ARE GETTING'}</span>
        <h2 className="gd-h2-white">{v.heading || 'Here Is Everything Included'}</h2>
        <p className="gd-h2-sub-white">{v.sub || 'All of this for a one-time payment. No renewals. No hidden charges. Access never expires.'}</p>
        <div className="gd-value-card">
          <div className="gd-value-top">
            <div className="gd-value-top-label">TOTAL VALUE OF EVERYTHING INSIDE</div>
            <div className="gd-value-top-amount">KES {(v.totalValueKes || 80000).toLocaleString()}</div>
          </div>
          <div className="gd-value-list">
            {(v.items || []).map((it, i) => (
              <div className="gd-value-item" key={i}>
                <i className="bi bi-check-circle-fill gd-check-green" />
                <span className="gd-value-text">{it.label}</span>
                <span className="gd-value-price">KES {(it.price || 0).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="gd-value-bottom">
            <div className="gd-value-today">YOUR PRICE TODAY</div>
            <div className="gd-value-big">KES {v.priceKes || price}</div>
            <div className="gd-value-tag">{v.tagline || 'Less than two plates of food. Pay once. Access for life.'}</div>
          </div>
        </div>
        <div className="gd-center-cta" style={{ marginTop: 48 }}><button className="gd-cta-btn gd-cta-btn-lg" onClick={onBuy}>Get This Training — KES {price}</button></div>
      </div>
    </section>
  );
}

function DecisionSection({ settings, onBuy, price }) {
  const d = settings?.decision || {};
  return (
    <section className="gd-sheet gd-sheet-white gd-decision">
      <div className="gd-content gd-decision-content">
        {(d.intro || []).map((p, i) => <p key={i}>{p}</p>)}
        <div className="gd-callout-inline">
          {(d.bullets || []).map((b, i) => <p key={i}><strong>{b}</strong></p>)}
        </div>
        {(d.after || []).map((p, i) => <p key={i} className="gd-center">{p}</p>)}
        <div className="gd-decision-big">{d.bigText || 'Decision.'}</div>
        {(d.closing || []).map((p, i) => <p key={i} className="gd-center">{p}</p>)}
        <p className="gd-center gd-muted">{d.signature || 'Paul Barasa'}</p>
        <div className="gd-center-cta"><button className="gd-cta-btn gd-cta-btn-lg gd-cta-glow" onClick={onBuy}>Get This Training — KES {price}</button></div>
      </div>
    </section>
  );
}

function FAQSection({ settings }) {
  const [open, setOpen] = useState(0);
  const faqs = settings?.faqs || [];
  return (
    <section className="gd-sheet gd-sheet-gray">
      <div className="gd-content">
        <span className="gd-section-pill">QUESTIONS</span>
        <h2 className="gd-h2">Frequently Asked Questions</h2>
        <div className="gd-faq-stack">
          {faqs.map((f, i) => (
            <div className={`gd-faq-card ${open === i ? 'open' : ''}`} key={i}>
              <button className="gd-faq-q" onClick={() => setOpen(open === i ? -1 : i)}>
                <span>{f.q}</span>
                <i className={`bi bi-chevron-${open === i ? 'up' : 'down'}`} />
              </button>
              {open === i && <div className="gd-faq-a">{f.a}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FooterSection({ contact }) {
  const wa = (contact?.whatsapp || '254708956451').replace(/\D/g, '');
  return (
    <footer className="gd-footer-outer">
      <div className="gd-content text-center">
        <div className="gd-footer-brand">GOLDEN DREAMERS</div>
        {wa && (
          <div style={{ marginBottom: 16 }}>
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" style={{ color: '#F97316', textDecoration: 'none', fontSize: '0.92rem', fontWeight: 600 }}>
              <i className="bi bi-whatsapp" style={{ marginRight: 6 }} />Chat with Paul on WhatsApp
            </a>
          </div>
        )}
        <p className="gd-footer-legal">This site is not a part of the Facebook website or Facebook Inc. Additionally, this site is not endorsed by Facebook in any way. FACEBOOK is a trademark of FACEBOOK, Inc.</p>
        <p className="gd-footer-copy">Copyright © Golden Dreamers {new Date().getFullYear()} | All Rights Reserved &nbsp;<span className="gd-footer-sep">Terms of Use</span> | <span className="gd-footer-sep">Privacy Policy</span></p>
      </div>
    </footer>
  );
}
