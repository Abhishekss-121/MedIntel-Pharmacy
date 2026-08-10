const express = require('express');
const router = express.Router();
const Medicine = require('../models/Medicine');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Add a new medicine (Admin only)
router.post('/add', protect, adminOnly, async (req, res) => {
  try {
    const { name, dosage, description, manufacturer, category, price, stock, requiresPrescription } = req.body;

    const medicine = new Medicine({
      name,
      dosage,
      description,
      manufacturer,
      category,
      price,
      stock,
      requiresPrescription
    });

    await medicine.save();
    res.status(201).json({ message: 'Medicine added successfully', medicine });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get medicines - paginated (default 24 per page)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 24;
    const skip = (page - 1) * limit;

    const totalCount = await Medicine.countDocuments();
    const medicines = await Medicine.find().skip(skip).limit(limit);

    res.status(200).json({
      medicines,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      totalCount
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Levenshtein edit-distance for typo/voice-transcription tolerant matching
function levenshtein(a, b) {
  const matrix = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + cost);
    }
  }
  return matrix[a.length][b.length];
}

const SEARCH_STOP_WORDS = new Set(['tablet', 'tablets', 'capsule', 'capsules', 'syrup', 'injection', 'mg', 'strip', 'medicine', 'tab']);

// Search medicine by name/composition - exact/partial match first, fuzzy fallback for typos
router.get('/search', async (req, res) => {
  try {
    const rawQuery = (req.query.name || '').trim();

    if (!rawQuery) {
      return res.status(200).json([]);
    }

    const cleanedQuery = rawQuery.replace(/[.,!?]+$/g, '').trim();

    const exactMatches = await Medicine.find({
      $or: [
        { name: { $regex: cleanedQuery, $options: 'i' } },
        { dosage: { $regex: cleanedQuery, $options: 'i' } }
      ]
    }).limit(50);

    if (exactMatches.length > 0) {
      return res.status(200).json(exactMatches);
    }

    const words = cleanedQuery
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !SEARCH_STOP_WORDS.has(w));

    if (words.length === 0) {
      return res.status(200).json([]);
    }

    const wordMatchQueries = words.flatMap((w) => [
      { name: { $regex: w, $options: 'i' } },
      { dosage: { $regex: w, $options: 'i' } }
    ]);
    const wordMatches = await Medicine.find({ $or: wordMatchQueries }).limit(50);

    if (wordMatches.length > 0) {
      return res.status(200).json(wordMatches);
    }

    const allMedicines = await Medicine.find().limit(2000);
    const matchedIds = new Set();
    const fuzzyResults = [];

    words.forEach((word) => {
      allMedicines.forEach((med) => {
        if (matchedIds.has(med._id.toString())) return;

        const firstNameWord = med.name.toLowerCase().split(' ')[0];
        const firstIngredientWord = med.dosage ? med.dosage.toLowerCase().split('(')[0].trim().split(' ')[0] : '';

        const checkMatch = (target) => {
          if (!target || target.length < 3) return false;
          const distance = levenshtein(word, target);
          const maxAllowed = Math.floor(target.length * 0.3);
          return distance <= Math.max(1, maxAllowed);
        };

        if (checkMatch(firstNameWord) || checkMatch(firstIngredientWord)) {
          matchedIds.add(med._id.toString());
          fuzzyResults.push(med);
        }
      });
    });

    res.status(200).json(fuzzyResults.slice(0, 50));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;