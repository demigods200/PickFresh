// Mock Products Data (for Browse, StoreProducts, Favourites, PickPage)
export const mockProducts = [
  // Apples (Pome)
  {
    id: 'product-001',
    name: 'Fuji Apples',
    photos: ['default-product-image'],
    seller: 'Maria\'s Fruit Basket',
    address: {
      street: '7736 Chimineas Ave',
      city: 'Reseda',
      state: 'CA',
      country: 'USA',
      zipcode: '91335'
    },
    price: 1200,
    quantity: 3,
    unit: 'pcs',
    size: 'Medium',
    bagsAvailable: 5,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Pome',
    type: 'apples',
    variety: 'Fuji',
    description: 'Sweet and crisp Fuji apples, perfect for eating fresh or baking.',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-10T10:00:00Z'
  },
  {
    id: 'product-002',
    name: 'Honey Crisp Apples',
    photos: ['default-product-image'],
    seller: 'Uncle Joe\'s Orchard',
    address: {
      street: '20027 Arminta St',
      city: 'Winnetka',
      state: 'CA',
      country: 'USA',
      zipcode: '91306'
    },
    price: 1000,
    quantity: 5,
    unit: 'pcs',
    size: 'Small',
    bagsAvailable: 8,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '08:00',
      endTime: '18:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Pome',
    type: 'apples',
    variety: 'Honey Crisp',
    description: 'Exceptionally crisp and sweet Honey Crisp apples.',
    createdAt: '2024-01-09T14:30:00Z',
    updatedAt: '2024-01-09T14:30:00Z'
  },
  {
    id: 'product-003',
    name: 'Red Delicious Apples',
    photos: ['default-product-image'],
    seller: 'Nina\'s Fresh Picks',
    address: {
      street: '20219 Blythe St',
      city: 'Winnetka',
      state: 'CA',
      country: 'USA',
      zipcode: '91306'
    },
    price: 800,
    quantity: 4,
    unit: 'pcs',
    size: 'Large',
    bagsAvailable: 6,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Pome',
    type: 'apples',
    variety: 'Red Delicious',
    description: 'Classic Red Delicious apples with a sweet, mild flavor.',
    createdAt: '2024-01-08T11:15:00Z',
    updatedAt: '2024-01-08T11:15:00Z'
  },

  // Oranges (Citrus)
  {
    id: 'product-004',
    name: 'Blood Oranges',
    photos: ['default-product-image'],
    seller: 'Maria\'s Fruit Basket',
    address: {
      street: '7725 Chimineas Ave',
      city: 'Reseda',
      state: 'CA',
      country: 'USA',
      zipcode: '91335'
    },
    price: 3500,
    quantity: 2,
    unit: 'kg',
    size: 'Medium',
    bagsAvailable: 3,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Citrus',
    type: 'oranges',
    variety: 'Blood Orange',
    description: 'Sweet and tangy blood oranges with beautiful red flesh.',
    createdAt: '2024-01-08T11:15:00Z',
    updatedAt: '2024-01-08T11:15:00Z'
  },
  {
    id: 'product-005',
    name: 'Navel Oranges',
    photos: ['default-product-image'],
    seller: 'Uncle Joe\'s Orchard',
    address: {
      street: '20033 Arminta St',
      city: 'Winnetka',
      state: 'CA',
      country: 'USA',
      zipcode: '91306'
    },
    price: 3000,
    quantity: 3,
    unit: 'kg',
    size: 'Large',
    bagsAvailable: 4,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '08:00',
      endTime: '18:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Citrus',
    type: 'oranges',
    variety: 'Navel',
    description: 'Sweet and seedless navel oranges, perfect for juicing.',
    createdAt: '2024-01-07T16:45:00Z',
    updatedAt: '2024-01-07T16:45:00Z'
  },
  {
    id: 'product-006',
    name: 'Valencia Oranges',
    photos: ['default-product-image'],
    seller: 'Leo the Fruit Guy',
    address: {
      street: '20208 Blythe St',
      city: 'Winnetka',
      state: 'CA',
      country: 'USA',
      zipcode: '91306'
    },
    price: 2800,
    quantity: 2,
    unit: 'kg',
    size: 'Medium',
    bagsAvailable: 3,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Citrus',
    type: 'oranges',
    variety: 'Valencia',
    description: 'Late-season Valencia oranges with excellent juicing qualities.',
    createdAt: '2024-01-06T13:20:00Z',
    updatedAt: '2024-01-06T13:20:00Z'
  },

  // Bananas (Tropical)
  {
    id: 'product-007',
    name: 'Cavendish Bananas',
    photos: ['default-product-image'],
    seller: 'Maria\'s Fruit Basket',
    address: {
      street: '7736 Amigo Ave',
      city: 'Reseda',
      state: 'CA',
      country: 'USA',
      zipcode: '91335'
    },
    price: 2500,
    quantity: 4,
    unit: 'kg',
    size: 'Large',
    bagsAvailable: 6,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Tropical',
    type: 'bananas',
    variety: 'Cavendish',
    description: 'Perfectly ripe Cavendish bananas, great for smoothies or eating fresh.',
    createdAt: '2024-01-07T16:45:00Z',
    updatedAt: '2024-01-07T16:45:00Z'
  },
  {
    id: 'product-008',
    name: 'Plantain Bananas',
    photos: ['default-product-image'],
    seller: 'Uncle Joe\'s Orchard',
    address: {
      street: '20036 Arminta St',
      city: 'Winnetka',
      state: 'CA',
      country: 'USA',
      zipcode: '91306'
    },
    price: 2200,
    quantity: 3,
    unit: 'kg',
    size: 'Large',
    bagsAvailable: 4,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '08:00',
      endTime: '18:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Tropical',
    type: 'bananas',
    variety: 'Plantain',
    description: 'Starchy plantains perfect for cooking and frying.',
    createdAt: '2024-01-06T13:20:00Z',
    updatedAt: '2024-01-06T13:20:00Z'
  },

  // Mangoes (Tropical)
  {
    id: 'product-009',
    name: 'Haden Mangoes',
    photos: ['default-product-image'],
    seller: 'Maria\'s Fruit Basket',
    address: {
      street: '7745 Yolanda Ave',
      city: 'Reseda',
      state: 'CA',
      country: 'USA',
      zipcode: '91335'
    },
    price: 4000,
    quantity: 3,
    unit: 'kg',
    size: 'Medium',
    bagsAvailable: 4,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Tropical',
    type: 'mangoes',
    variety: 'Haden',
    description: 'Sweet and juicy Haden mangoes, perfect for tropical dishes.',
    createdAt: '2024-01-06T13:20:00Z',
    updatedAt: '2024-01-06T13:20:00Z'
  },
  {
    id: 'product-010',
    name: 'Tommy Atkins Mangoes',
    photos: ['default-product-image'],
    seller: 'Uncle Joe\'s Orchard',
    address: {
      street: '20317 Arminta St',
      city: 'Winnetka',
      state: 'CA',
      country: 'USA',
      zipcode: '91306'
    },
    price: 3800,
    quantity: 2,
    unit: 'kg',
    size: 'Large',
    bagsAvailable: 3,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '08:00',
      endTime: '18:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Tropical',
    type: 'mangoes',
    variety: 'Tommy Atkins',
    description: 'Firm and sweet Tommy Atkins mangoes with excellent shelf life.',
    createdAt: '2024-01-05T14:30:00Z',
    updatedAt: '2024-01-05T14:30:00Z'
  },

  // Peaches (Stone)
  {
    id: 'product-011',
    name: 'Yellow Peaches',
    photos: ['default-product-image'],
    seller: 'Fresh Valley Farms',
    address: {
      street: '123 Peach Lane',
      city: 'Fresno',
      state: 'CA',
      country: 'USA',
      zipcode: '93710'
    },
    price: 2800,
    quantity: 4,
    unit: 'kg',
    size: 'Medium',
    bagsAvailable: 5,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Stone',
    type: 'peaches',
    variety: 'Yellow',
    description: 'Juicy yellow peaches with a perfect balance of sweetness and acidity.',
    createdAt: '2024-01-04T10:15:00Z',
    updatedAt: '2024-01-04T10:15:00Z'
  },
  {
    id: 'product-012',
    name: 'White Peaches',
    photos: ['default-product-image'],
    seller: 'Sunset Orchard',
    address: {
      street: '456 Orchard Drive',
      city: 'Modesto',
      state: 'CA',
      country: 'USA',
      zipcode: '95350'
    },
    price: 3200,
    quantity: 3,
    unit: 'kg',
    size: 'Medium',
    bagsAvailable: 4,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '08:00',
      endTime: '18:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Stone',
    type: 'peaches',
    variety: 'White',
    description: 'Delicate white peaches with a sweet, floral flavor.',
    createdAt: '2024-01-03T16:45:00Z',
    updatedAt: '2024-01-03T16:45:00Z'
  },

  // Cherries (Stone)
  {
    id: 'product-013',
    name: 'Bing Cherries',
    photos: ['default-product-image'],
    seller: 'Cherry Hill Farm',
    address: {
      street: '789 Cherry Street',
      city: 'Stockton',
      state: 'CA',
      country: 'USA',
      zipcode: '95202'
    },
    price: 4500,
    quantity: 2,
    unit: 'kg',
    size: 'Small',
    bagsAvailable: 3,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Stone',
    type: 'cherries',
    variety: 'Bing',
    description: 'Sweet and juicy Bing cherries, perfect for snacking or baking.',
    createdAt: '2024-01-02T12:30:00Z',
    updatedAt: '2024-01-02T12:30:00Z'
  },

  // Lemons (Citrus)
  {
    id: 'product-014',
    name: 'Eureka Lemons',
    photos: ['default-product-image'],
    seller: 'Citrus Grove',
    address: {
      street: '321 Lemon Avenue',
      city: 'Riverside',
      state: 'CA',
      country: 'USA',
      zipcode: '92501'
    },
    price: 1800,
    quantity: 5,
    unit: 'kg',
    size: 'Medium',
    bagsAvailable: 6,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Citrus',
    type: 'lemons',
    variety: 'Eureka',
    description: 'Bright and tangy Eureka lemons, perfect for cooking and cocktails.',
    createdAt: '2024-01-01T14:20:00Z',
    updatedAt: '2024-01-01T14:20:00Z'
  },

  // Avocados (Tropical)
  {
    id: 'product-015',
    name: 'Hass Avocados',
    photos: ['default-product-image'],
    seller: 'Avocado Ranch',
    address: {
      street: '654 Avocado Road',
      city: 'Fallbrook',
      state: 'CA',
      country: 'USA',
      zipcode: '92028'
    },
    price: 3500,
    quantity: 4,
    unit: 'kg',
    size: 'Medium',
    bagsAvailable: 5,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Tropical',
    type: 'avocados',
    variety: 'Hass',
    description: 'Creamy Hass avocados, perfect for guacamole and toast.',
    createdAt: '2023-12-31T11:45:00Z',
    updatedAt: '2023-12-31T11:45:00Z'
  },

  // Plums (Stone)
  {
    id: 'product-016',
    name: 'Santa Rosa Plums',
    photos: ['default-product-image'],
    seller: 'Plum Paradise',
    address: {
      street: '987 Plum Court',
      city: 'Sacramento',
      state: 'CA',
      country: 'USA',
      zipcode: '95814'
    },
    price: 2200,
    quantity: 3,
    unit: 'kg',
    size: 'Medium',
    bagsAvailable: 4,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Stone',
    type: 'plums',
    variety: 'Santa Rosa',
    description: 'Sweet and tart Santa Rosa plums with beautiful purple skin.',
    createdAt: '2023-12-30T15:10:00Z',
    updatedAt: '2023-12-30T15:10:00Z'
  },

  // Nectarines (Stone)
  {
    id: 'product-017',
    name: 'Yellow Nectarines',
    photos: ['default-product-image'],
    seller: 'Nectarine Valley',
    address: {
      street: '147 Nectarine Way',
      city: 'Bakersfield',
      state: 'CA',
      country: 'USA',
      zipcode: '93301'
    },
    price: 2600,
    quantity: 3,
    unit: 'kg',
    size: 'Medium',
    bagsAvailable: 4,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Stone',
    type: 'nectarines',
    variety: 'Yellow',
    description: 'Smooth-skinned yellow nectarines with a sweet, juicy flavor.',
    createdAt: '2023-12-29T13:25:00Z',
    updatedAt: '2023-12-29T13:25:00Z'
  },

  // Apricots (Stone)
  {
    id: 'product-018',
    name: 'Blenheim Apricots',
    photos: ['default-product-image'],
    seller: 'Apricot Acres',
    address: {
      street: '258 Apricot Lane',
      city: 'Patterson',
      state: 'CA',
      country: 'USA',
      zipcode: '95363'
    },
    price: 2400,
    quantity: 2,
    unit: 'kg',
    size: 'Small',
    bagsAvailable: 3,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Stone',
    type: 'apricots',
    variety: 'Blenheim',
    description: 'Sweet and aromatic Blenheim apricots, perfect for preserves.',
    createdAt: '2023-12-28T10:40:00Z',
    updatedAt: '2023-12-28T10:40:00Z'
  },

  // Mandarins (Citrus)
  {
    id: 'product-019',
    name: 'Clementine Mandarins',
    photos: ['default-product-image'],
    seller: 'Mandarin Grove',
    address: {
      street: '369 Mandarin Street',
      city: 'Visalia',
      state: 'CA',
      country: 'USA',
      zipcode: '93291'
    },
    price: 2000,
    quantity: 4,
    unit: 'kg',
    size: 'Small',
    bagsAvailable: 5,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Citrus',
    type: 'mandarins',
    variety: 'Clementine',
    description: 'Easy-to-peel Clementine mandarins with a sweet, refreshing taste.',
    createdAt: '2023-12-27T16:15:00Z',
    updatedAt: '2023-12-27T16:15:00Z'
  },

  // Grapefruits (Citrus)
  {
    id: 'product-020',
    name: 'Ruby Red Grapefruits',
    photos: ['default-product-image'],
    seller: 'Grapefruit Gardens',
    address: {
      street: '741 Grapefruit Drive',
      city: 'Indio',
      state: 'CA',
      country: 'USA',
      zipcode: '92201'
    },
    price: 2200,
    quantity: 3,
    unit: 'kg',
    size: 'Large',
    bagsAvailable: 4,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Citrus',
    type: 'grapefruits',
    variety: 'Ruby Red',
    description: 'Sweet and tangy Ruby Red grapefruits with beautiful pink flesh.',
    createdAt: '2023-12-26T12:50:00Z',
    updatedAt: '2023-12-26T12:50:00Z'
  },

  // Kumquats (Citrus)
  {
    id: 'product-021',
    name: 'Nagami Kumquats',
    photos: ['default-product-image'],
    seller: 'Kumquat Corner',
    address: {
      street: '852 Kumquat Court',
      city: 'Oceanside',
      state: 'CA',
      country: 'USA',
      zipcode: '92054'
    },
    price: 1800,
    quantity: 2,
    unit: 'kg',
    size: 'Small',
    bagsAvailable: 3,
    pickupSchedule: {
      date: '2024-01-15',
      startTime: '09:00',
      endTime: '17:00',
      repeat: 'daily'
    },
    category: 'Fruits',
    subCategory: 'Citrus',
    type: 'kumquats',
    variety: 'Nagami',
    description: 'Tiny, tangy Nagami kumquats that you can eat whole.',
    createdAt: '2023-12-25T14:35:00Z',
    updatedAt: '2023-12-25T14:35:00Z'
  }
];

// Mock User Profile Data (for Discover screen)
export const mockUserProfile = {
  id: 'user-001',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  phoneNumber: '+1234567890',
  address: {
    street: '123 Test Street',
    city: 'Test City',
    state: 'TS',
    country: 'USA',
    zipcode: '12345'
  }
};

// Mock Terms and Conditions Data (for TermsScreen)
export const mockTermsAndConditions = {
  id: 'terms-001',
  title: 'Terms and Conditions',
  content: `
    Welcome to PickFresh! These terms and conditions outline the rules and regulations for the use of our mobile application.

    1. Acceptance of Terms
    By accessing and using PickFresh, you accept and agree to be bound by the terms and provision of this agreement.

    2. Use License
    Permission is granted to temporarily download one copy of the app for personal, non-commercial transitory viewing only.

    3. Disclaimer
    The materials on PickFresh are provided on an 'as is' basis. PickFresh makes no warranties, expressed or implied.

    4. Limitations
    In no event shall PickFresh or its suppliers be liable for any damages arising out of the use or inability to use the materials.

    5. Revisions and Errata
    The materials appearing on PickFresh could include technical, typographical, or photographic errors.

    6. Links
    PickFresh has not reviewed all of the sites linked to its app and is not responsible for the contents of any such linked site.

    7. Modifications
    PickFresh may revise these terms of service for its app at any time without notice.

    8. Governing Law
    These terms and conditions are governed by and construed in accordance with the laws of the United States.
  `,
  lastUpdated: '2024-01-01T00:00:00Z'
};

// Mock Privacy Policy Data
export const mockPrivacyPolicy = {
  id: 'privacy-001',
  title: 'Privacy Policy',
  content: `
    Your privacy is important to us. This privacy policy explains how PickFresh collects, uses, and protects your information.

    1. Information We Collect
    We collect information you provide directly to us, such as when you create an account, make a purchase, or contact us.

    2. How We Use Your Information
    We use the information we collect to provide, maintain, and improve our services, process transactions, and communicate with you.

    3. Information Sharing
    We do not sell, trade, or otherwise transfer your personal information to third parties without your consent.

    4. Data Security
    We implement appropriate security measures to protect your personal information against unauthorized access, alteration, or destruction.

    5. Cookies and Tracking
    We may use cookies and similar tracking technologies to enhance your experience on our app.

    6. Third-Party Services
    Our app may contain links to third-party websites or services that are not owned or controlled by PickFresh.

    7. Children's Privacy
    Our services are not intended for children under 13 years of age.

    8. Changes to This Policy
    We may update this privacy policy from time to time. We will notify you of any changes by posting the new policy on this page.

    9. Contact Us
    If you have any questions about this privacy policy, please contact us at privacy@pickfresh.com.
  `,
  lastUpdated: '2024-01-01T00:00:00Z'
};

// Legacy data structure (keeping for backward compatibility)
const inSeason = [
    {name: 'Apples', type: 'apples',  image: null },
    {name: 'Oranges', type: 'oranges', image: null },
    {name: 'Bananas', type: 'bananas',  image: null },
    {name: 'Mangoes', type: 'mangoes',  image: null }
];

const allFruits = [
    {name: 'Fuji', subCategory: 'pome', type: 'apples', address: '7736 chimineas Ave Reseda CA 91335', numberOfRates: 50, rating: 4.3, quantity: 3, seller: 'Maria\'s Fruit Basket', size:'Medium', unit: 'pcs', price: 1200, image: null },
    {name: 'Honey Crisp',subCategory: 'pome', type: 'apples', address: '20027 Arminta St, Winnetka CA 91306', numberOfRates: 40, rating: 3.3, quantity: 5, seller: 'Uncle Joe\'s Orchard', size:'Small', unit: 'pcs', price: 1000, image: null },
    {name: 'Red Delicious',subCategory: 'pome', type: 'apples', address: '20219 Blythe St Winnetka CA 91306', numberOfRates: 47, rating: 4.5, quantity: 1, seller: 'Nina\'s Fresh Picks', size:'Small', unit: 'kg', price: 3500, image: null },
    {name: 'Blood Orange',subCategory: 'citrus', type: 'oranges', address: '7725 Chimineas Ave, Reseda, CA 91335', numberOfRates: 47, rating: 4.5, quantity: 1, seller: 'Maria\'s Fruit Basket', size:'Small', unit: 'kg', price: 3500, image: null },
    {name: 'Navel Orange',subCategory: 'citrus', type: 'oranges', address: '20033 Arminta St, Winnetka, CA 91306', numberOfRates: 47, rating: 4.5, quantity: 1, seller: 'Uncle Joe\'s Orchard', size:'Large', unit: 'kg', price: 3500, image: null },
    {name: 'Valencia Orange',subCategory: 'citrus', type: 'oranges', address: '20208 Blythe St, Winnetka, CA 91306', numberOfRates: 47, rating: 4.5, quantity: 1, seller: 'Leo the Fruit Guy', size:'Small', unit: 'kg', price: 3500, image: null },
    {name: 'Cavendish',subCategory: 'tropical', type: 'bananas', address: '7736 Amigo Ave, Reseda, CA 91335', numberOfRates: 47, rating: 4.5, quantity: 1, seller: 'Maria\'s Fruit Basket', size:'Small', unit: 'kg', price: 3500, image: null },
    {name: 'Plantain',subCategory: 'tropical', type: 'bananas', address: '20036 Arminta St, Winnetka, CA 91306', numberOfRates: 47, rating: 4.5, quantity: 1, seller: 'Uncle Joe\'s Orchard', size:'Small', unit: 'kg', price: 3500, image: null },
    {name: 'Haden',subCategory: 'tropical', type: 'mangoes', address: '7745 Yolanda Ave, Reseda, CA 91335', numberOfRates: 47, rating: 4.5, quantity: 1, seller: 'Maria\'s Fruit Basket', size:'Small', unit: 'kg', price: 3500, image: null },
    {name: 'Tommy Atkins',subCategory: 'tropical', type: 'mangoes', address: '20317 Arminta St, Winnetka, CA 91306', numberOfRates: 47, rating: 4.5, quantity: 1, seller: 'Uncle Joe\'s Orchard', size:'Medium', unit: 'kg', price: 3500, image: null },
    {name: 'Kent',subCategory: 'tropical', type: 'mangoes', address: '20243 Blythe St, Winnetka, CA 91306', numberOfRates: 47, rating: 4.5, quantity: 1, seller: 'Uncle Joe\'s Orchard', size:'Small', unit: 'kg', price: 3500, image: null },
];
export default {
    inSeason,
    allFruits,
    mockProducts,
    mockUserProfile,
    mockTermsAndConditions,
    mockPrivacyPolicy
};
