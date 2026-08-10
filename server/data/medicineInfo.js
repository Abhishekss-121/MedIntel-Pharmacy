// Drug-category based general information, covering the common active-ingredient
// classes found across the imported medicine catalog. Each entry maps a set of
// active-ingredient keywords to their pharmacological CATEGORY and well-established
// general-purpose information about that category. Many different brand names share
// the same active ingredient, so this approach gives broad, honest coverage without
// fabricating unique per-brand facts.

const DRUG_CATEGORIES = [
  {
    category: 'Antibiotic (Penicillin-type)',
    keywords: ['amoxycillin', 'amoxicillin', 'ampicillin', 'penicillin'],
    purpose: 'Used to treat bacterial infections by killing or stopping the growth of bacteria.',
    usage: 'Should be taken as a complete course exactly as prescribed, even if symptoms improve early.',
    advantages: 'Effective against a wide range of common bacterial infections.',
    disadvantages: 'Not effective against viral infections; can cause allergic reactions; overuse contributes to antibiotic resistance.'
  },
  {
    category: 'Antibiotic (Macrolide)',
    keywords: ['azithromycin', 'erythromycin', 'clarithromycin', 'althrocin'],
    purpose: 'Used to treat bacterial infections, especially respiratory and skin infections.',
    usage: 'Usually taken for a short course exactly as prescribed.',
    advantages: 'Effective for patients allergic to penicillin-type antibiotics; often shorter dosing courses.',
    disadvantages: 'Can rarely affect heart rhythm; misuse contributes to antibiotic resistance.'
  },
  {
    category: 'Antibiotic (Fluoroquinolone)',
    keywords: ['ciprofloxacin', 'ofloxacin', 'levofloxacin', 'norfloxacin'],
    purpose: 'A broad-spectrum antibiotic used for infections including urinary tract and respiratory infections.',
    usage: 'Taken as prescribed, usually for a defined short course.',
    advantages: 'Effective against many types of bacteria, including some resistant strains.',
    disadvantages: 'Can rarely cause tendon problems and nerve-related side effects; not recommended in certain age groups.'
  },
  {
    category: 'NSAID (Pain reliever / Anti-inflammatory)',
    keywords: ['ibuprofen', 'aceclofenac', 'diclofenac', 'nimesulide', 'aspirin', 'naproxen'],
    purpose: 'Used to relieve pain, reduce inflammation, and lower fever.',
    usage: 'Usually taken with food to reduce stomach irritation.',
    advantages: 'Effective for pain linked to inflammation, such as muscle and joint pain.',
    disadvantages: 'Can cause stomach irritation or ulcers with prolonged use; not recommended for certain heart, kidney, or stomach conditions.'
  },
  {
    category: 'Pain reliever / Fever reducer',
    keywords: ['paracetamol', 'acetaminophen'],
    purpose: 'A pain reliever and fever reducer commonly used for headaches, body pain, and fever.',
    usage: 'Taken orally, often after food, as directed.',
    advantages: 'Widely considered safe at recommended doses for short-term use.',
    disadvantages: 'Overdose or long-term high-dose use can cause serious liver damage.'
  },
  {
    category: 'Muscle Relaxant',
    keywords: ['thiocolchicoside', 'camylofin'],
    purpose: 'Used to relieve muscle spasms and associated pain.',
    usage: 'Usually taken short-term alongside pain relief for muscular conditions.',
    advantages: 'Can effectively reduce muscle spasm and stiffness.',
    disadvantages: 'May cause drowsiness or dizziness; not recommended for prolonged use without medical guidance.'
  },
  {
    category: 'Antihistamine (Allergy relief)',
    keywords: ['cetirizine', 'levocetirizine', 'fexofenadine', 'loratadine', 'pheniramine', 'hydroxyzine', 'bilastine'],
    purpose: 'Used to relieve allergy symptoms like sneezing, itching, and runny nose.',
    usage: 'Usually taken once daily, with or without food.',
    advantages: 'Effective at controlling common allergy symptoms; newer versions cause less drowsiness.',
    disadvantages: 'Can still cause mild drowsiness or dry mouth in some people.'
  },
  {
    category: 'Antidiabetic',
    keywords: ['metformin', 'glimepiride', 'sitagliptin', 'empagliflozin'],
    purpose: 'Used to manage blood sugar levels in type 2 diabetes.',
    usage: 'Usually taken with meals as prescribed, alongside diet and lifestyle management.',
    advantages: 'Helps maintain healthy blood sugar levels and reduce diabetes-related complications.',
    disadvantages: 'Can cause digestive side effects or, in some classes, low blood sugar; requires regular monitoring.'
  },
  {
    category: 'Statin (Cholesterol-lowering)',
    keywords: ['atorvastatin', 'rosuvastatin', 'simvastatin'],
    purpose: 'Used to lower cholesterol levels and reduce the risk of heart disease.',
    usage: 'Usually taken once daily, often in the evening.',
    advantages: 'Effective at lowering LDL ("bad") cholesterol and reducing cardiovascular risk over time.',
    disadvantages: 'Can rarely cause muscle pain or affect liver enzymes; requires periodic monitoring.'
  },
  {
    category: 'Benzodiazepine (Anxiety/sedative)',
    keywords: ['alprazolam', 'lorazepam', 'clonazepam', 'diazepam'],
    purpose: 'Used short-term to relieve anxiety or aid sleep.',
    usage: 'Taken exactly as prescribed, typically for short durations only.',
    advantages: 'Can effectively relieve acute anxiety symptoms.',
    disadvantages: 'Risk of dependence with prolonged use; causes drowsiness; dangerous when combined with alcohol or other sedatives.'
  },
  {
    category: 'Proton Pump Inhibitor / Acid Reducer',
    keywords: ['omeprazole', 'pantoprazole', 'rabeprazole', 'esomeprazole', 'aciloc', 'ranitidine'],
    purpose: 'Reduces stomach acid production, used for acidity, ulcers, and acid reflux.',
    usage: 'Usually taken before a meal, once daily.',
    advantages: 'Effective at relieving acid-related symptoms and helping ulcers heal.',
    disadvantages: 'Long-term use may affect nutrient absorption and bone health.'
  },
  {
    category: 'Antihypertensive (Calcium Channel Blocker)',
    keywords: ['amlodipine', 'cilnidipine'],
    purpose: 'Used to control high blood pressure by relaxing blood vessels.',
    usage: 'Usually taken once daily at a consistent time.',
    advantages: 'Effective at lowering blood pressure and reducing risk of stroke and heart disease.',
    disadvantages: 'Can cause ankle swelling, dizziness, or flushing in some people.'
  },
  {
    category: 'Antihypertensive (ARB/Beta-blocker)',
    keywords: ['telmisartan', 'atenolol', 'losartan'],
    purpose: 'Used to control high blood pressure and reduce related health risks.',
    usage: 'Usually taken once daily at a consistent time.',
    advantages: 'Effective at lowering blood pressure and protecting heart and kidney function over time.',
    disadvantages: 'Can cause dizziness or fatigue in some people; requires regular blood pressure monitoring.'
  },
  {
    category: 'Diuretic (Water pill)',
    keywords: ['furosemide', 'hydrochlorothiazide', 'spironolactone'],
    purpose: 'Helps the body remove excess fluid and salt, used for high blood pressure and fluid retention.',
    usage: 'Usually taken in the morning to avoid nighttime urination.',
    advantages: 'Effective at reducing fluid retention and lowering blood pressure.',
    disadvantages: 'Can affect electrolyte balance; requires monitoring of kidney function and blood salts.'
  },
  {
    category: 'Antiemetic (Anti-nausea)',
    keywords: ['domperidone', 'prochlorperazine', 'ondansetron'],
    purpose: 'Used to relieve nausea and vomiting.',
    usage: 'Usually taken before meals or as needed for symptoms.',
    advantages: 'Effective at controlling nausea and improving comfort.',
    disadvantages: 'May cause drowsiness; some can affect heart rhythm at high doses.'
  },
  {
    category: 'Respiratory / Bronchodilator',
    keywords: ['salbutamol', 'acebrophylline', 'ambroxol'],
    purpose: 'Used to relieve breathing difficulty, wheezing, or to loosen mucus in respiratory conditions.',
    usage: 'Taken as directed, often via inhaler or tablet depending on the specific medicine.',
    advantages: 'Can quickly relieve breathing difficulty and ease mucus clearance.',
    disadvantages: 'May cause a fast heartbeat or tremors in some people.'
  },
  {
    category: 'Anticoagulant / Blood Thinner',
    keywords: ['apixaban', 'acenocoumarol', 'warfarin'],
    purpose: 'Used to prevent and treat blood clots.',
    usage: 'Taken exactly as prescribed; dosing is often carefully monitored.',
    advantages: 'Effectively reduces risk of dangerous blood clots and stroke.',
    disadvantages: 'Increases bleeding risk; requires caution with other medicines and monitoring.'
  },
  {
    category: 'Antiplatelet',
    keywords: ['ticagrelor', 'clopidogrel'],
    purpose: 'Used to prevent blood clots, often after heart-related procedures or conditions.',
    usage: 'Taken exactly as prescribed, often alongside other heart medications.',
    advantages: 'Reduces risk of heart attack and stroke in at-risk patients.',
    disadvantages: 'Increases bleeding risk; should not be stopped abruptly without medical advice.'
  },
  {
    category: 'PDE5 Inhibitor',
    keywords: ['sildenafil', 'avanafil', 'tadalafil'],
    purpose: 'Used to treat erectile dysfunction by improving blood flow.',
    usage: 'Taken as needed or as prescribed, typically before activity.',
    advantages: 'Effective for many patients with erectile dysfunction.',
    disadvantages: 'Can cause headache or flushing; dangerous when combined with nitrate medications.'
  },
  {
    category: 'Antifungal',
    keywords: ['fluconazole', 'itraconazole', 'terbinafine'],
    purpose: 'Used to treat fungal infections.',
    usage: 'Taken as a complete course exactly as prescribed.',
    advantages: 'Effective against a range of common fungal infections.',
    disadvantages: 'Can interact with other medications; may affect liver function with prolonged use.'
  },
  {
    category: 'Antiviral',
    keywords: ['acyclovir', 'aciclovir'],
    purpose: 'Used to treat certain viral infections, such as herpes-related infections.',
    usage: 'Taken as prescribed, often started as early as possible during an outbreak.',
    advantages: 'Can reduce severity and duration of certain viral infections.',
    disadvantages: 'Does not cure the underlying viral infection permanently; may cause mild digestive side effects.'
  },
  {
    category: 'Antiparasitic',
    keywords: ['ivermectin', 'albendazole'],
    purpose: 'Used to treat parasitic infections such as worms.',
    usage: 'Usually taken as a short course or single dose as prescribed.',
    advantages: 'Effective at eliminating common parasitic infections.',
    disadvantages: 'May cause mild digestive upset; dosing depends on body weight and infection type.'
  },
  {
    category: 'Cognitive / Dementia-related',
    keywords: ['memantine', 'donepezil'],
    purpose: 'Used to help manage symptoms of Alzheimer\'s disease and certain types of dementia.',
    usage: 'Taken exactly as prescribed, typically as long-term therapy.',
    advantages: 'Can help slow the progression of certain cognitive symptoms.',
    disadvantages: 'Does not cure the underlying condition; may cause dizziness or digestive side effects.'
  },
  {
    category: 'Anti-anxiety / Antidepressant',
    keywords: ['amitriptyline', 'aripiprazole'],
    purpose: 'Used to manage mood-related conditions such as depression or certain anxiety disorders.',
    usage: 'Taken exactly as prescribed; effects may take time to build up.',
    advantages: 'Can meaningfully improve symptoms of mood-related conditions over time.',
    disadvantages: 'May cause drowsiness or other side effects; should not be stopped abruptly without medical guidance.'
  },
  {
    category: 'ADHD Medication',
    keywords: ['methylphenidate'],
    purpose: 'Used to manage symptoms of attention-deficit/hyperactivity disorder (ADHD).',
    usage: 'Taken exactly as prescribed, usually in the morning.',
    advantages: 'Can improve focus and reduce hyperactivity symptoms.',
    disadvantages: 'May affect appetite or sleep; requires monitoring, especially in children.'
  },
  {
    category: 'Opioid Pain Reliever',
    keywords: ['buprenorphine'],
    purpose: 'Used to manage moderate to severe pain, or as part of addiction treatment.',
    usage: 'Taken strictly as prescribed under medical supervision.',
    advantages: 'Effective for pain not controlled by other medications.',
    disadvantages: 'Risk of dependence; requires careful medical supervision.'
  },
  {
    category: 'Anti-addiction / Alcohol dependence',
    keywords: ['acamprosate'],
    purpose: 'Used to help maintain abstinence in people recovering from alcohol dependence.',
    usage: 'Taken as part of a broader treatment and support plan.',
    advantages: 'Can support long-term recovery efforts when combined with counseling.',
    disadvantages: 'Does not treat withdrawal symptoms directly; requires medical supervision.'
  },
  {
    category: 'Vitamin / Supplement',
    keywords: ['methylcobalamin', 'ascorbic'],
    purpose: 'Used to address vitamin deficiencies and support nerve or general health.',
    usage: 'Usually taken daily as directed.',
    advantages: 'Generally well tolerated and helps correct nutritional deficiencies.',
    disadvantages: 'Excessive intake beyond recommended doses is generally unnecessary and provides no added benefit.'
  },
  {
    category: 'Bone Health (Osteoporosis)',
    keywords: ['alendronic'],
    purpose: 'Used to strengthen bones and reduce fracture risk in osteoporosis.',
    usage: 'Usually taken on an empty stomach with plain water, staying upright afterward.',
    advantages: 'Effective at improving bone density over time.',
    disadvantages: 'Can cause digestive irritation; requires correct administration technique.'
  },
  {
    category: 'Vascular Protectant',
    keywords: ['diosmin'],
    purpose: 'Used to support vein health, often for conditions like hemorrhoids or varicose veins.',
    usage: 'Taken as directed, often with meals.',
    advantages: 'May help reduce vein-related discomfort and swelling.',
    disadvantages: 'Generally well tolerated; mild digestive upset possible.'
  },
  {
    category: 'GI Prokinetic / Digestive',
    keywords: ['acotiamide'],
    purpose: 'Used to relieve digestive discomfort and improve stomach motility.',
    usage: 'Usually taken before meals as directed.',
    advantages: 'Can help relieve bloating and digestive discomfort.',
    disadvantages: 'Generally well tolerated; mild side effects possible.'
  },
  {
    category: 'Cough Suppressant / Expectorant',
    keywords: ['guaifenesin', 'phenylephrine'],
    purpose: 'Used to relieve cough and congestion by loosening mucus or reducing nasal swelling.',
    usage: 'Taken as directed, often as part of a combination cough/cold product.',
    advantages: 'Can provide symptomatic relief from cough and congestion.',
    disadvantages: 'May cause mild drowsiness or stomach upset in some people.'
  },
  {
    category: 'Liver / Gallstone Support',
    keywords: ['ursodeoxycholic'],
    purpose: 'Used to help dissolve certain gallstones and support liver-related conditions.',
    usage: 'Taken long-term as prescribed, with regular monitoring.',
    advantages: 'Can help manage certain liver and gallbladder conditions.',
    disadvantages: 'Requires monitoring; not effective for all types of gallstones.'
  },
  {
    category: 'Heart Failure Medication',
    keywords: ['sacubitril'],
    purpose: 'Used to manage chronic heart failure and improve heart function.',
    usage: 'Taken exactly as prescribed, usually alongside other heart medications.',
    advantages: 'Can improve symptoms and reduce hospitalization risk in heart failure.',
    disadvantages: 'Requires careful monitoring of blood pressure and kidney function.'
  },
  {
    category: 'Sleep Aid',
    keywords: ['melatonin'],
    purpose: 'Used to help regulate sleep patterns and manage occasional sleeplessness.',
    usage: 'Usually taken shortly before bedtime.',
    advantages: 'Generally well tolerated for short-term use in sleep difficulties.',
    disadvantages: 'May cause grogginess; not intended for long-term unsupervised use.'
  }
];

module.exports = DRUG_CATEGORIES;