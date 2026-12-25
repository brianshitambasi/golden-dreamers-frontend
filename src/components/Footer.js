export default function Footer({ contact }) {
  return (
    <footer className="gd-footer">
      <div className="gd-container">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <div style={{ color: 'var(--gd-gold)', fontWeight: 800, letterSpacing: '0.04em', marginBottom: 6 }}>GOLDEN DREAMERS</div>
            <div>Professional network marketing training for Kenyan MLM teams.</div>
          </div>
          <div className="text-end">
            {contact?.whatsapp && (
              <div className="mb-2">
                <i className="bi bi-whatsapp" /> <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp Support</a>
              </div>
            )}
            {contact?.email && (
              <div><i className="bi bi-envelope" /> <a href={`mailto:${contact.email}`}>{contact.email}</a></div>
            )}
          </div>
        </div>
        <div className="text-center mt-4" style={{ color: 'var(--gd-subtle)', fontSize: '0.78rem' }}>
          © {new Date().getFullYear()} Golden Dreamers. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
