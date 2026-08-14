import React from 'react';
import { motion } from 'framer-motion';

const CATEGORIES = [
  { id: 'Shampoo', icon: '🧴' }, { id: 'Conditioner', icon: '💧' },
  { id: 'Hair Mask', icon: '🌿' }, { id: 'Hair Serum', icon: '✨' },
  { id: 'Face Moisturizer', icon: '🌸' }, { id: 'Face Serum', icon: '💎' },
  { id: 'Face Wash', icon: '🫧' }, { id: 'Sunscreen', icon: '☀️' },
  { id: 'Body Lotion', icon: '🤍' }, { id: 'Lip Care', icon: '💋' },
  { id: 'Eye Care', icon: '👁️' }, { id: 'Toner', icon: '🌊' }
];

export default function Landing({ onStart }) {
  return (
    <div className="landing-page active">
      <div className="blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>

      <header className="hero">
        <span className="badge">Smart Beauty Intelligence</span>
        <h1>Stop guessing.<br/>Start glowing.</h1>
        <p>A data-driven recommendation engine that matches exact products to your hair type, skin type, and location — instantly.</p>
        <button className="primary-btn" onClick={() => onStart(null)}>Get Your Personalised Picks →</button>
      </header>

      <div className="stats-bar">
        <div className="stat"><h2>700K+</h2><p>REVIEWS ANALYSED</p></div>
        <div className="stat"><h2>96</h2><p>PRODUCTS</p></div>
        <div className="stat"><h2>12</h2><p>CATEGORIES</p></div>
        <div className="stat"><h2>5</h2><p>DELIVERY ZONES</p></div>
        <div className="stat"><h2>3</h2><p>SMART FILTERS</p></div>
      </div>

      <section className="how-it-works-section">
        <div className="section-header">
          <span className="badge">HOW IT WORKS</span>
          <h2>Three signals. One perfect match.</h2>
        </div>
        <div className="cards">
          <div className="step-card">
            <div className="step-icon">💇‍♀️</div>
            <span className="step-num">01</span>
            <h3>Hair & Skin Type</h3>
            <p>We hard-filter products that real verified buyers with your hair or skin type rated poorly — so you never see mismatches.</p>
          </div>
          <div className="step-arw">→</div>
          <div className="step-card">
            <div className="step-icon">📍</div>
            <span className="step-num">02</span>
            <h3>Location Proximity</h3>
            <p>Your city is mapped to a warehouse zone. Products stocked near you are scored higher for faster delivery and local availability.</p>
          </div>
          <div className="step-arw">→</div>
          <div className="step-card">
            <div className="step-icon">🎯</div>
            <span className="step-num">03</span>
            <h3>Your Concerns</h3>
            <p>Pick up to 3 specific concerns — frizz, acne, dark spots, etc. Products are ranked by how many they address from ingredients + reviews.</p>
          </div>
        </div>
      </section>

      <section className="quick-category-section">
        <div className="section-header">
          <span className="badge">BROWSE BY CATEGORY</span>
          <h2>What are you shopping for?</h2>
        </div>
        <div className="category-pills">
          {CATEGORIES.map(c => (
            <button key={c.id} className="cat-pill" onClick={() => onStart(c.id)}>
              <span className="icon">{c.icon}</span>
              {c.id}
            </button>
          ))}
        </div>
      </section>

      <footer>
        <p>Glow Recommendation Engine © 2026. Built with raw dataset from McAuley Lab Amazon Reviews 2023.</p>
      </footer>
    </div>
  );
}
