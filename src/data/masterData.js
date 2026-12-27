// PackNest Core Data: Categories, Trip Templates, Default Bags, Family Members,
// Comprehensive Master Packing List (with dedicated Toddler 1–3 yrs section), and Sample Trips.

export const TRIP_TEMPLATES = [
  {
    id: 'home',
    label: 'Home Visit',
    shortLabel: 'Home',
    description: 'Relaxed essentials, gifts for family, house slippers, and comfort items for familiar stays.',
    color: '#A96B3F',
    tint: '#FBF2EA',
    icon: 'Home',
    defaultDays: 5,
    kind: 'destination',
  },
  {
    id: 'beach',
    label: 'Beach',
    shortLabel: 'Beach',
    description: 'Swimwear, reef-safe SPF, towels, flip-flops, waterproof pouches, and sand play.',
    color: '#2F7D85',
    tint: '#EAF5F6',
    icon: 'Umbrella',
    defaultDays: 4,
    kind: 'destination',
  },
  {
    id: 'mountain',
    label: 'Mountain',
    shortLabel: 'Mountain',
    description: 'Warm thermal layers, wool socks, rain shell, hiking shoes, headlamp, and cold-weather gear.',
    color: '#46775C',
    tint: '#EEF5F0',
    icon: 'Mountain',
    defaultDays: 4,
    kind: 'destination',
  },
  {
    id: 'short',
    label: 'Short Trip',
    shortLabel: 'Short',
    description: 'Streamlined 1–3 day light-pack checklist built for carry-on or weekend bags.',
    color: '#C86446',
    tint: '#FBF0EC',
    icon: 'Clock',
    defaultDays: 3,
    kind: 'duration',
  },
  {
    id: 'long',
    label: 'Long Trip',
    shortLabel: 'Long',
    description: '4+ day checklist with extra outfits, laundry supplies, full toiletries, and luggage scale.',
    color: '#73624E',
    tint: '#F4F1EC',
    icon: 'CalendarRange',
    defaultDays: 8,
    kind: 'duration',
  },
  {
    id: 'international',
    label: 'International',
    shortLabel: 'Intl',
    description: 'Passports, visas, travel insurance, universal adapter, local currency, and customs essentials.',
    color: '#4E6288',
    tint: '#EEF2F8',
    icon: 'Globe2',
    defaultDays: 10,
    kind: 'scope',
  },
];

export const TEMPLATE_IDS = TRIP_TEMPLATES.map((t) => t.id);

export const CATEGORIES = [
  { id: 'toddler', label: 'Toddler (1–3 yrs)', icon: 'Baby', isToddler: true },
  { id: 'clothing', label: 'Clothing & Footwear', icon: 'Shirt' },
  { id: 'documents', label: 'Documents & Money', icon: 'FileText' },
  { id: 'toiletries', label: 'Toiletries & Care', icon: 'Sparkles' },
  { id: 'health', label: 'Health & First Aid', icon: 'HeartPulse' },
  { id: 'tech', label: 'Tech & Electronics', icon: 'Smartphone' },
  { id: 'beach', label: 'Beach Essentials', icon: 'Sun' },
  { id: 'mountain', label: 'Mountain & Cold Gear', icon: 'Compass' },
  { id: 'home', label: 'Home Visit & Gifts', icon: 'Gift' },
  { id: 'comfort', label: 'Travel Comfort & Misc', icon: 'Briefcase' },
];

export const DEFAULT_BAGS = [
  'Carry-on',
  'Checked Bag',
  'Diaper Bag',
  'Personal Item',
  'Toiletries Pouch',
  'Gear / Stroller',
];

export const MEMBER_PALETTE = [
  { bg: '#FBF0EC', text: '#A74B31', dot: '#C86446' },
  { bg: '#EEF5F0', text: '#315C45', dot: '#46775C' },
  { bg: '#EEF2F8', text: '#3A4D70', dot: '#4E6288' },
  { bg: '#FDF5E9', text: '#915D1B', dot: '#C5832E' },
  { bg: '#F4F1EC', text: '#564939', dot: '#7A6B58' },
  { bg: '#EAF5F6', text: '#246269', dot: '#2F7D85' },
  { bg: '#F6EEF2', text: '#7C435D', dot: '#9F5D7B' },
];

export const DEFAULT_MEMBERS = [
  { id: 'shared', name: 'Shared', colorIndex: 4, isShared: true },
  { id: 'mom', name: 'Mom', colorIndex: 0 },
  { id: 'dad', name: 'Dad', colorIndex: 2 },
  { id: 'toddler', name: 'Toddler', colorIndex: 3, isToddler: true },
];

// Helper to keep the master list super readable & concise while preserving rich metadata.
const ALL = ['home', 'beach', 'mountain', 'short', 'long', 'international'];
const m = (
  id,
  name,
  category,
  defaultQty,
  defaultAssignee,
  defaultBag,
  tripTypes,
  options = {}
) => ({
  id,
  name,
  category,
  defaultQty,
  defaultAssignee,
  defaultBag,
  tripTypes,
  scaleWithDays: options.scaleWithDays || false,
  notes: options.notes || '',
  isToddler: options.isToddler ?? category === 'toddler',
  isDefault: true,
});

export const INITIAL_MASTER_ITEMS = [
  // =========================
  // CLOTHING & FOOTWEAR
  // =========================
  m('cl-1', 'T-shirts / Everyday tops', 'clothing', 4, 'shared', 'Checked Bag', ALL, {
    scaleWithDays: 'perDay',
    notes: '1 per day + 1 spare',
  }),
  m('cl-2', 'Bottoms (jeans, shorts, joggers)', 'clothing', 3, 'shared', 'Checked Bag', ALL, {
    scaleWithDays: 'per2Days',
  }),
  m('cl-3', 'Underwear', 'clothing', 5, 'shared', 'Checked Bag', ALL, {
    scaleWithDays: 'perDayPlus1',
  }),
  m('cl-4', 'Socks', 'clothing', 4, 'shared', 'Checked Bag', ALL, {
    scaleWithDays: 'perDay',
  }),
  m('cl-5', 'Sleepwear / Pajamas', 'clothing', 2, 'shared', 'Checked Bag', ALL, {
    scaleWithDays: 'per3Days',
  }),
  m('cl-6', 'Light jacket / Cardigan', 'clothing', 1, 'shared', 'Carry-on', ALL, {
    notes: 'Handy for cold planes and evenings',
  }),
  m('cl-7', 'Comfortable walking shoes', 'clothing', 1, 'shared', 'Carry-on', ALL, {
    notes: 'Wear on travel day to save space',
  }),
  m('cl-8', 'Dressy / Dinner outfit', 'clothing', 1, 'shared', 'Checked Bag', ['home', 'long', 'international']),
  m('cl-9', 'Traditional / Festive outfit', 'clothing', 1, 'shared', 'Checked Bag', ['home']),
  m('cl-10', 'Casual sandals / Slip-ons', 'clothing', 1, 'shared', 'Checked Bag', ['home', 'beach', 'long', 'international']),
  m('cl-11', 'Rain jacket / Windbreaker', 'clothing', 1, 'shared', 'Carry-on', ['mountain', 'long', 'international']),
  m('cl-12', 'Sunglasses (with case)', 'clothing', 1, 'shared', 'Personal Item', ['beach', 'mountain', 'long', 'international', 'short']),
  m('cl-13', 'Belt', 'clothing', 1, 'dad', 'Checked Bag', ['home', 'long', 'international']),
  m('cl-14', 'Extra spare outfit in carry-on', 'clothing', 1, 'shared', 'Carry-on', ['long', 'international']),
  m('cl-15', 'Workout / Activewear set', 'clothing', 1, 'shared', 'Checked Bag', ['long', 'mountain']),
  m('cl-16', 'Swimwear', 'clothing', 2, 'shared', 'Checked Bag', ['beach', 'long']),
  m('cl-17', 'Swim cover-up / Sarong', 'clothing', 1, 'mom', 'Checked Bag', ['beach']),
  m('cl-18', 'Sun hat / Baseball cap', 'clothing', 1, 'shared', 'Carry-on', ['beach', 'mountain', 'international', 'long']),
  m('cl-19', 'Laundry bag (dirty clothes)', 'clothing', 1, 'shared', 'Checked Bag', ['home', 'long', 'international', 'beach', 'mountain']),

  // =========================
  // DOCUMENTS & MONEY
  // =========================
  m('doc-1', 'Government ID / Driver’s license', 'documents', 2, 'shared', 'Personal Item', ALL),
  m('doc-2', 'Passports (all travelers)', 'documents', 3, 'shared', 'Personal Item', ['international'], {
    notes: 'Check 6+ months validity before expiry',
  }),
  m('doc-3', 'Visas / e-Visa printed copies', 'documents', 1, 'shared', 'Personal Item', ['international']),
  m('doc-4', 'Flight / Train boarding passes', 'documents', 1, 'shared', 'Personal Item', ALL, {
    notes: 'Save offline PDFs on phone too',
  }),
  m('doc-5', 'Hotel / Stay booking confirmations', 'documents', 1, 'shared', 'Personal Item', ALL),
  m('doc-6', 'Credit & debit cards', 'documents', 2, 'shared', 'Personal Item', ALL, {
    notes: 'Enable international usage if going abroad',
  }),
  m('doc-7', 'Local currency / Cash', 'documents', 1, 'shared', 'Personal Item', ALL),
  m('doc-8', 'Travel insurance policy', 'documents', 1, 'shared', 'Personal Item', ['international', 'mountain']),
  m('doc-9', 'Health insurance cards', 'documents', 1, 'shared', 'Personal Item', ALL),
  m('doc-10', 'Toddler birth certificate copy', 'documents', 1, 'toddler', 'Personal Item', ['international', 'short', 'long', 'home'], {
    isToddler: true,
    notes: 'Useful for domestic airline age verification & customs',
  }),
  m('doc-11', 'Toddler vaccination card copy', 'documents', 1, 'toddler', 'Personal Item', ['international', 'home', 'long'], {
    isToddler: true,
  }),
  m('doc-12', 'Spare passport photos', 'documents', 4, 'shared', 'Personal Item', ['international']),
  m('doc-13', 'International driving permit', 'documents', 1, 'dad', 'Personal Item', ['international']),
  m('doc-14', 'Emergency contacts note', 'documents', 1, 'shared', 'Personal Item', ['international', 'mountain']),
  m('doc-15', 'Black pen (for customs/forms)', 'documents', 1, 'shared', 'Personal Item', ['international']),

  // =========================
  // TOILETRIES & PERSONAL CARE
  // =========================
  m('toi-1', 'Toothbrushes', 'toiletries', 2, 'shared', 'Toiletries Pouch', ALL),
  m('toi-2', 'Toothpaste', 'toiletries', 1, 'shared', 'Toiletries Pouch', ALL),
  m('toi-3', 'Dental floss', 'toiletries', 1, 'shared', 'Toiletries Pouch', ['long', 'international']),
  m('toi-4', 'Face wash / Cleanser', 'toiletries', 1, 'shared', 'Toiletries Pouch', ALL),
  m('toi-5', 'Moisturizer / Lotion', 'toiletries', 1, 'shared', 'Toiletries Pouch', ALL),
  m('toi-6', 'Body wash / Soap bar', 'toiletries', 1, 'shared', 'Toiletries Pouch', ALL),
  m('toi-7', 'Shampoo', 'toiletries', 1, 'shared', 'Toiletries Pouch', ALL, {
    notes: 'Travel size under 100ml for carry-on',
  }),
  m('toi-8', 'Conditioner', 'toiletries', 1, 'mom', 'Toiletries Pouch', ['home', 'beach', 'long', 'international']),
  m('toi-9', 'Deodorant', 'toiletries', 2, 'shared', 'Toiletries Pouch', ALL),
  m('toi-10', 'Razor & shaving cream', 'toiletries', 1, 'dad', 'Toiletries Pouch', ['home', 'long', 'international']),
  m('toi-11', 'Hairbrush / Comb', 'toiletries', 1, 'shared', 'Toiletries Pouch', ALL),
  m('toi-12', 'Hair ties & clips', 'toiletries', 1, 'mom', 'Toiletries Pouch', ALL),
  m('toi-13', 'Lip balm', 'toiletries', 1, 'shared', 'Personal Item', ALL),
  m('toi-14', 'Sunscreen SPF 50+', 'toiletries', 1, 'shared', 'Toiletries Pouch', ['beach', 'mountain', 'long', 'international', 'short']),
  m('toi-15', 'Hand sanitizer', 'toiletries', 1, 'shared', 'Personal Item', ALL),
  m('toi-16', 'Pocket tissues', 'toiletries', 2, 'shared', 'Personal Item', ALL),
  m('toi-17', 'Wet wipes (adults)', 'toiletries', 1, 'shared', 'Carry-on', ALL),
  m('toi-18', 'Skincare / Makeup essentials', 'toiletries', 1, 'mom', 'Toiletries Pouch', ['home', 'long', 'international', 'beach']),
  m('toi-19', 'Sanitary pads / Tampons', 'toiletries', 1, 'mom', 'Toiletries Pouch', ['home', 'long', 'international', 'beach', 'mountain']),
  m('toi-20', 'Contact lenses, solution & case', 'toiletries', 1, 'shared', 'Carry-on', ALL, {
    notes: 'Keep spare glasses handy too',
  }),
  m('toi-21', 'Nail clipper & tweezers', 'toiletries', 1, 'shared', 'Toiletries Pouch', ['home', 'long', 'international']),
  m('toi-22', 'Perfume / Travel mist', 'toiletries', 1, 'shared', 'Toiletries Pouch', ['home', 'long', 'international']),
  m('toi-23', 'Insect / Mosquito repellent', 'toiletries', 1, 'shared', 'Toiletries Pouch', ['beach', 'mountain', 'home', 'international']),
  m('toi-24', 'Quick-dry travel towel', 'toiletries', 1, 'shared', 'Checked Bag', ['beach', 'mountain']),
  m('toi-25', 'Travel detergent sheets', 'toiletries', 1, 'shared', 'Checked Bag', ['long', 'international', 'home']),

  // =========================
  // HEALTH & FIRST AID
  // =========================
  m('hlt-1', 'Daily prescription medications', 'health', 1, 'shared', 'Carry-on', ALL, {
    notes: 'Always pack in carry-on with prescription photo',
  }),
  m('hlt-2', 'Pain & fever reliever (adult)', 'health', 1, 'shared', 'Carry-on', ALL),
  m('hlt-3', 'Antihistamine / Allergy meds', 'health', 1, 'shared', 'Carry-on', ALL),
  m('hlt-4', 'Band-aids (assorted sizes)', 'health', 1, 'shared', 'Toiletries Pouch', ALL),
  m('hlt-5', 'Antiseptic wipes / Cream', 'health', 1, 'shared', 'Toiletries Pouch', ['mountain', 'beach', 'long', 'international']),
  m('hlt-6', 'Digital thermometer', 'health', 1, 'shared', 'Toiletries Pouch', ALL),
  m('hlt-7', 'ORS / Electrolyte sachets', 'health', 4, 'shared', 'Carry-on', ['beach', 'mountain', 'long', 'international', 'home']),
  m('hlt-8', 'Motion sickness tablets', 'health', 1, 'shared', 'Personal Item', ['mountain', 'international', 'beach']),
  m('hlt-9', 'Cold, cough & throat lozenges', 'health', 1, 'shared', 'Carry-on', ['mountain', 'long', 'international', 'home']),
  m('hlt-10', 'Antacid / Stomach relief', 'health', 1, 'shared', 'Carry-on', ALL),
  m('hlt-11', 'Blister plasters', 'health', 1, 'shared', 'Personal Item', ['mountain', 'international', 'long']),
  m('hlt-12', 'Hydrocortisone / Anti-itch cream', 'health', 1, 'shared', 'Toiletries Pouch', ['beach', 'mountain', 'international']),
  m('hlt-13', 'Daily vitamins / Supplements', 'health', 1, 'shared', 'Carry-on', ['home', 'long', 'international']),
  m('hlt-14', 'Face masks (spare)', 'health', 4, 'shared', 'Personal Item', ['international', 'long']),

  // =========================
  // TECH & ELECTRONICS
  // =========================
  m('tch-1', 'Smartphones', 'tech', 2, 'shared', 'Personal Item', ALL),
  m('tch-2', 'Phone chargers & cables', 'tech', 2, 'shared', 'Carry-on', ALL),
  m('tch-3', 'Portable power bank', 'tech', 1, 'shared', 'Carry-on', ALL, {
    notes: 'Must go in carry-on (never checked bag)',
  }),
  m('tch-4', 'Multi-port USB wall charger', 'tech', 1, 'shared', 'Carry-on', ALL),
  m('tch-5', 'Universal travel power adapter', 'tech', 1, 'shared', 'Carry-on', ['international'], {
    notes: 'Check plug type for destination country',
  }),
  m('tch-6', 'Earphones / Noise-canceling headphones', 'tech', 2, 'shared', 'Personal Item', ALL),
  m('tch-7', 'Laptop & charger', 'tech', 1, 'dad', 'Carry-on', ['home', 'long', 'international']),
  m('tch-8', 'Tablet & charger', 'tech', 1, 'shared', 'Carry-on', ['home', 'long', 'international', 'short']),
  m('tch-9', 'Camera, SD card & charger', 'tech', 1, 'shared', 'Carry-on', ['beach', 'mountain', 'international']),
  m('tch-10', 'Smartwatch charger', 'tech', 1, 'shared', 'Carry-on', ['home', 'long', 'international', 'short']),
  m('tch-11', 'E-reader / Kindle', 'tech', 1, 'mom', 'Personal Item', ['beach', 'long', 'international']),
  m('tch-12', 'Luggage tags & trackers (AirTag)', 'tech', 2, 'shared', 'Checked Bag', ['long', 'international', 'home']),
  m('tch-13', 'Portable digital luggage scale', 'tech', 1, 'shared', 'Checked Bag', ['international', 'long']),
  m('tch-14', 'Offline maps & shows downloaded', 'tech', 1, 'shared', 'Personal Item', ['mountain', 'international', 'long']),
  m('tch-15', 'SIM ejector pin / eSIM setup', 'tech', 1, 'dad', 'Personal Item', ['international']),

  // =========================
  // TODDLER (1–3 YEARS)
  // =========================
  // Clothing & Shoes
  m('td-1', 'Toddler daytime outfits', 'toddler', 5, 'toddler', 'Checked Bag', ALL, {
    scaleWithDays: 'perDayPlus2',
    notes: 'Spills happen — pack 1–2 extra outfits',
  }),
  m('td-2', 'Spare toddler outfit in diaper bag', 'toddler', 2, 'toddler', 'Diaper Bag', ALL, {
    notes: 'Keep easy to reach during flights/drives',
  }),
  m('td-3', 'Toddler pajamas / Sleep sack', 'toddler', 2, 'toddler', 'Checked Bag', ALL, {
    scaleWithDays: 'per3Days',
  }),
  m('td-4', 'Toddler underwear / Training pants', 'toddler', 5, 'toddler', 'Checked Bag', ALL, {
    scaleWithDays: 'perDayPlus2',
  }),
  m('td-5', 'Toddler socks (grippy)', 'toddler', 5, 'toddler', 'Checked Bag', ALL, {
    scaleWithDays: 'perDayPlus1',
  }),
  m('td-6', 'Toddler warm sweater / Jacket', 'toddler', 1, 'toddler', 'Carry-on', ALL),
  m('td-7', 'Toddler thermal layers & wool socks', 'toddler', 2, 'toddler', 'Checked Bag', ['mountain']),
  m('td-8', 'Toddler beanie, mittens & scarf', 'toddler', 1, 'toddler', 'Carry-on', ['mountain']),
  m('td-9', 'Toddler everyday sneakers', 'toddler', 1, 'toddler', 'Carry-on', ALL),
  m('td-10', 'Toddler sandals / Water shoes', 'toddler', 1, 'toddler', 'Checked Bag', ['beach', 'home', 'long', 'international']),
  m('td-11', 'Toddler sun hat (with chin strap)', 'toddler', 1, 'toddler', 'Diaper Bag', ['beach', 'mountain', 'home', 'international', 'short', 'long']),
  m('td-12', 'Toddler swimsuit & UV rash guard', 'toddler', 2, 'toddler', 'Checked Bag', ['beach', 'long']),
  m('td-13', 'Toddler festive / family outfit', 'toddler', 1, 'toddler', 'Checked Bag', ['home']),
  m('td-14', 'Toddler rain jacket / Boots', 'toddler', 1, 'toddler', 'Checked Bag', ['mountain', 'long']),

  // Diapers & Potty Gear
  m('td-15', 'Daytime diapers / Pull-ups', 'toddler', 18, 'toddler', 'Checked Bag', ALL, {
    scaleWithDays: 'diapersPerDay',
    notes: 'Carry 6–8 in diaper bag + rest in suitcase',
  }),
  m('td-16', 'Overnight diapers', 'toddler', 4, 'toddler', 'Checked Bag', ALL, {
    scaleWithDays: 'perNight',
  }),
  m('td-17', 'Swim diapers', 'toddler', 6, 'toddler', 'Checked Bag', ['beach']),
  m('td-18', 'Baby wipes (full pack + travel pack)', 'toddler', 2, 'toddler', 'Diaper Bag', ALL, {
    scaleWithDays: 'per4Days',
  }),
  m('td-19', 'Foldable travel changing mat', 'toddler', 1, 'toddler', 'Diaper Bag', ALL),
  m('td-20', 'Diaper rash cream', 'toddler', 1, 'toddler', 'Diaper Bag', ALL),
  m('td-21', 'Disposable diaper / wet bags', 'toddler', 1, 'toddler', 'Diaper Bag', ALL, {
    notes: 'Great for soiled clothes too',
  }),
  m('td-22', 'Folding travel potty / Seat reducer', 'toddler', 1, 'toddler', 'Gear / Stroller', ['home', 'long', 'international', 'mountain', 'beach'], {
    notes: 'Very reassuring for toddlers using unfamiliar bathrooms',
  }),
  m('td-23', 'Disposable potty liners', 'toddler', 10, 'toddler', 'Diaper Bag', ['long', 'international', 'mountain', 'beach', 'short']),
  m('td-24', 'Waterproof bed mat / Pee pad', 'toddler', 1, 'toddler', 'Checked Bag', ['home', 'long', 'international']),

  // Feeding & Snacks
  m('td-25', 'Sippy cup / Straw water bottle', 'toddler', 2, 'toddler', 'Diaper Bag', ALL, {
    notes: 'Help relieve ear pressure on takeoff/landing',
  }),
  m('td-26', 'Spill-proof snack cup', 'toddler', 1, 'toddler', 'Diaper Bag', ALL),
  m('td-27', 'Familiar toddler snacks (puffs, crackers, pouches)', 'toddler', 6, 'toddler', 'Diaper Bag', ALL, {
    scaleWithDays: 'perDay',
    notes: 'Life-saver during delays and transit',
  }),
  m('td-28', 'Toddler spoon, fork & silicone bib', 'toddler', 1, 'toddler', 'Diaper Bag', ALL),
  m('td-29', 'Silicone roll-up placemat', 'toddler', 1, 'toddler', 'Diaper Bag', ['beach', 'long', 'international', 'short']),
  m('td-30', 'Travel dish soap & mini bottle brush', 'toddler', 1, 'toddler', 'Toiletries Pouch', ['home', 'long', 'international', 'beach', 'mountain']),
  m('td-31', 'Toddler milk / Shelf-stable milk boxes', 'toddler', 4, 'toddler', 'Carry-on', ALL, {
    notes: 'Allowed through airport security for toddlers',
  }),

  // Sleep & Comfort
  m('td-32', 'Favorite plush toy / Lovey', 'toddler', 1, 'toddler', 'Diaper Bag', ALL, {
    notes: 'Double-check it isn’t left behind at checkout!',
  }),
  m('td-33', 'Light crib blanket / Muslin sheet', 'toddler', 1, 'toddler', 'Checked Bag', ['home', 'long', 'international', 'mountain']),
  m('td-34', 'Portable white noise machine + charger', 'toddler', 1, 'toddler', 'Carry-on', ALL),
  m('td-35', 'Plug-in nightlight', 'toddler', 1, 'toddler', 'Checked Bag', ['home', 'long', 'international']),
  m('td-36', 'Pacifier + clip (if used)', 'toddler', 2, 'toddler', 'Diaper Bag', ALL),
  m('td-37', 'Travel crib / Inflatable bed rail', 'toddler', 1, 'toddler', 'Gear / Stroller', ['home', 'long', 'mountain', 'beach']),

  // Toddler Care & Health
  m('td-38', 'Toddler fever/pain syrup + syringe', 'toddler', 1, 'toddler', 'Carry-on', ALL),
  m('td-39', 'Saline nasal spray', 'toddler', 1, 'toddler', 'Diaper Bag', ALL),
  m('td-40', 'Gentle toddler wash & lotion', 'toddler', 1, 'toddler', 'Toiletries Pouch', ALL),
  m('td-41', 'Toddler toothbrush & training toothpaste', 'toddler', 1, 'toddler', 'Toiletries Pouch', ALL),
  m('td-42', 'Toddler sunscreen (mineral SPF 50)', 'toddler', 1, 'toddler', 'Diaper Bag', ['beach', 'mountain', 'long', 'international', 'short']),
  m('td-43', 'Kid-safe mosquito repellent / patches', 'toddler', 1, 'toddler', 'Diaper Bag', ['beach', 'mountain', 'home', 'international']),
  m('td-44', 'Kid band-aids & nail trimmer', 'toddler', 1, 'toddler', 'Toiletries Pouch', ALL),

  // Gear & Play
  m('td-45', 'Compact travel stroller', 'toddler', 1, 'toddler', 'Gear / Stroller', ALL, {
    notes: 'Gate-checkable for flights',
  }),
  m('td-46', 'Stroller rain cover / Clip-on fan', 'toddler', 1, 'toddler', 'Gear / Stroller', ['beach', 'mountain', 'international', 'long']),
  m('td-47', 'Toddler carrier / Hip seat', 'toddler', 1, 'toddler', 'Gear / Stroller', ['mountain', 'international', 'beach', 'short']),
  m('td-48', 'Car seat / Portable travel vest', 'toddler', 1, 'toddler', 'Gear / Stroller', ['home', 'mountain', 'international', 'long']),
  m('td-49', 'Quiet board books (2–3)', 'toddler', 3, 'toddler', 'Diaper Bag', ALL),
  m('td-50', 'Mess-free coloring / Water Wow book', 'toddler', 1, 'toddler', 'Diaper Bag', ALL),
  m('td-51', 'Reusable stickers / Window clings', 'toddler', 1, 'toddler', 'Diaper Bag', ALL, {
    notes: 'Great for airplane tray tables and windows',
  }),
  m('td-52', 'Small favorite cars / figurines', 'toddler', 3, 'toddler', 'Diaper Bag', ALL),
  m('td-53', 'Toddler volume-limited headphones', 'toddler', 1, 'toddler', 'Diaper Bag', ['international', 'long', 'short']),

  // =========================
  // BEACH ESSENTIALS
  // =========================
  m('bch-1', 'Beach towels', 'beach', 3, 'shared', 'Checked Bag', ['beach']),
  m('bch-2', 'Mesh beach tote bag', 'beach', 1, 'shared', 'Checked Bag', ['beach']),
  m('bch-3', 'Waterproof phone pouch', 'beach', 2, 'shared', 'Personal Item', ['beach']),
  m('bch-4', 'Flip-flops / Water shoes', 'beach', 2, 'shared', 'Checked Bag', ['beach']),
  m('bch-5', 'Reef-safe sunscreen', 'beach', 1, 'shared', 'Checked Bag', ['beach']),
  m('bch-6', 'After-sun / Aloe vera gel', 'beach', 1, 'shared', 'Toiletries Pouch', ['beach']),
  m('bch-7', 'Goggles / Snorkel mask', 'beach', 2, 'shared', 'Checked Bag', ['beach']),
  m('bch-8', 'Toddler sand toys & foldable bucket', 'beach', 1, 'toddler', 'Checked Bag', ['beach'], {
    isToddler: true,
  }),
  m('bch-9', 'Swim floaties / Puddle jumper', 'beach', 1, 'toddler', 'Checked Bag', ['beach'], {
    isToddler: true,
  }),
  m('bch-10', 'Pop-up beach shade / Umbrella', 'beach', 1, 'dad', 'Gear / Stroller', ['beach']),
  m('bch-11', 'Insulated cooler bag', 'beach', 1, 'shared', 'Checked Bag', ['beach']),
  m('bch-12', 'Wet-dry swimwear bag', 'beach', 1, 'shared', 'Checked Bag', ['beach']),

  // =========================
  // MOUNTAIN & COLD GEAR
  // =========================
  m('mtn-1', 'Thermal base layers (top & bottom)', 'mountain', 2, 'shared', 'Checked Bag', ['mountain']),
  m('mtn-2', 'Fleece / Down puffer jacket', 'mountain', 2, 'shared', 'Carry-on', ['mountain']),
  m('mtn-3', 'Waterproof hiking boots / shoes', 'mountain', 2, 'shared', 'Checked Bag', ['mountain']),
  m('mtn-4', 'Wool hiking socks', 'mountain', 3, 'shared', 'Checked Bag', ['mountain']),
  m('mtn-5', 'Warm beanie / Knit cap', 'mountain', 2, 'shared', 'Carry-on', ['mountain']),
  m('mtn-6', 'Insulated gloves', 'mountain', 2, 'shared', 'Carry-on', ['mountain']),
  m('mtn-7', 'Neck gaiter / Scarf', 'mountain', 2, 'shared', 'Carry-on', ['mountain']),
  m('mtn-8', 'Daypack / Hiking backpack', 'mountain', 1, 'dad', 'Carry-on', ['mountain']),
  m('mtn-9', 'Headlamp / Compact flashlight', 'mountain', 1, 'dad', 'Carry-on', ['mountain']),
  m('mtn-10', 'Rain ponchos', 'mountain', 2, 'shared', 'Carry-on', ['mountain']),
  m('mtn-11', 'Trail mix / Energy bars', 'mountain', 4, 'shared', 'Personal Item', ['mountain']),
  m('mtn-12', 'Hand warmers (disposable)', 'mountain', 4, 'shared', 'Carry-on', ['mountain']),
  m('mtn-13', 'Insulated thermos / Flask', 'mountain', 1, 'shared', 'Carry-on', ['mountain']),

  // =========================
  // HOME VISIT & GIFTS
  // =========================
  m('hm-1', 'Gifts & sweets for family', 'home', 1, 'shared', 'Checked Bag', ['home']),
  m('hm-2', 'House slippers', 'home', 2, 'shared', 'Checked Bag', ['home']),
  m('hm-3', 'Favorite tea / coffee / snacks to share', 'home', 1, 'shared', 'Checked Bag', ['home']),
  m('hm-4', 'Printed family photos / Keepsakes', 'home', 1, 'mom', 'Carry-on', ['home']),
  m('hm-5', 'Extra reusable tote for return goodies', 'home', 2, 'shared', 'Checked Bag', ['home']),
  m('hm-6', 'Spare phone charger (leave at home)', 'home', 1, 'shared', 'Carry-on', ['home']),
  m('hm-7', 'Comfortable loungewear sets', 'home', 2, 'shared', 'Checked Bag', ['home']),

  // =========================
  // TRAVEL COMFORT & MISC
  // =========================
  m('msc-1', 'Reusable water bottles (adults)', 'comfort', 2, 'shared', 'Personal Item', ALL),
  m('msc-2', 'Neck pillow, eye mask & earplugs', 'comfort', 1, 'shared', 'Carry-on', ['international', 'long', 'mountain']),
  m('msc-3', 'Compression socks (for flights)', 'comfort', 1, 'shared', 'Carry-on', ['international', 'long']),
  m('msc-4', 'Packing cubes set', 'comfort', 1, 'shared', 'Checked Bag', ALL),
  m('msc-5', 'Foldable extra duffel / shopping tote', 'comfort', 1, 'shared', 'Checked Bag', ['home', 'long', 'international', 'beach']),
  m('msc-6', 'Zip-lock bags (assorted)', 'comfort', 6, 'shared', 'Carry-on', ALL, {
    notes: 'Useful for snacks, leaks, and wet items',
  }),
  m('msc-7', 'Compact travel umbrella', 'comfort', 1, 'shared', 'Carry-on', ['home', 'mountain', 'international', 'long']),
  m('msc-8', 'Luggage locks / TSA padlock', 'comfort', 2, 'shared', 'Checked Bag', ['international', 'long', 'home']),
  m('msc-9', 'Transit snacks (nuts, biscuits, fruit)', 'comfort', 2, 'shared', 'Personal Item', ALL),
  m('msc-10', 'Mini sewing kit & safety pins', 'comfort', 1, 'mom', 'Toiletries Pouch', ['home', 'long', 'international']),
  m('msc-11', 'Car window sunshades', 'comfort', 2, 'dad', 'Gear / Stroller', ['short', 'home', 'beach', 'mountain']),
];

export function scaleQuantity(item, days) {
  const safeDays = Math.max(1, Number(days) || 1);
  switch (item.scaleWithDays) {
    case 'perDay':
      return Math.max(1, safeDays);
    case 'perDayPlus1':
      return Math.max(2, safeDays + 1);
    case 'perDayPlus2':
      return Math.max(2, safeDays + 2);
    case 'per2Days':
      return Math.max(1, Math.ceil(safeDays / 2));
    case 'per3Days':
      return Math.max(1, Math.ceil(safeDays / 3));
    case 'per4Days':
      return Math.max(1, Math.ceil(safeDays / 4));
    case 'perNight':
      return Math.max(1, safeDays);
    case 'diapersPerDay':
      return Math.max(6, safeDays * 6);
    default:
      return Math.max(1, Number(item.defaultQty) || 1);
  }
}

export function buildTripItemsFromMaster(masterItems, tripTypes, days, includeToddler = true) {
  const activeTypes = new Set(tripTypes.length > 0 ? tripTypes : ['short']);
  const filtered = masterItems.filter((item) => {
    if (item.isToddler && !includeToddler) return false;
    return item.tripTypes.some((tag) => activeTypes.has(tag));
  });

  return filtered.map((item) => ({
    id: `ti-${item.id}-${Math.random().toString(36).slice(2, 7)}`,
    masterItemId: item.id,
    name: item.name,
    category: item.category,
    qty: scaleQuantity(item, days),
    assignee: item.defaultAssignee || 'shared',
    bag: item.defaultBag || 'Checked Bag',
    notes: item.notes || '',
    packed: false,
    packedBy: null,
    isToddler: !!item.isToddler,
  }));
}

export function createInitialTrips(masterItems) {
  const goaItems = buildTripItemsFromMaster(masterItems, ['beach', 'short'], 3, true);
  // Pre-check a few items so the trip feels alive on first visit
  ['cl-1', 'cl-3', 'doc-1', 'td-1', 'td-15', 'td-25', 'bch-1', 'bch-8', 'tch-1', 'tch-2'].forEach(
    (mId, idx) => {
      const target = goaItems.find((i) => i.masterItemId === mId);
      if (target) {
        target.packed = true;
        target.packedBy = idx % 2 === 0 ? 'Mom' : 'Dad';
      }
    }
  );

  const homeItems = buildTripItemsFromMaster(masterItems, ['home', 'long'], 7, true);
  ['doc-1', 'hm-1', 'hm-4', 'td-32'].forEach((mId) => {
    const target = homeItems.find((i) => i.masterItemId === mId);
    if (target) {
      target.packed = true;
      target.packedBy = 'Mom';
    }
  });

  return [
    {
      id: 'trip-goa-beach',
      name: 'Beach Weekend',
      destination: 'Goa, India',
      startDate: '2027-01-15',
      endDate: '2027-01-18',
      days: 3,
      tripTypes: ['beach', 'short'],
      includeToddler: true,
      travelerIds: ['mom', 'dad', 'toddler'],
      notes: 'Early morning flight — pack snacks & water bottle at the top of the diaper bag.',
      items: goaItems,
      createdAt: '2026-12-27T08:00:00Z',
    },
    {
      id: 'trip-home-visit',
      name: 'Family Home Visit',
      destination: 'Parents’ Home',
      startDate: '2027-02-05',
      endDate: '2027-02-12',
      days: 7,
      tripTypes: ['home', 'long'],
      includeToddler: true,
      travelerIds: ['mom', 'dad', 'toddler'],
      notes: 'Bring the extra foldable tote for homemade snacks on the way back!',
      items: homeItems,
      createdAt: '2026-12-26T08:00:00Z',
    },
  ];
}

export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function createInitialRoomState(roomCode = generateRoomCode()) {
  const masterItems = INITIAL_MASTER_ITEMS.map((item) => ({ ...item }));
  return {
    roomCode,
    familyName: 'Our Family Nest',
    updatedAt: Date.now(),
    members: DEFAULT_MEMBERS.map((m) => ({ ...m })),
    bags: [...DEFAULT_BAGS],
    masterItems,
    trips: createInitialTrips(masterItems),
  };
}
