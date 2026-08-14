const fs = require('fs');
const path = require('path');

const PRODUCTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'products.json'), 'utf-8'));

const Recommender = {
  scoreProduct: function(product, answers) {
    let score = 0;
    
    // 1. HARD FILTERS (Hair / Skin mismatches)
    if (answers.hairType && product.bad_for.includes(answers.hairType)) return -1;
    if (answers.skinType && product.bad_for.includes(answers.skinType)) return -1;

    // Optional hard filter for category mismatch (though UI handles it)
    if (answers.category && answers.category !== 'All' && product.category !== answers.category) {
      return -1;
    }

    // 2. SOFT SCORE (Location proximity)
    if (answers.zone) {
      if (product.warehouse_zones.includes(answers.zone)) {
        score += 25;
      } else {
        score -= 10;
      }
    }

    // 3. SOFT SCORE (Concerns)
    if (answers.concerns && answers.concerns.length > 0) {
      let matchedConcerns = 0;
      answers.concerns.forEach(c => {
        if (product.tags && product.tags.includes(c)) matchedConcerns++;
        if (product.concerns && product.concerns.includes(c)) matchedConcerns++;
      });
      score += (matchedConcerns * 20);
    }

    // Base score from rating
    score += (product.avg_rating * 5); // Max 25 points from rating

    return score;
  },

  getRecommendations: function(answers) {
    let scored = [];
    PRODUCTS.forEach(p => {
      const score = this.scoreProduct(p, answers);
      if (score > -1) {
        scored.push({ ...p, score });
      }
    });

    // Sort descending by score
    scored.sort((a, b) => b.score - a.score);
    return scored;
  }
};

module.exports = Recommender;
