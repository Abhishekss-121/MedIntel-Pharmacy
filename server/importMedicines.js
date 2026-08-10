require('dotenv').config();
const fs = require('fs');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const Medicine = require('./models/Medicine');

const BROAD_LIMIT = 3000; // general batch size, in addition to targeted matches

// Specific medicines we want to prioritize finding, from the uploaded prescriptions
const TARGET_NAMES = [
  'levoget',
  'onestep',
  'cyclodol',
  'crampcure',
  'bootybrow',
  'thrombo scar',
  'drotin'
];

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected. Starting import...');
    runImport();
  })
  .catch((err) => console.log('MongoDB connection error:', err));

async function runImport() {
  const targetedMatches = [];
  const broadBatch = [];
  const seenNames = new Set();
  const foundTargets = new Set();

  fs.createReadStream('indian_medicine_data.csv')
    .pipe(csv())
    .on('data', (row) => {
      const name = row['name'];
      if (!name) return;

      const price = parseFloat(row['price(₹)']);
      const nameLower = name.toLowerCase();

      if (seenNames.has(name)) return;

      // Check if this row matches one of our targeted medicine names
      const matchedTarget = TARGET_NAMES.find((t) => nameLower.includes(t));
      if (matchedTarget) {
        foundTargets.add(matchedTarget);
        seenNames.add(name);
        targetedMatches.push({
          name: name,
          dosage: row['short_composition1'] || '',
          manufacturer: row['manufacturer_name'] || 'Unknown',
          category: row['type'] || 'General',
          price: !isNaN(price) && price > 0 ? Math.round(price) : 50,
          stock: Math.floor(Math.random() * 150) + 20,
          requiresPrescription: Math.random() < 0.3,
          description: row['pack_size_label'] || ''
        });
        return;
      }

      // Otherwise, add to the broad general batch (subject to normal filters)
      if (broadBatch.length >= BROAD_LIMIT) return;
      if (isNaN(price) || price <= 0) return;
      if (row['Is_discontinued'] === 'TRUE') return;

      seenNames.add(name);
      broadBatch.push({
        name: name,
        dosage: row['short_composition1'] || '',
        manufacturer: row['manufacturer_name'] || 'Unknown',
        category: row['type'] || 'General',
        price: Math.round(price),
        stock: Math.floor(Math.random() * 150) + 20,
        requiresPrescription: Math.random() < 0.3,
        description: row['pack_size_label'] || ''
      });
    })
    .on('end', async () => {
      try {
        const allMedicines = [...targetedMatches, ...broadBatch];

        console.log(`Targeted medicines found in dataset: ${foundTargets.size} of ${TARGET_NAMES.length}`);
        console.log('Found:', [...foundTargets].join(', ') || 'none');
        console.log('Not found in dataset:', TARGET_NAMES.filter((t) => !foundTargets.has(t)).join(', ') || 'none');
        console.log(`Total medicines to import: ${allMedicines.length} (${targetedMatches.length} targeted + ${broadBatch.length} general)`);

        await Medicine.insertMany(allMedicines);
        console.log(`Successfully imported ${allMedicines.length} medicines`);
      } catch (error) {
        console.log('Import error:', error.message);
      } finally {
        mongoose.connection.close();
      }
    });
}