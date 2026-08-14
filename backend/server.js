const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const Recommender = require('./recommender');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

// Load static dictionaries
const categories = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'categories.json'), 'utf-8'));
const zones = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'zones.json'), 'utf-8'));

app.get('/api/categories', (req, res) => {
  res.json(categories);
});

app.get('/api/zones', (req, res) => {
  res.json(zones);
});

app.post('/api/recommend', (req, res) => {
  const answers = req.body;
  if (!answers) return res.status(400).json({ error: "Missing body" });
  
  const recommendations = Recommender.getRecommendations(answers);
  res.json({
    total_matched: recommendations.length,
    top_pick: recommendations.length > 0 ? recommendations[0] : null,
    others: recommendations.slice(1, 10)
  });
});

app.listen(PORT, () => {
  console.log(`Glow Engine API running on http://localhost:${PORT}`);
});
