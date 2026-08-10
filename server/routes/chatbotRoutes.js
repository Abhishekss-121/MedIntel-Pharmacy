const express = require('express');
const router = express.Router();
const Medicine = require('../models/Medicine');
const Order = require('../models/Order');
const MEDICINE_INFO = require('../data/medicineInfo');
const { protect } = require('../middleware/authMiddleware');

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const jwt = require('jsonwebtoken');
    try {
      const token = authHeader.split(' ')[1];
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      req.user = null;
    }
  }
  next();
};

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

async function fuzzyFindMedicine(word) {
  const exact = await Medicine.findOne({ name: { $regex: word, $options: 'i' } });
  if (exact) return exact;

  const allMeds = await Medicine.find().limit(500);
  let bestMatch = null;
  let bestDistance = Infinity;

  for (const med of allMeds) {
    const firstWord = med.name.toLowerCase().split(' ')[0];
    const distance = levenshtein(word, firstWord);
    const maxAllowed = Math.floor(firstWord.length * 0.3);
    if (distance <= Math.max(1, maxAllowed) && distance < bestDistance) {
      bestDistance = distance;
      bestMatch = med;
    }
  }
  return bestMatch;
}

async function getClosestSuggestions(word, limit = 3) {
  const allMeds = await Medicine.find().limit(500);
  const seenNames = new Set();
  const scored = [];

  for (const med of allMeds) {
    const firstWord = med.name.toLowerCase().split(' ')[0];
    if (firstWord.length < 3) continue;
    if (seenNames.has(med.name)) continue;

    const distance = levenshtein(word, firstWord);
    if (distance <= Math.ceil(firstWord.length * 0.6)) {
      scored.push({ med, distance });
      seenNames.add(med.name);
    }
  }

  scored.sort((a, b) => a.distance - b.distance);
  return scored.slice(0, limit).map((s) => s.med);
}

router.post('/message', optionalAuth, async (req, res) => {
  try {
    const { message } = req.body;
    const text = (message || '').toLowerCase().trim();

    let reply = null;
    let responseExtra = {};

    if (/^(hi|hello|hey|hii+)\b/.test(text)) {
      reply = "Hello! I'm the MedIntel assistant. I can help you check medicine availability, prices, your order status, or explain how features like prescription upload and reminders work. What do you need?";
    }

    else if (/order status|my order|track order|where is my order/.test(text)) {
      if (!req.user) {
        reply = "Please log in first so I can check your orders, or visit the 'My Orders' page directly.";
      } else {
        const orders = await Order.find({ user: req.user.userId }).sort({ createdAt: -1 }).limit(1);
        if (orders.length === 0) {
          reply = "You don't have any orders yet. Browse our medicine catalog to place your first order!";
        } else {
          const o = orders[0];
          reply = `Your most recent order (#${o._id.toString().slice(-6).toUpperCase()}) is currently "${o.status}", total ₹${o.totalAmount}. Visit 'My Orders' for full details.`;
        }
      }
    }

    else if (/pros and cons|pros & cons/.test(text)) {
      const commonWords = ['pros', 'cons', 'and'];
      const words = text.replace(/[^a-z0-9\s]/g, '').split(' ').filter((w) => w.length > 3 && !commonWords.includes(w));
      let matchedMedicine = null;
      for (const word of words) {
        const med = await fuzzyFindMedicine(word);
        if (med) { matchedMedicine = med; break; }
      }
      let foundCategory = null;
      const searchText = matchedMedicine ? (matchedMedicine.dosage || matchedMedicine.name).toLowerCase() : text;
      for (const cat of MEDICINE_INFO) {
        if (cat.keywords.some((kw) => searchText.includes(kw))) { foundCategory = cat; break; }
      }
      if (foundCategory) {
        const label = matchedMedicine ? matchedMedicine.name : foundCategory.category;
        reply = `${label} (${foundCategory.category}) — Advantages: ${foundCategory.advantages} Disadvantages: ${foundCategory.disadvantages} This is general category-level information, not medical advice — please consult a doctor or pharmacist.`;
      } else if (matchedMedicine) {
        reply = `I found "${matchedMedicine.name}" but don't have category-level pros/cons information for it yet.`;
      } else {
        reply = "I couldn't identify that medicine. Please include its name.";
      }
    }

    else if (/\buses?\b|\busage\b|what is .* used for|purpose of|how to use|side effect|disadvantage|advantage|benefit of|what does .* do|used for|used to treat|tell me about/.test(text)) {
      const commonWords = ['what', 'used', 'use', 'uses', 'purpose', 'usage', 'side', 'effect', 'effects', 'disadvantage', 'disadvantages', 'advantage', 'advantages', 'benefit', 'benefits', 'does', 'about', 'tell', 'tablet', 'tablets', 'treat'];
      const words = text.replace(/[^a-z0-9\s]/g, '').split(' ').filter((w) => w.length > 3 && !commonWords.includes(w));

      let matchedMedicine = null;
      for (const word of words) {
        const med = await fuzzyFindMedicine(word);
        if (med) {
          matchedMedicine = med;
          break;
        }
      }

      let foundCategory = null;
      const searchText = matchedMedicine ? (matchedMedicine.dosage || matchedMedicine.name).toLowerCase() : text;

      for (const cat of MEDICINE_INFO) {
        if (cat.keywords.some((kw) => searchText.includes(kw))) {
          foundCategory = cat;
          break;
        }
      }

      if (foundCategory) {
        const label = matchedMedicine ? matchedMedicine.name : foundCategory.category;
        if (/side effect|disadvantage/.test(text)) {
          reply = `${label} belongs to the "${foundCategory.category}" class. ${foundCategory.disadvantages} This is general category-level information, not specific medical advice — please consult a doctor or pharmacist.`;
        } else if (/advantage|benefit/.test(text)) {
          reply = `${label} belongs to the "${foundCategory.category}" class. ${foundCategory.advantages} This is general category-level information, not specific medical advice — please consult a doctor or pharmacist.`;
        } else if (/how to use|usage/.test(text)) {
          reply = `${label} belongs to the "${foundCategory.category}" class. ${foundCategory.usage} Always follow your doctor's or pharmacist's specific instructions.`;
        } else {
          reply = `${label} belongs to the "${foundCategory.category}" class. ${foundCategory.purpose} This is general category-level information, not medical advice — please consult a doctor or pharmacist before use.`;
        }
      } else if (matchedMedicine) {
        reply = `I found "${matchedMedicine.name}" in our catalog, but I don't have general category information for its specific composition yet. Please consult a pharmacist or doctor for details on this medicine.`;
      } else {
        reply = "I couldn't identify that medicine. Try including its name, e.g. 'what is Paracetamol used for' or 'side effects of Augmentin'.";
      }
    }

    else if (/available|availability|do you have|is there|price of|cost of|how much|stock of/.test(text)) {
      const commonWords = ['available', 'availability', 'have', 'there', 'price', 'cost', 'much', 'does'];
      const words = text.replace(/[^a-z0-9\s]/g, '').split(' ').filter((w) => w.length > 3 && !commonWords.includes(w));

      let foundMed = null;
      for (const word of words) {
        const med = await fuzzyFindMedicine(word);
        if (med) {
          foundMed = med;
          break;
        }
      }

      if (foundMed) {
        reply = `${foundMed.name}${foundMed.dosage ? ' (' + foundMed.dosage + ')' : ''} is priced at ₹${foundMed.price} and ${foundMed.stock > 0 ? `currently in stock (${foundMed.stock} available)` : 'currently out of stock'}.`;
      } else if (words.length > 0) {
        const suggestions = await getClosestSuggestions(words[0], 3);
        if (suggestions.length > 0) {
          reply = "I couldn't find an exact match. Did you mean one of these?";
          responseExtra.suggestions = suggestions.map((m) => ({ id: m._id, name: m.name }));
        } else {
          reply = "I couldn't find that medicine in our catalog. Try searching for it directly using the search bar on the home page.";
        }
      } else {
        reply = "I couldn't find that medicine in our catalog. Try searching for it directly using the search bar on the home page.";
      }
    }

    else if (/composition of|ingredient of|what is in|contains what/.test(text)) {
      const commonWords = ['composition', 'ingredient', 'what', 'contains', 'does'];
      const words = text.replace(/[^a-z0-9\s]/g, '').split(' ').filter((w) => w.length > 3 && !commonWords.includes(w));
      let foundMed = null;
      for (const word of words) {
        const med = await fuzzyFindMedicine(word);
        if (med) { foundMed = med; break; }
      }
      if (foundMed) {
        reply = foundMed.dosage
          ? `${foundMed.name} contains: ${foundMed.dosage}.`
          : `I don't have composition details recorded for ${foundMed.name}.`;
      } else {
        reply = "I couldn't identify that medicine. Please include its name.";
      }
    }

    else if (/manufacturer of|who makes|made by|which company/.test(text)) {
      const commonWords = ['manufacturer', 'who', 'makes', 'made', 'which', 'company'];
      const words = text.replace(/[^a-z0-9\s]/g, '').split(' ').filter((w) => w.length > 3 && !commonWords.includes(w));
      let foundMed = null;
      for (const word of words) {
        const med = await fuzzyFindMedicine(word);
        if (med) { foundMed = med; break; }
      }
      if (foundMed) {
        reply = foundMed.manufacturer
          ? `${foundMed.name} is manufactured by ${foundMed.manufacturer}.`
          : `I don't have manufacturer details recorded for ${foundMed.name}.`;
      } else {
        reply = "I couldn't identify that medicine. Please include its name.";
      }
    }

    else if (/need prescription|require.*prescription|prescription required|prescription needed/.test(text)) {
      const commonWords = ['need', 'require', 'required', 'requires', 'prescription', 'needed'];
      const words = text.replace(/[^a-z0-9\s]/g, '').split(' ').filter((w) => w.length > 3 && !commonWords.includes(w));
      let foundMed = null;
      for (const word of words) {
        const med = await fuzzyFindMedicine(word);
        if (med) { foundMed = med; break; }
      }
      if (foundMed) {
        reply = foundMed.requiresPrescription
          ? `Yes, ${foundMed.name} requires a valid prescription to purchase.`
          : `No, ${foundMed.name} does not require a prescription.`;
      } else {
        reply = "I couldn't identify that medicine. Please include its name.";
      }
    }

    else if (/prescription|upload|ocr|scan/.test(text)) {
      reply = "You can upload a photo (JPG/PNG) or PDF of your prescription on the 'Upload Prescription' page. Our system will automatically read it and suggest matching medicines you can add to your cart directly.";
    }

    else if (/reminder|remind me|alarm/.test(text)) {
      reply = "You can set medication reminders on the 'Reminders' page. Choose a medicine, set a time, and we'll email you when it's time to take it.";
    }

    else if (/interaction|combine|combination|safe to take/.test(text)) {
      reply = "When you add multiple medicines to your cart, we automatically check for known dangerous combinations and show a warning if one is found. This isn't a substitute for professional medical advice though.";
    }

    else if (/delivery|shipping|how long|deliver/.test(text)) {
      reply = "Once you place an order, you can track its status on the 'My Orders' page. Delivery timelines depend on your order confirmation and processing.";
    }

    else if (/payment|pay|refund|cancel/.test(text)) {
      reply = "Currently orders are placed and confirmed directly at checkout. For order-specific concerns, please check the 'My Orders' page.";
    }

    else if (/thank/.test(text)) {
      reply = "You're welcome! Let me know if you need anything else.";
    }

    if (reply === null) {
      const cleanedText = text.replace(/[.,!?]+$/g, '').trim();
      let matchedMed = await fuzzyFindMedicine(cleanedText);

      if (!matchedMed) {
        const words = cleanedText.replace(/[^a-z0-9\s]/g, '').split(' ').filter((w) => w.length > 2);
        for (const word of words) {
          matchedMed = await fuzzyFindMedicine(word);
          if (matchedMed) break;
        }
      }

      if (matchedMed) {
        reply = `Here's what I can tell you about ${matchedMed.name}:`;
        responseExtra.medicineActions = { id: matchedMed._id, name: matchedMed.name };
      } else {
        const words = cleanedText.replace(/[^a-z0-9\s]/g, '').split(' ').filter((w) => w.length > 2);
        let suggestions = [];
        if (words.length > 0) {
          suggestions = await getClosestSuggestions(words[0], 3);
        }
        if (suggestions.length > 0) {
          reply = "I couldn't find that exact medicine name. Did you mean one of these?";
          responseExtra.suggestions = suggestions.map((m) => ({ id: m._id, name: m.name }));
        } else {
          reply = "I'm not sure how to help with that. You can type a medicine name, or ask about availability, prices, order status, or how to use the site.";
        }
      }
    }

    res.status(200).json({ reply, ...responseExtra });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;