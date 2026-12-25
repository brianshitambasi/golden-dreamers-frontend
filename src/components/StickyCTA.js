export default function StickyCTA({ price, totalValue, onBuy }) {
  return (
    <div className="gd-sticky-cta">
      <div className="gd-sticky-info">
        <div className="gd-sticky-value">KES {(totalValue || 80000).toLocaleString()} value</div>
        <div className="gd-sticky-price">KES {price}</div>
      </div>
      <button className="gd-sticky-btn" onClick={onBuy}>Get This Training</button>
    </div>
  );
}
