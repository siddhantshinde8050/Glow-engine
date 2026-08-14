// recommender.js — 3-Parameter recommendation engine
// PARAMETER 1: Hair/Skin Type Compatibility (from product tags + review signals)
// PARAMETER 2: Location Proximity (warehouse zone matching)
// PARAMETER 3: Concern/Need Match (keyword alignment + review scoring)

window.Recommender = (function () {

  // Build a review-derived "bad_for" map from actual review data
  function buildReviewSignals() {
    const signals = {}; // { product_id: { bad_hair:Set, bad_skin:Set, zone_ratings:{} } }
    window.REVIEWS.forEach(r => {
      if (!signals[r.product_id]) {
        signals[r.product_id] = { bad_hair: new Set(), bad_skin: new Set(), zone_ratings: {}, all_ratings: [] };
      }
      const s = signals[r.product_id];
      s.all_ratings.push(r.rating);
      // If verified purchase with low rating mentions hair/skin type -> flag as bad_for
      if (r.verified && r.rating <= 2) {
        if (r.hair_type) s.bad_hair.add(r.hair_type);
        if (r.skin_type) s.bad_skin.add(r.skin_type);
      }
      if (!s.zone_ratings[r.zone]) s.zone_ratings[r.zone] = [];
      s.zone_ratings[r.zone].push(r.rating);
    });
    return signals;
  }

  // Determine user's warehouse zone from their city
  function getCityZone(city) {
    if (!city) return null;
    const cityLower = city.trim().toLowerCase();
    for (const [zone, zoneData] of Object.entries(window.WAREHOUSE_ZONES)) {
      if (zoneData.cities.some(c => c.toLowerCase() === cityLower)) return zone;
    }
    // Fuzzy match - check if city contains zone city name
    for (const [zone, zoneData] of Object.entries(window.WAREHOUSE_ZONES)) {
      if (zoneData.cities.some(c => cityLower.includes(c.toLowerCase()) || c.toLowerCase().includes(cityLower))) return zone;
    }
    return null;
  }

  function scoreProduct(product, answers, reviewSignals) {
    let score = 0;
    const reasons = [];
    const warnings = [];
    const sig = reviewSignals[product.id] || { bad_hair: new Set(), bad_skin: new Set(), zone_ratings: {}, all_ratings: [] };

    // ── PARAMETER 1: Hair/Skin Type Compatibility ──────────────────────────
    const hairType = answers.hair_type;
    const skinType = answers.skin_type;
    const productCoversHair = product.hair_types && product.hair_types.length > 0;
    const productCoversSkin = product.skin_types && product.skin_types.length > 0;

    // Hard exclusion: product explicitly bad for this hair/skin type
    if (hairType && product.bad_for && product.bad_for.includes(hairType)) return null;
    if (skinType && product.bad_for && product.bad_for.includes(skinType)) return null;
    // Review-derived exclusions
    if (hairType && sig.bad_hair.has(hairType)) return null;
    if (skinType && sig.bad_skin.has(skinType)) return null;

    // Positive match bonus
    if (hairType && productCoversHair) {
      if (product.hair_types.includes(hairType)) {
        score += 35;
        reasons.push(`✓ Suited for ${hairType} hair`);
      }
    }
    if (skinType && productCoversSkin) {
      if (product.skin_types.includes(skinType)) {
        score += 35;
        reasons.push(`✓ Suited for ${skinType} skin`);
      }
    }
    // Universal products (no hair/skin restriction) still pass through
    if (!productCoversHair && !productCoversSkin) score += 10;

    // ── PARAMETER 2: Location / Warehouse Zone ─────────────────────────────
    const userZone = getCityZone(answers.city);
    if (userZone) {
      if (product.warehouse_zones.includes(userZone)) {
        const zoneRatings = sig.zone_ratings[userZone];
        const zoneAvg = zoneRatings && zoneRatings.length > 0
          ? (zoneRatings.reduce((a, b) => a + b, 0) / zoneRatings.length)
          : product.avg_rating;
        score += 25;
        reasons.push(`✓ Available near you (${window.WAREHOUSE_ZONES[userZone].label})`);
        if (zoneAvg >= 4.5) {
          score += 10;
          reasons.push(`✓ Highly rated in your region (${zoneAvg.toFixed(1)}★)`);
        }
      } else {
        score -= 15;
        warnings.push(`⚠ Ships from a distant warehouse`);
      }
    } else {
      score += 5; // neutral if city not recognized
    }

    // ── PARAMETER 3: Concern / Need Match ─────────────────────────────────
    const userConcerns = answers.concerns || [];
    if (userConcerns.length > 0) {
      let concernMatches = 0;
      userConcerns.forEach(concern => {
        if (product.concerns.some(c => c.toLowerCase().includes(concern.toLowerCase()) || concern.toLowerCase().includes(c.replace(/ /g,'').toLowerCase()))) {
          concernMatches++;
          reasons.push(`✓ Addresses: ${concern}`);
        }
        // Also check tags
        if (product.tags.some(t => t.toLowerCase().includes(concern.toLowerCase().replace(/ /g, '-')))) concernMatches += 0.5;
      });
      score += Math.min(concernMatches * 20, 40);
    }

    // Base quality score
    score += (product.avg_rating - 3) * 10;
    score += Math.min(product.rating_count / 500, 5);

    // Category filter
    if (answers.category && answers.category !== 'All') {
      if (product.category !== answers.category) return null;
    }

    // Budget filter
    if (answers.budget) {
      if (answers.budget === 'under15' && product.price >= 15) score -= 20;
      if (answers.budget === '15to35' && (product.price < 15 || product.price > 35)) score -= 10;
      if (answers.budget === 'over35' && product.price < 35) score -= 5;
    }

    return { product, score, reasons, warnings, userZone };
  }

  function runRecommender(answers) {
    const reviewSignals = buildReviewSignals();
    const results = [];

    window.PRODUCTS.forEach(product => {
      const result = scoreProduct(product, answers, reviewSignals);
      if (result && result.score > -5) results.push(result);
    });

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, 12);
  }

  // Confirmatory question text built from answers
  function buildConfirmatory(answers) {
    const parts = [];
    if (answers.hair_type) parts.push(`${answers.hair_type} hair`);
    if (answers.skin_type) parts.push(`${answers.skin_type} skin`);
    if (answers.concerns && answers.concerns.length > 0) parts.push(`concerned about ${answers.concerns.join(' and ')}`);
    if (answers.city) parts.push(`located in ${answers.city}`);
    return parts.length > 0
      ? `Just to confirm — you have ${parts.join(', ')}?`
      : `Just to confirm the above preferences are correct?`;
  }

  return { runRecommender, getCityZone, buildConfirmatory };
})();
