// ui.js — Dynamic DOM rendering, transitions, modals, live comparison

window.UI = (function () {
  let confirmatoryAnswered = false;

  // ── Render quiz step ──────────────────────────────────────────────────────
  function renderStep(step, progress, answers) {
    const app = document.getElementById('app');
    const pct = Math.round(((progress.current - 1) / progress.total) * 100);

    let optionsHtml = '';
    if (step.type === 'choice-grid' || step.type === 'choice-row') {
      const gridClass = step.type === 'choice-grid' ? 'opts-grid' : 'opts-row';
      optionsHtml = `<div class="${gridClass}">` +
        step.options.map(opt => `
          <button class="opt-btn" data-value="${opt.value}" id="opt-${opt.value.replace(/\s+/g,'-')}" onclick="UI.selectOption('${step.id}','${opt.value}',this)">
            <span class="opt-icon">${opt.icon}</span>
            <span class="opt-label">${opt.label}</span>
          </button>`).join('') + `</div>`;
    } else if (step.type === 'multi-choice') {
      const selected = answers[step.save_as] || [];
      optionsHtml = `<div class="opts-grid">` +
        step.options.map(opt => {
          const isSel = selected.includes(opt.value) ? 'selected' : '';
          return `<button class="opt-btn ${isSel}" data-value="${opt.value}" id="opt-${opt.value.replace(/\s+/g,'-')}" onclick="UI.toggleMulti('${step.id}','${opt.value}',this,${step.max_select})">
            <span class="opt-icon">${opt.icon}</span>
            <span class="opt-label">${opt.label}</span>
          </button>`;
        }).join('') + `</div>
        <button class="btn-next" id="btn-multi-next" onclick="UI.submitMulti('${step.id}')">Continue →</button>`;
    } else if (step.type === 'text-input') {
      optionsHtml = `
        <div class="text-input-wrap">
          <input type="text" id="text-answer" class="quiz-input" placeholder="${step.placeholder}" 
            onkeydown="if(event.key==='Enter')UI.submitText('${step.id}')"
            list="city-list" autocomplete="off"/>
          <datalist id="city-list">
            ${Object.values(window.WAREHOUSE_ZONES).flatMap(z=>z.cities).map(c=>`<option value="${c}">`).join('')}
          </datalist>
          <button class="btn-next" onclick="UI.submitText('${step.id}')">Continue →</button>
        </div>`;
    }

    app.innerHTML = `
      <div class="quiz-shell" id="quiz-shell">
        <div class="progress-bar-wrap">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>
        <p class="progress-label">Step ${progress.current} of ${progress.total}</p>
        <div class="quiz-card fade-in">
          <h2 class="quiz-question">${step.question}</h2>
          <p class="quiz-subtitle">${step.subtitle || ''}</p>
          ${optionsHtml}
          ${progress.current > 1 ? `<button class="btn-back" onclick="UI.goBack()">← Back</button>` : ''}
        </div>
      </div>`;
  }

  // ── Confirmatory question ─────────────────────────────────────────────────
  function renderConfirmatory(answers) {
    const app = document.getElementById('app');
    const confirmText = window.Recommender.buildConfirmatory(answers);
    const userZone = window.Recommender.getCityZone(answers.city);
    const zoneLabel = userZone ? window.WAREHOUSE_ZONES[userZone].label : 'Not recognized';

    app.innerHTML = `
      <div class="quiz-shell confirmatory fade-in" id="quiz-shell">
        <div class="quiz-card confirm-card">
          <div class="confirm-badge">🔍 One moment!</div>
          <h2 class="quiz-question">${confirmText}</h2>
          <div class="confirm-summary">
            ${answers.category ? `<div class="confirm-chip">🛍️ <strong>${answers.category}</strong></div>` : ''}
            ${answers.hair_type && answers.hair_type!=='none' ? `<div class="confirm-chip">💇 <strong>${answers.hair_type} hair</strong></div>` : ''}
            ${answers.skin_type && answers.skin_type!=='none' ? `<div class="confirm-chip">🌸 <strong>${answers.skin_type} skin</strong></div>` : ''}
            ${(answers.concerns||[]).map(c=>`<div class="confirm-chip">✦ <strong>${c}</strong></div>`).join('')}
            ${answers.city ? `<div class="confirm-chip">📍 <strong>${answers.city}</strong> (${zoneLabel})</div>` : ''}
            ${answers.budget ? `<div class="confirm-chip">💰 <strong>${{under15:'Under ₹1,500','15to35':'₹1,500–₹3,000',over35:'₹3,000+'}[answers.budget]}</strong></div>` : ''}
          </div>
          <div class="confirm-actions">
            <button class="btn-confirm yes" onclick="UI.confirmYes()">Yes, show my products ✓</button>
            <button class="btn-confirm no"  onclick="UI.confirmNo()">No, let me re-answer</button>
          </div>
        </div>
      </div>`;
  }

  // ── Results page ──────────────────────────────────────────────────────────
  function renderResults(results, answers) {
    const app = document.getElementById('app');
    if (results.length === 0) {
      app.innerHTML = `
        <div class="results-shell">
          <div class="no-results">
            <div class="no-results-icon">😔</div>
            <h2>No perfect matches found</h2>
            <p>Try broadening your preferences or selecting "All" category.</p>
            <button class="btn-next" onclick="UI.restartQuiz()">Retake Quiz</button>
          </div>
        </div>`;
      return;
    }

    const top = results[0];
    const rest = results.slice(1);

    app.innerHTML = `
      <div class="results-shell">
        <div class="results-header">
          <h1>Your Personalized Picks ✨</h1>
          <p>${results.length} products matched your profile</p>
          <div class="results-controls">
            <input type="text" id="search-bar" class="search-bar" placeholder="🔍 Search products..." oninput="UI.liveSearch(this.value)"/>
            <button class="btn-retake" onclick="UI.restartQuiz()">↩ Retake Quiz</button>
          </div>
        </div>

        <div class="top-pick-label">⭐ Top Pick for You</div>
        <div class="top-pick-card" id="card-${top.product.id}" onclick="UI.openModal('${top.product.id}')">
          <div class="top-pick-inner">
            <div class="top-pick-badge">Best Match</div>
            <div class="product-emoji">${getCategoryEmoji(top.product.category)}</div>
            <div class="top-pick-info">
              <span class="product-category-pill">${top.product.category}</span>
              <h2>${top.product.title}</h2>
              <p class="product-brand">${top.product.brand}</p>
              <div class="product-meta">
                <span class="product-rating">★ ${top.product.avg_rating} <span class="rating-count">(${top.product.rating_count.toLocaleString()})</span></span>
                <span class="product-price">₹${Math.round(top.product.price * 83)}</span>
              </div>
              <div class="match-reasons">${top.reasons.map(r=>`<span class="reason-tag">${r}</span>`).join('')}</div>
              ${top.warnings.map(w=>`<span class="warning-tag">${w}</span>`).join('')}
            </div>
          </div>
        </div>

        <div class="other-picks-label">More Recommendations</div>
        <div class="products-grid" id="products-grid">
          ${rest.map(r => renderProductCard(r)).join('')}
        </div>
        <div id="all-results-store" style="display:none;" data-results='${JSON.stringify(results.map(r=>r.product.id))}'></div>
      </div>`;

    // Store results globally for search
    window._currentResults = results;
  }

  function renderProductCard(r) {
    const { product, reasons, warnings } = r;
    return `
      <div class="product-card fade-in" id="card-${product.id}" onclick="UI.openModal('${product.id}')">
        <div class="product-emoji-sm">${getCategoryEmoji(product.category)}</div>
        <span class="product-category-pill">${product.category}</span>
        <h3>${product.title}</h3>
        <p class="product-brand">${product.brand}</p>
        <div class="product-meta">
          <span class="product-rating">★ ${product.avg_rating}</span>
          <span class="product-price">₹${Math.round(product.price * 83)}</span>
        </div>
        <div class="match-reasons compact">${reasons.slice(0,2).map(r=>`<span class="reason-tag">${r}</span>`).join('')}</div>
      </div>`;
  }

  // ── Product modal ─────────────────────────────────────────────────────────
  function openModal(productId) {
    const resultObj = (window._currentResults || []).find(r => r.product.id === productId);
    if (!resultObj) return;
    const { product, reasons, warnings } = resultObj;
    const reviews = (window.REVIEWS || []).filter(r => r.product_id === productId).slice(0, 3);

    const stars = n => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));

    const modal = document.createElement('div');
    modal.className = 'modal-overlay fade-in';
    modal.id = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-card">
        <button class="modal-close" onclick="UI.closeModal()">✕</button>
        <div class="modal-header">
          <div class="modal-emoji">${getCategoryEmoji(product.category)}</div>
          <div>
            <span class="product-category-pill">${product.category}</span>
            <h2>${product.title}</h2>
            <p class="product-brand">${product.brand}</p>
            <div class="product-meta">
              <span class="product-rating">★ ${product.avg_rating} (${product.rating_count.toLocaleString()} reviews)</span>
              <span class="product-price large">₹${Math.round(product.price * 83)}</span>
            </div>
          </div>
        </div>
        <div class="modal-body">
          <p class="modal-description">${product.description}</p>
          <div class="modal-section">
            <h4>Why it matched you</h4>
            <div class="match-reasons">${reasons.map(r=>`<span class="reason-tag">${r}</span>`).join('')}${warnings.map(w=>`<span class="warning-tag">${w}</span>`).join('')}</div>
          </div>
          <div class="modal-section">
            <h4>Key Ingredients</h4>
            <div class="ingredient-list">${product.ingredients.map(i=>`<span class="ingredient-chip">${i}</span>`).join('')}</div>
          </div>
          ${reviews.length > 0 ? `
          <div class="modal-section">
            <h4>Customer Reviews</h4>
            ${reviews.map(r=>`
              <div class="review-item">
                <div class="review-header">
                  <span class="review-stars">${stars(r.rating)}</span>
                  <span class="review-title">${r.title}</span>
                  ${r.verified?'<span class="verified-badge">✓ Verified</span>':''}
                </div>
                <p class="review-text">${r.text}</p>
                ${r.hair_type?`<span class="review-tag">Hair: ${r.hair_type}</span>`:''}
                ${r.skin_type?`<span class="review-tag">Skin: ${r.skin_type}</span>`:''}
              </div>`).join('')}
          </div>` : ''}
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  }

  function closeModal() {
    const m = document.getElementById('modal-overlay');
    if (m) m.remove();
  }

  // ── Live search ───────────────────────────────────────────────────────────
  function liveSearch(query) {
    if (!window._currentResults) return;
    const q = query.toLowerCase().trim();
    const all = window._currentResults;
    const filtered = q ? all.filter(r =>
      r.product.title.toLowerCase().includes(q) ||
      r.product.brand.toLowerCase().includes(q) ||
      r.product.category.toLowerCase().includes(q) ||
      r.product.tags.some(t => t.includes(q)) ||
      r.product.concerns.some(c => c.includes(q))
    ) : all;

    const grid = document.getElementById('products-grid');
    if (grid) grid.innerHTML = filtered.slice(1).map(r => renderProductCard(r)).join('');
  }

  // ── Interaction handlers ──────────────────────────────────────────────────
  function selectOption(stepId, value, btn) {
    Quiz.answerStep(value);
    btn.classList.add('selected');
    setTimeout(() => {
      const hasMore = Quiz.next();
      if (hasMore) {
        const step = Quiz.getCurrentStep();
        renderStep(step, Quiz.getProgress(), Quiz.getAnswers());
      } else {
        renderConfirmatory(Quiz.getAnswers());
      }
    }, 220);
  }

  function toggleMulti(stepId, value, btn, maxSelect) {
    const current = Quiz.getAnswers()[Quiz.getCurrentStep().save_as] || [];
    const idx = current.indexOf(value);
    if (idx > -1) {
      current.splice(idx, 1);
      btn.classList.remove('selected');
    } else {
      if (current.length >= maxSelect) { shakeEl(btn); return; }
      current.push(value);
      btn.classList.add('selected');
    }
    Quiz.answerStep(current);
  }

  function submitMulti(stepId) {
    const hasMore = Quiz.next();
    if (hasMore) {
      renderStep(Quiz.getCurrentStep(), Quiz.getProgress(), Quiz.getAnswers());
    } else {
      renderConfirmatory(Quiz.getAnswers());
    }
  }

  function submitText(stepId) {
    const val = document.getElementById('text-answer').value.trim();
    Quiz.answerStep(val || '');
    const hasMore = Quiz.next();
    if (hasMore) {
      renderStep(Quiz.getCurrentStep(), Quiz.getProgress(), Quiz.getAnswers());
    } else {
      renderConfirmatory(Quiz.getAnswers());
    }
  }

  function goBack() {
    Quiz.prev();
    renderStep(Quiz.getCurrentStep(), Quiz.getProgress(), Quiz.getAnswers());
  }

  function confirmYes() {
    const answers = Quiz.getAnswers();
    const results = window.Recommender.runRecommender(answers);
    renderResults(results, answers);
  }

  function confirmNo() {
    Quiz.reset();
    const step = Quiz.getCurrentStep();
    renderStep(step, Quiz.getProgress(), Quiz.getAnswers());
  }

  function restartQuiz() {
    Quiz.reset();
    const step = Quiz.getCurrentStep();
    renderStep(step, Quiz.getProgress(), Quiz.getAnswers());
  }

  // ── Landing page ──────────────────────────────────────────────────────────
  function renderLanding() {
    // Pick top 3 products for teasers
    const teasers = [...(window.PRODUCTS || [])]
      .sort((a,b) => (b.avg_rating * Math.log(b.rating_count+1)) - (a.avg_rating * Math.log(a.rating_count+1)))
      .slice(0, 3);

    const catEmojis = { "Shampoo":"🧴","Conditioner":"💧","Hair Mask":"🌿","Hair Serum":"✨","Face Moisturizer":"🌸","Face Serum":"💎","Face Wash":"🫧","Sunscreen":"☀️","Body Lotion":"🤍","Lip Care":"💋","Eye Care":"👁️","Toner":"🌊" };
    const allCats = (window.CATEGORIES || []).filter(c => c !== 'All');

    document.getElementById('app').innerHTML = `
      <div class="landing fade-in">

        <!-- Animated background blobs -->
        <div class="blob blob-1"></div>
        <div class="blob blob-2"></div>
        <div class="blob blob-3"></div>

        <!-- ── HERO ── -->
        <div class="landing-content">
          <div class="brand-badge">✦ Smart Beauty Intelligence</div>
          <h1 class="landing-title">Find Products <span class="gradient-text">Made For You</span></h1>
          <p class="landing-sub">Answer 6 quick questions. We cross-reference thousands of real reviews to filter out products that don't work for your hair or skin type — and surface the ones that do.</p>
          <div class="landing-params">
            <div class="param-chip">💇 Hair &amp; Skin Type</div>
            <div class="param-chip">📍 Location Availability</div>
            <div class="param-chip">🎯 Your Concerns</div>
          </div>
          <button class="btn-start" id="btn-start" onclick="UI.startQuiz()">Find My Products →</button>
          <p class="landing-footnote">Powered by Amazon Beauty Reviews '23 data signals</p>
        </div>

        <!-- ── STATS BAR ── -->
        <div class="stats-bar">
          <div class="stat-item"><span class="stat-num">700K+</span><span class="stat-label">Reviews Analysed</span></div>
          <div class="stat-divider"></div>
          <div class="stat-item"><span class="stat-num">${(window.PRODUCTS||[]).length}</span><span class="stat-label">Products</span></div>
          <div class="stat-divider"></div>
          <div class="stat-item"><span class="stat-num">${allCats.length}</span><span class="stat-label">Categories</span></div>
          <div class="stat-divider"></div>
          <div class="stat-item"><span class="stat-num">5</span><span class="stat-label">Delivery Zones</span></div>
          <div class="stat-divider"></div>
          <div class="stat-item"><span class="stat-num">3</span><span class="stat-label">Smart Filters</span></div>
        </div>

        <!-- ── HOW IT WORKS ── -->
        <div class="how-section">
          <div class="section-label">How It Works</div>
          <h2 class="section-title">Three signals. One perfect match.</h2>
          <div class="how-steps">
            <div class="how-step">
              <div class="step-icon-wrap"><span class="step-icon">💇</span></div>
              <div class="step-num">01</div>
              <h3>Hair &amp; Skin Type</h3>
              <p>We hard-filter products that real verified buyers with your hair or skin type rated poorly — so you never see mismatches.</p>
            </div>
            <div class="how-connector">→</div>
            <div class="how-step">
              <div class="step-icon-wrap"><span class="step-icon">📍</span></div>
              <div class="step-num">02</div>
              <h3>Location Proximity</h3>
              <p>Your city is mapped to a warehouse zone. Products stocked near you are scored higher for faster delivery and local availability.</p>
            </div>
            <div class="how-connector">→</div>
            <div class="how-step">
              <div class="step-icon-wrap"><span class="step-icon">🎯</span></div>
              <div class="step-num">03</div>
              <h3>Your Concerns</h3>
              <p>Pick up to 3 specific concerns — frizz, acne, dark spots, etc. Products are ranked by how many they address from ingredients + reviews.</p>
            </div>
          </div>
        </div>

        <!-- ── CATEGORY GRID ── -->
        <div class="cat-section">
          <div class="section-label">Browse by Category</div>
          <h2 class="section-title">What are you shopping for?</h2>
          <div class="cat-scroll">
            ${allCats.map(cat => `
              <button class="cat-pill" onclick="UI.quickCategory('${cat}')">
                <span class="cat-pill-icon">${catEmojis[cat] || '🛍️'}</span>
                <span>${cat}</span>
              </button>`).join('')}
          </div>
        </div>

        <!-- ── TOP-RATED TEASERS ── -->
        <div class="teasers-section">
          <div class="section-label">Top Rated Right Now</div>
          <h2 class="section-title">Crowd favourites across all types</h2>
          <div class="teasers-grid">
            ${teasers.map((p,i) => `
              <div class="teaser-card" style="animation-delay:${i*0.1}s">
                <div class="teaser-emoji">${catEmojis[p.category] || '🛍️'}</div>
                <span class="product-category-pill">${p.category}</span>
                <h3>${p.title}</h3>
                <p class="product-brand">${p.brand}</p>
                <div class="product-meta">
                  <span class="product-rating">★ ${p.avg_rating}</span>
                  <span class="rating-count">(${p.rating_count.toLocaleString()})</span>
                  <span class="product-price">₹${Math.round(p.price * 83)}</span>
                </div>
                <div class="teaser-tags">${(p.concerns||[]).slice(0,2).map(c=>`<span class="ingredient-chip">${c}</span>`).join('')}</div>
              </div>`).join('')}
          </div>
          <div style="text-align:center;margin-top:2rem;">
            <button class="btn-start" onclick="UI.startQuiz()">Get Your Personalised Picks →</button>
          </div>
        </div>

        <!-- ── FOOTER ── -->
        <div class="landing-footer">
          <p>Powered by <strong>Amazon Beauty Reviews '23</strong> · McAuley Lab, UCSD</p>
          <p>Built for smarter beauty decisions. No account needed.</p>
        </div>

      </div>`;
  }

  function quickCategory(cat) {
    Quiz.loadState();
    Quiz.reset();
    // Pre-answer the category step and advance to step 2
    Quiz.answerStep(cat);
    Quiz.next();
    renderStep(Quiz.getCurrentStep(), Quiz.getProgress(), Quiz.getAnswers());
  }

  function startQuiz() {
    Quiz.loadState();
    Quiz.reset();
    renderStep(Quiz.getCurrentStep(), Quiz.getProgress(), Quiz.getAnswers());
  }

  function shakeEl(el) {
    el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 500);
  }

  function getCategoryEmoji(cat) {
    const map = { "Shampoo":"🧴","Conditioner":"💧","Hair Mask":"🌿","Hair Serum":"✨","Face Moisturizer":"🌸","Face Serum":"💎","Face Wash":"🫧","Sunscreen":"☀️","Body Lotion":"🤍","Lip Care":"💋","Eye Care":"👁️","Toner":"🌊" };
    return map[cat] || "🛍️";
  }

  return { renderLanding, startQuiz, renderStep, renderConfirmatory, renderResults, openModal, closeModal, liveSearch, selectOption, toggleMulti, submitMulti, submitText, goBack, confirmYes, confirmNo, restartQuiz };
})();
