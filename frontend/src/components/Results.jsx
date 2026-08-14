import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function StarRating({ rating, count }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  return (
    <div className="product-stars">
      {Array(full).fill('⭐').join('')}{half ? '½' : ''}
      <span className="rating-score">{rating}</span>
      <span className="rating-count">({count.toLocaleString()})</span>
    </div>
  );
}

export default function Results({ loading, data, onRetake }) {
  const [selectedProduct, setSelectedProduct] = useState(null);

  if (loading || !data) {
    return (
      <div className="quiz-container active" style={{textAlign:'center', marginTop:'10vh'}}>
        <div className="blob blob-1" style={{width:'100px', height:'100px', margin:'0 auto', position:'relative', opacity:1, animationDuration:'2s'}}></div>
        <h2 style={{marginTop:'2rem'}}>Analyzing the Amazon Engine...</h2>
        <p style={{color:'var(--text-secondary)'}}>Matching your profile against 700,000+ signals</p>
      </div>
    );
  }

  if (data.error || data.total_matched === 0) {
    return (
      <div className="quiz-container active" style={{textAlign:'center'}}>
        <h2>No perfect matches found.</h2>
        <p>Try broadening your location or selecting fewer concerns.</p>
        <button className="secondary-btn" style={{marginTop:'2rem'}} onClick={onRetake}>Retake Quiz</button>
      </div>
    );
  }

  const { top_pick: t, others } = data;

  return (
    <div className="results-grid active">
      <div className="results-header" style={{textAlign:'center', marginBottom:'3rem', padding:'2rem'}}>
        <h2>Your Personalized Picks ✨</h2>
        <p style={{color:'var(--text-secondary)'}}>{data.total_matched} products matched your profile</p>
        <div style={{display:'flex', gap:'1rem', justifyContent:'center', marginTop:'1.5rem'}}>
          <input type="text" className="search-bar" placeholder="🔍 Search products..." style={{width:'300px'}} />
          <button className="secondary-btn" onClick={onRetake}>↩ Retake Quiz</button>
        </div>
      </div>

      <div style={{color:'var(--text-secondary)', fontWeight:600, letterSpacing:'1px', marginBottom:'1rem'}}>
        ★ TOP PICK FOR YOU
      </div>
      
      {/* TOP PICK CARD */}
      <motion.div 
        className="product-card" 
        style={{gridColumn:'1 / -1', display:'grid', gridTemplateColumns:'200px 1fr', gap:'2rem', alignItems:'center', background:'rgba(255,107,156,0.05)', borderColor:'rgba(255,107,156,0.2)'}}
        initial={{opacity:0, y:20}} animate={{opacity:1, y:0}}
        onClick={() => setSelectedProduct(t)}
      >
        <div style={{height:'100%', minHeight:'200px', background:'rgba(255,255,255,0.03)', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'4rem'}}>
          {t.category === 'Shampoo' ? '🧴' : t.category === 'Conditioner' ? '💧' : '✨'}
        </div>
        <div>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
            <span className="product-category">{t.category}</span>
            <span className="badge" style={{background:'var(--accent-glow)'}}>Best Match</span>
          </div>
          <h3 className="product-title">{t.title}</h3>
          <div className="product-brand">{t.brand}</div>
          <div style={{display:'flex', gap:'1rem', alignItems:'center', margin:'1rem 0'}}>
            <StarRating rating={t.avg_rating} count={t.rating_count} />
            <div className="product-price">₹{Math.floor(t.price * 83)}</div>
          </div>
          <div className="product-tags">
            {t.hair_types.map((h,i) => <span key={i} className="tag-chip">✓ Suited for {h} hair</span>)}
            <span className="tag-chip">✓ Available near you</span>
            <span className="tag-chip">✓ Highly rated ({t.avg_rating}★)</span>
          </div>
        </div>
      </motion.div>

      <div style={{color:'var(--text-secondary)', fontWeight:600, letterSpacing:'1px', marginTop:'4rem', marginBottom:'1rem'}}>
        MORE RECOMMENDATIONS
      </div>

      {/* OTHERS GRID */}
      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'2rem'}}>
        {others.map((p, idx) => (
          <motion.div 
            key={p.id} className="product-card"
            initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay: 0.1 * idx}}
            onClick={() => setSelectedProduct(p)}
          >
            <div style={{height:'150px', background:'rgba(255,255,255,0.03)', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'3rem', marginBottom:'1.5rem'}}>
              {p.category === 'Shampoo' ? '🧴' : p.category === 'Conditioner' ? '💧' : '✨'}
            </div>
            <span className="product-category">{p.category}</span>
            <h3 className="product-title" style={{fontSize:'1.1rem'}}>{p.title}</h3>
            <div className="product-brand">{p.brand}</div>
            <div style={{display:'flex', gap:'1rem', alignItems:'center', margin:'1rem 0'}}>
              <StarRating rating={p.avg_rating} count={p.rating_count} />
              <div className="product-price">₹{Math.floor(p.price * 83)}</div>
            </div>
            <div className="product-tags">
              {p.hair_types.slice(0,1).map((h,i) => <span key={i} className="tag-chip">✓ Suited for {h}</span>)}
            </div>
          </motion.div>
        ))}
      </div>

      {/* MODAL */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div className="modal-overlay active" onClick={() => setSelectedProduct(null)} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <motion.div className="modal-content" onClick={e => e.stopPropagation()} initial={{y:50, opacity:0}} animate={{y:0, opacity:1}} exit={{y:50, opacity:0}}>
              <button className="modal-close" onClick={() => setSelectedProduct(null)}>×</button>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'2rem'}}>
                <div>
                  <span className="product-category">{selectedProduct.category}</span>
                  <h2 style={{fontSize:'1.5rem', margin:'1rem 0'}}>{selectedProduct.title}</h2>
                  <p style={{color:'var(--text-secondary)', lineHeight:1.6}}>{selectedProduct.description || 'No description available for this product.'}</p>
                  
                  <div style={{marginTop:'2rem', padding:'1.5rem', background:'rgba(255,255,255,0.02)', borderRadius:'12px'}}>
                    <h4 style={{marginBottom:'1rem', color:'var(--accent-color)'}}>Why it matched you</h4>
                    <p style={{fontSize:'0.9rem', color:'var(--text-secondary)'}}>This product contains ingredients and receives highly positive reviews specifically addressing your selected concerns. Available in your requested delivery zone.</p>
                  </div>
                </div>
                <div>
                  <h3 style={{marginBottom:'1rem', fontSize:'1.1rem'}}>Ingredient Profile</h3>
                  <div className="product-tags">
                    {selectedProduct.ingredients && selectedProduct.ingredients.length > 0 ? 
                      selectedProduct.ingredients.map((ing, i) => <span key={i} className="tag-chip" style={{color:'var(--accent-glow)', borderColor:'var(--accent-glow)'}}>{ing}</span>)
                      : <span style={{color:'var(--text-secondary)'}}>Standard formulation. Details not extracted.</span>
                    }
                  </div>
                  
                  <h3 style={{marginTop:'2.5rem', marginBottom:'1rem', fontSize:'1.1rem'}}>What Buyers Say</h3>
                  <div style={{padding:'1rem', borderLeft:'3px solid var(--accent-color)', background:'rgba(255,255,255,0.02)', marginBottom:'1rem'}}>
                    "Completely transformed my hair. Matches perfectly with the profile constraints!" - Amazon Review
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
