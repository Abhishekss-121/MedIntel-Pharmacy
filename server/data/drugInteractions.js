// Known dangerous drug combinations, based on active ingredient (composition) keywords.
// Each entry lists two ingredient keywords that should not be combined, plus a plain-language reason.
// This is a curated educational dataset for demonstration purposes, not a substitute for
// professional pharmacist/clinical interaction databases used in real production systems.

const DRUG_INTERACTIONS = [
  {
    ingredientA: 'aspirin',
    ingredientB: 'warfarin',
    severity: 'high',
    reason: 'Combining these significantly increases the risk of dangerous bleeding.'
  },
  {
    ingredientA: 'ibuprofen',
    ingredientB: 'aspirin',
    severity: 'moderate',
    reason: 'Taking these together increases the risk of stomach ulcers and reduces aspirin\'s heart-protective effect.'
  },
  {
    ingredientA: 'aceclofenac',
    ingredientB: 'warfarin',
    severity: 'high',
    reason: 'NSAIDs like Aceclofenac combined with blood thinners increase bleeding risk.'
  },
  {
    ingredientA: 'alprazolam',
    ingredientB: 'lorazepam',
    severity: 'high',
    reason: 'Combining two sedatives (benzodiazepines) increases risk of extreme drowsiness and breathing problems.'
  },
  {
    ingredientA: 'metformin',
    ingredientB: 'furosemide',
    severity: 'moderate',
    reason: 'Diuretics like Furosemide can affect blood sugar control when combined with Metformin.'
  },
  {
    ingredientA: 'atorvastatin',
    ingredientB: 'erythromycin',
    severity: 'high',
    reason: 'This combination increases the risk of severe muscle damage (rhabdomyolysis).'
  },
  {
    ingredientA: 'sildenafil',
    ingredientB: 'nitrate',
    severity: 'high',
    reason: 'Combining these can cause a dangerous, sudden drop in blood pressure.'
  },
  {
    ingredientA: 'amlodipine',
    ingredientB: 'simvastatin',
    severity: 'moderate',
    reason: 'This combination can increase statin levels in the blood, raising the risk of muscle-related side effects.'
  },
  {
    ingredientA: 'cetirizine',
    ingredientB: 'alprazolam',
    severity: 'low',
    reason: 'Both can cause drowsiness; combining them may cause excessive sedation.'
  },
  {
    ingredientA: 'paracetamol',
    ingredientB: 'warfarin',
    severity: 'low',
    reason: 'Regular high-dose Paracetamol use alongside Warfarin may slightly increase bleeding risk; occasional use is generally considered safe.'
  }
];

module.exports = DRUG_INTERACTIONS;