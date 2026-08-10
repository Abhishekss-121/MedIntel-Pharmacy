const express = require('express');
const router = express.Router();
const DRUG_INTERACTIONS = require('../data/drugInteractions');
const { protect } = require('../middleware/authMiddleware');

// Extract just the ingredient name from a dosage string like "Aceclofenac (100mg)"
function extractIngredient(dosageString) {
  if (!dosageString) return '';
  return dosageString.split('(')[0].trim().toLowerCase();
}

router.post('/check', protect, async (req, res) => {
  try {
    const { items } = req.body; // expects [{ name, dosage }, ...]

    if (!items || items.length < 2) {
      return res.status(200).json({ warnings: [] });
    }

    const ingredients = items.map((item) => ({
      medicineName: item.name,
      ingredient: extractIngredient(item.dosage)
    })).filter((i) => i.ingredient.length > 0);

    const warnings = [];

    for (let i = 0; i < ingredients.length; i++) {
      for (let j = i + 1; j < ingredients.length; j++) {
        const a = ingredients[i];
        const b = ingredients[j];

        const match = DRUG_INTERACTIONS.find((rule) => {
          const ra = rule.ingredientA.toLowerCase();
          const rb = rule.ingredientB.toLowerCase();
          return (
            (a.ingredient.includes(ra) && b.ingredient.includes(rb)) ||
            (a.ingredient.includes(rb) && b.ingredient.includes(ra))
          );
        });

        if (match) {
          warnings.push({
            medicineA: a.medicineName,
            medicineB: b.medicineName,
            severity: match.severity,
            reason: match.reason
          });
        }
      }
    }

    res.status(200).json({ warnings });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;