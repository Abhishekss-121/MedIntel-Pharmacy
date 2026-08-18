const express = require('express');
const router = express.Router();
const multer = require('multer');
const Tesseract = require('tesseract.js');
const { PDFParse } = require('pdf-parse');
const sharp = require('sharp');
const fs = require('fs');
const Medicine = require('../models/Medicine');
const { protect } = require('../middleware/authMiddleware');

// Render sets this environment variable automatically. If it's not present,
// we're running locally (on your laptop) where memory isn't constrained,
// so we use the strongest possible OCR configuration.
const IS_LOW_MEMORY_HOST = !!process.env.RENDER;

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

const STOP_WORDS = new Set([
  'tablet', 'tablets', 'capsule', 'capsules', 'syrup', 'injection',
  'daily', 'twice', 'thrice', 'once', 'after', 'before', 'food',
  'morning', 'night', 'evening', 'take', 'rest', 'drink', 'plenty',
  'fluids', 'advice', 'patient', 'name', 'date', 'signature',
  'doctor', 'clinic', 'health', 'city', 'oral', 'suspension',
  'with', 'without', 'water', 'days', 'weeks', 'dose', 'dosage',
  'plus', 'mbbs', 'mba'
]);

async function preprocessImagePDF(inputPath) {
  const outputPath = inputPath + '-processed.png';
  await sharp(inputPath)
    .resize({ width: 1600 })
    .grayscale()
    .normalize()
    .sharpen()
    .threshold(150)
    .toFile(outputPath);
  return outputPath;
}

async function preprocessImageDirect(inputPath) {
  const outputPath = inputPath + '-processed.png';
  const width = IS_LOW_MEMORY_HOST ? 2000 : 2600;
  await sharp(inputPath)
    .resize({ width })
    .grayscale()
    .normalize()
    .linear(1.35, -25)
    .median(1)
    .sharpen({ sigma: 1.8 })
    .toFile(outputPath);
  return outputPath;
}

async function preprocessImageMaxRes(inputPath) {
  const outputPath = inputPath + '-maxres.png';
  await sharp(inputPath)
    .resize({ width: 3200 })
    .grayscale()
    .normalize()
    .linear(1.3, -20)
    .sharpen({ sigma: 1.5 })
    .toFile(outputPath);
  return outputPath;
}

async function preprocessImageBinarized(inputPath) {
  const outputPath = inputPath + '-binarized.png';
  const width = IS_LOW_MEMORY_HOST ? 2000 : 3200;
  await sharp(inputPath)
    .resize({ width })
    .grayscale()
    .median(IS_LOW_MEMORY_HOST ? 1 : 2)
    .normalize()
    .sharpen({ sigma: 1.2 })
    .threshold(140)
    .toFile(outputPath);
  return outputPath;
}

async function runOCRSingle(imagePath) {
  const result = await Tesseract.recognize(imagePath, 'eng');
  return result.data.text;
}

// Local machine (your laptop): full 6-pass configuration, run in parallel for speed
async function runOCRFull(processedPath, maxResPath, binarizedPath) {
  const [r1, r2, r3, r4, r5, r6] = await Promise.all([
    Tesseract.recognize(processedPath, 'eng', { tessedit_pageseg_mode: '6' }),
    Tesseract.recognize(processedPath, 'eng', { tessedit_pageseg_mode: '4' }),
    Tesseract.recognize(processedPath, 'eng', { tessedit_pageseg_mode: '11' }),
    Tesseract.recognize(processedPath, 'eng', {
      tessedit_pageseg_mode: '6',
      load_system_dawg: '0',
      load_freq_dawg: '0',
      load_punc_dawg: '0',
      load_number_dawg: '0'
    }),
    Tesseract.recognize(maxResPath, 'eng', {
      tessedit_pageseg_mode: '11',
      tessedit_ocr_engine_mode: '1',
      load_system_dawg: '0',
      load_freq_dawg: '0'
    }),
    Tesseract.recognize(binarizedPath, 'eng', {
      tessedit_pageseg_mode: '11',
      load_system_dawg: '0',
      load_freq_dawg: '0'
    })
  ]);
  const texts = [r1.data.text, r2.data.text, r3.data.text, r4.data.text, r5.data.text, r6.data.text];
  const combinedForMatching = texts.join('\n');
  const displayText = texts.reduce((longest, t) => (t.trim().length > longest.trim().length ? t : longest), '');
  return { combinedForMatching, displayText };
}

// Render (low memory): 3-pass configuration, run sequentially to control peak memory
async function runOCRLite(processedPath, binarizedPath) {
  const texts = [];

  const r1 = await Tesseract.recognize(processedPath, 'eng', { tessedit_pageseg_mode: '6' });
  texts.push(r1.data.text);

  const r2 = await Tesseract.recognize(processedPath, 'eng', {
    tessedit_pageseg_mode: '6',
    load_system_dawg: '0',
    load_freq_dawg: '0'
  });
  texts.push(r2.data.text);

  const r3 = await Tesseract.recognize(binarizedPath, 'eng', {
    tessedit_pageseg_mode: '11',
    load_system_dawg: '0',
    load_freq_dawg: '0'
  });
  texts.push(r3.data.text);

  const combinedForMatching = texts.join('\n');
  const displayText = texts.reduce((longest, t) => (t.trim().length > longest.trim().length ? t : longest), '');
  return { combinedForMatching, displayText };
}

function levenshtein(a, b) {
  const matrix = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

function matchMedicines(extractedText, allMedicines) {
  const rawWords = extractedText
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z]/g, '').toLowerCase())
    .filter((w) => w.length > 1);

  const words = rawWords.filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  const joinedCandidates = [];
  for (let i = 0; i < rawWords.length; i++) {
    if (rawWords[i].length <= 5) {
      const twoJoined = (rawWords[i] + (rawWords[i + 1] || '')).toLowerCase();
      const threeJoined = (rawWords[i] + (rawWords[i + 1] || '') + (rawWords[i + 2] || '')).toLowerCase();
      if (twoJoined.length > 4) joinedCandidates.push(twoJoined);
      if (threeJoined.length > 4) joinedCandidates.push(threeJoined);
    }
  }

  const uniqueWords = [...new Set([...words, ...joinedCandidates])];
  const matchedIds = new Set();
  const foundMedicines = [];

  uniqueWords.forEach((word) => {
    allMedicines.forEach((med) => {
      if (matchedIds.has(med._id.toString())) return;

      const firstWordOfMed = med.name.toLowerCase().split(' ')[0];
      if (firstWordOfMed.length < 3) return;

      const exactMatch = firstWordOfMed === word ||
        (word.length >= 4 && firstWordOfMed.startsWith(word)) ||
        (firstWordOfMed.length >= 4 && word.startsWith(firstWordOfMed));

      const distance = levenshtein(word, firstWordOfMed);
      const maxAllowedDistance = Math.floor(firstWordOfMed.length * 0.3);
      const fuzzyMatch = word.length >= 4 && distance <= Math.max(1, maxAllowedDistance);

      if (exactMatch || fuzzyMatch) {
        matchedIds.add(med._id.toString());
        foundMedicines.push(med);
      }
    });
  });

  return foundMedicines.slice(0, 20);
}

async function ocrOnPdfPageBuffer(imageBuffer, tempPath) {
  fs.writeFileSync(tempPath, imageBuffer);
  const processedPath = await preprocessImagePDF(tempPath);
  const text = await runOCRSingle(processedPath);
  fs.unlink(processedPath, () => {});
  fs.unlink(tempPath, () => {});
  return text;
}

router.post('/upload', protect, upload.single('prescription'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const mimeType = req.file.mimetype;
    let extractedText = '';
    let displayText = '';

    if (mimeType === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const parser = new PDFParse({ data: dataBuffer });

      const pdfResult = await parser.getText();
      extractedText = pdfResult.text ? pdfResult.text.trim() : '';

      if (extractedText.length < 15) {
        const screenshot = await parser.getScreenshot({ scale: 2 });
        if (screenshot.pages && screenshot.pages.length > 0) {
          const tempImagePath = filePath + '-page1.png';
          extractedText = await ocrOnPdfPageBuffer(screenshot.pages[0].data, tempImagePath);
        }
      }

      await parser.destroy();
      displayText = extractedText;

      if (!extractedText || extractedText.trim().length < 5) {
        return res.status(400).json({
          message: 'Could not extract any readable text from this PDF. Please try a clearer scan.'
        });
      }
    } else if (mimeType.startsWith('image/')) {
      const processedPath = await preprocessImageDirect(filePath);
      const binarizedPath = await preprocessImageBinarized(filePath);

      let ocrResult;
      if (IS_LOW_MEMORY_HOST) {
        ocrResult = await runOCRLite(processedPath, binarizedPath);
      } else {
        const maxResPath = await preprocessImageMaxRes(filePath);
        ocrResult = await runOCRFull(processedPath, maxResPath, binarizedPath);
        fs.unlink(maxResPath, () => {});
      }

      extractedText = ocrResult.combinedForMatching;
      displayText = ocrResult.displayText;
      fs.unlink(processedPath, () => {});
      fs.unlink(binarizedPath, () => {});
    } else {
      return res.status(400).json({ message: 'Unsupported file type. Please upload a JPG, PNG, or PDF.' });
    }

    const allMedicines = await Medicine.find();
    const foundMedicines = matchMedicines(extractedText, allMedicines);

    res.status(200).json({
      message: 'Prescription processed successfully',
      extractedText: displayText,
      matchedMedicines: foundMedicines
    });
  } catch (error) {
    console.log('Prescription processing error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;