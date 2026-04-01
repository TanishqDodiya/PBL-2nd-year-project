import { Farmer, Factory, CropListing, Negotiation, FactoryRequirement } from './types';
import { setFarmers, setFactories, setListings, setNegotiations, setRequirements } from './storage';

const SEED_KEY = 'ks_seeded_v2';

const d = (days: number, hours = 0) =>
  new Date(Date.now() - days * 86400000 - hours * 3600000).toISOString();

export function seedData() {
  if (localStorage.getItem(SEED_KEY)) return;
  // Clear old seed flag so fresh data loads
  localStorage.removeItem('ks_seeded');

  const farmers: Farmer[] = [
    {
      id: 'farmer1', fullName: 'Ramesh Yadav', mobile: '9876543210', password: 'farmer123',
      village: 'Wardha', district: 'Wardha', state: 'Maharashtra',
      aadhaarLast4: '4321', bankAccount: '12345678901', upiId: 'ramesh@upi',
      status: 'active', registrationDate: d(90),
    },
    {
      id: 'farmer2', fullName: 'Sunita Devi', mobile: '9876543211', password: 'farmer123',
      village: 'Nagpur', district: 'Nagpur', state: 'Maharashtra',
      aadhaarLast4: '8765', bankAccount: '98765432101',
      status: 'active', registrationDate: d(85),
    },
    {
      id: 'farmer3', fullName: 'Arjun Patil', mobile: '9876543212', password: 'farmer123',
      village: 'Amravati', district: 'Amravati', state: 'Maharashtra',
      aadhaarLast4: '1122', bankAccount: '56789012345',
      status: 'active', registrationDate: d(80),
    },
    {
      id: 'farmer4', fullName: 'Gurpreet Singh', mobile: '9812345670', password: 'farmer123',
      village: 'Ludhiana', district: 'Ludhiana', state: 'Punjab',
      aadhaarLast4: '3344', bankAccount: '11223344556',
      status: 'active', registrationDate: d(75),
    },
    {
      id: 'farmer5', fullName: 'Harinder Kaur', mobile: '9812345671', password: 'farmer123',
      village: 'Amritsar', district: 'Amritsar', state: 'Punjab',
      aadhaarLast4: '5566', bankAccount: '22334455667',
      status: 'active', registrationDate: d(70),
    },
    {
      id: 'farmer6', fullName: 'Ravi Kumar Sharma', mobile: '9934567890', password: 'farmer123',
      village: 'Lucknow', district: 'Lucknow', state: 'Uttar Pradesh',
      aadhaarLast4: '7788', bankAccount: '33445566778',
      status: 'active', registrationDate: d(65),
    },
    {
      id: 'farmer7', fullName: 'Meena Devi', mobile: '9934567891', password: 'farmer123',
      village: 'Varanasi', district: 'Varanasi', state: 'Uttar Pradesh',
      aadhaarLast4: '9900', bankAccount: '44556677889',
      status: 'active', registrationDate: d(60),
    },
    {
      id: 'farmer8', fullName: 'Bharat Singh Rajput', mobile: '9887654321', password: 'farmer123',
      village: 'Jaipur', district: 'Jaipur', state: 'Rajasthan',
      aadhaarLast4: '2233', bankAccount: '55667788990',
      status: 'active', registrationDate: d(55),
    },
    {
      id: 'farmer9', fullName: 'Kamla Devi', mobile: '9887654322', password: 'farmer123',
      village: 'Jodhpur', district: 'Jodhpur', state: 'Rajasthan',
      aadhaarLast4: '4455', bankAccount: '66778899001',
      status: 'active', registrationDate: d(50),
    },
    {
      id: 'farmer10', fullName: 'Jayesh Patel', mobile: '9898765432', password: 'farmer123',
      village: 'Ahmedabad', district: 'Ahmedabad', state: 'Gujarat',
      aadhaarLast4: '6677', bankAccount: '77889900112',
      status: 'active', registrationDate: d(45),
    },
  ];

  const factories: Factory[] = [
    {
      id: 'factory1', companyName: 'Nagpur Agro Mills Pvt Ltd', contactPerson: 'Vikram Sharma',
      mobile: '9123456780', email: 'info@nagpuragro.in', address: 'MIDC Area, Butibori, Nagpur',
      district: 'Nagpur', state: 'Maharashtra', gstin: '27AABCN9603R1ZM',
      processingType: 'Oil Extraction', annualCapacity: 6000, password: 'factory123',
      status: 'active', registrationDate: d(100),
    },
    {
      id: 'factory2', companyName: 'Vidarbha Foods Pvt Ltd', contactPerson: 'Priya Deshmukh',
      mobile: '9123456781', email: 'contact@vidarbhafoods.in', address: 'Industrial Zone, Amravati',
      district: 'Amravati', state: 'Maharashtra', gstin: '27BBCDV1234R1ZN',
      processingType: 'Pulse Dal Mill', annualCapacity: 3600, password: 'factory123',
      status: 'active', registrationDate: d(95),
    },
    {
      id: 'factory3', companyName: 'Punjab Roller Flour Mills', contactPerson: 'Harjeet Bhatia',
      mobile: '9814567890', email: 'info@punjabflour.in', address: 'GT Road, Ludhiana',
      district: 'Ludhiana', state: 'Punjab', gstin: '03AABCP5678R1ZP',
      processingType: 'Flour Mill', annualCapacity: 9000, password: 'factory123',
      status: 'active', registrationDate: d(90),
    },
    {
      id: 'factory4', companyName: 'UP Sugar & Allied Industries', contactPerson: 'Suresh Gupta',
      mobile: '9935678901', email: 'info@upsugar.in', address: 'Kanpur Road, Lucknow',
      district: 'Lucknow', state: 'Uttar Pradesh', gstin: '09AABCU7890R1ZQ',
      processingType: 'Sugar Processing', annualCapacity: 12000, password: 'factory123',
      status: 'active', registrationDate: d(85),
    },
    {
      id: 'factory5', companyName: 'Rajasthan Oilseeds Corp', contactPerson: 'Dinesh Agarwal',
      mobile: '9886543210', email: 'info@rjoilseeds.in', address: 'Sitapura Industrial Area, Jaipur',
      district: 'Jaipur', state: 'Rajasthan', gstin: '08AABCR3456R1ZR',
      processingType: 'Oil Extraction', annualCapacity: 4800, password: 'factory123',
      status: 'active', registrationDate: d(80),
    },
    {
      id: 'factory6', companyName: 'Gujarat Cooperative Ginning', contactPerson: 'Nilesh Shah',
      mobile: '9898123456', email: 'info@gcginning.in', address: 'Naroda Industrial Estate, Ahmedabad',
      district: 'Ahmedabad', state: 'Gujarat', gstin: '24AABCG1234R1ZS',
      processingType: 'Cotton Ginning', annualCapacity: 7200, password: 'factory123',
      status: 'active', registrationDate: d(75),
    },
  ];

  const listings: CropListing[] = [
    // Active listings (12)
    {
      id: 'listing1', farmerId: 'farmer1', cropName: 'Soybean', cropVariety: 'JS-335',
      quantity: 200, unit: 'quintal', pricePerUnit: 4500, harvestDate: '2026-02-15',
      qualityGrade: 'A', location: 'Wardha', district: 'Wardha', state: 'Maharashtra',
      description: 'Fresh harvest, well dried, moisture below 12%. Cleaned and graded.', status: 'active', dateCreated: d(12),
    },
    {
      id: 'listing2', farmerId: 'farmer2', cropName: 'Wheat', cropVariety: 'Lokwan',
      quantity: 150, unit: 'quintal', pricePerUnit: 2200, harvestDate: '2026-03-01',
      qualityGrade: 'B', location: 'Nagpur', district: 'Nagpur', state: 'Maharashtra',
      description: 'Standard quality wheat, suitable for flour milling. Stored in dry warehouse.', status: 'active', dateCreated: d(10),
    },
    {
      id: 'listing3', farmerId: 'farmer3', cropName: 'Cotton', cropVariety: 'Bt Cotton H-6',
      quantity: 80, unit: 'quintal', pricePerUnit: 6800, harvestDate: '2026-01-20',
      qualityGrade: 'A', location: 'Amravati', district: 'Amravati', state: 'Maharashtra',
      description: 'Premium quality Bt Cotton, hand-picked, staple length 28mm+.', status: 'active', dateCreated: d(9),
    },
    {
      id: 'listing4', farmerId: 'farmer4', cropName: 'Wheat', cropVariety: 'PBW-343',
      quantity: 300, unit: 'quintal', pricePerUnit: 2350, harvestDate: '2026-03-15',
      qualityGrade: 'A', location: 'Ludhiana', district: 'Ludhiana', state: 'Punjab',
      description: 'High protein Punjab wheat, ideal for atta and maida. Freshly harvested.', status: 'active', dateCreated: d(8),
    },
    {
      id: 'listing5', farmerId: 'farmer5', cropName: 'Basmati Rice', cropVariety: 'Pusa Basmati 1121',
      quantity: 120, unit: 'quintal', pricePerUnit: 4200, harvestDate: '2026-02-10',
      qualityGrade: 'A', location: 'Amritsar', district: 'Amritsar', state: 'Punjab',
      description: 'Aged 6-month Pusa Basmati, excellent aroma, extra-long grain. Export quality.', status: 'active', dateCreated: d(7),
    },
    {
      id: 'listing6', farmerId: 'farmer6', cropName: 'Sugarcane', cropVariety: 'Co-0238',
      quantity: 500, unit: 'quintal', pricePerUnit: 380, harvestDate: '2026-01-30',
      qualityGrade: 'A', location: 'Lucknow', district: 'Lucknow', state: 'Uttar Pradesh',
      description: 'High sucrose content sugarcane, ready for immediate crushing. Brix 20+.', status: 'active', dateCreated: d(6),
    },
    {
      id: 'listing7', farmerId: 'farmer7', cropName: 'Rice', cropVariety: 'Sona Masuri',
      quantity: 90, unit: 'quintal', pricePerUnit: 2800, harvestDate: '2026-02-20',
      qualityGrade: 'B', location: 'Varanasi', district: 'Varanasi', state: 'Uttar Pradesh',
      description: 'Medium grain Sona Masuri, low starch, suitable for daily consumption.', status: 'active', dateCreated: d(5),
    },
    {
      id: 'listing8', farmerId: 'farmer8', cropName: 'Mustard', cropVariety: 'Pusa Bold',
      quantity: 160, unit: 'quintal', pricePerUnit: 5200, harvestDate: '2026-03-05',
      qualityGrade: 'A', location: 'Jaipur', district: 'Jaipur', state: 'Rajasthan',
      description: 'Bold mustard seeds, oil content 42%+. Cleaned and ready for pressing.', status: 'active', dateCreated: d(4),
    },
    {
      id: 'listing9', farmerId: 'farmer9', cropName: 'Cumin', cropVariety: 'GC-4 Jeera',
      quantity: 40, unit: 'quintal', pricePerUnit: 22000, harvestDate: '2026-02-25',
      qualityGrade: 'A', location: 'Jodhpur', district: 'Jodhpur', state: 'Rajasthan',
      description: 'Premium Rajasthani jeera, strong aroma, machine cleaned. Export grade.', status: 'active', dateCreated: d(3),
    },
    {
      id: 'listing10', farmerId: 'farmer10', cropName: 'Groundnut', cropVariety: 'GG-20',
      quantity: 110, unit: 'quintal', pricePerUnit: 5800, harvestDate: '2026-02-18',
      qualityGrade: 'A', location: 'Ahmedabad', district: 'Ahmedabad', state: 'Gujarat',
      description: 'Bold groundnut pods, oil content 48%. Suitable for oil extraction and snacks.', status: 'active', dateCreated: d(2),
    },
    {
      id: 'listing11', farmerId: 'farmer1', cropName: 'Soybean', cropVariety: 'MACS-450',
      quantity: 80, unit: 'quintal', pricePerUnit: 4300, harvestDate: '2026-02-28',
      qualityGrade: 'B', location: 'Wardha', district: 'Wardha', state: 'Maharashtra',
      description: 'Second lot, grade B. Slightly higher moisture, priced accordingly.', status: 'active', dateCreated: d(1),
    },
    {
      id: 'listing12', farmerId: 'farmer10', cropName: 'Cotton', cropVariety: 'Shankar-6',
      quantity: 60, unit: 'quintal', pricePerUnit: 6500, harvestDate: '2026-01-25',
      qualityGrade: 'B', location: 'Ahmedabad', district: 'Ahmedabad', state: 'Gujarat',
      description: 'Machine-picked cotton, staple 26mm. Good for medium-grade textile.', status: 'active', dateCreated: d(1),
    },
    // Paused listings (3)
    {
      id: 'listing13', farmerId: 'farmer3', cropName: 'Pulses', cropVariety: 'Toor Dal',
      quantity: 40, unit: 'quintal', pricePerUnit: 5800, harvestDate: '2026-03-05',
      qualityGrade: 'C', location: 'Amravati', district: 'Amravati', state: 'Maharashtra',
      description: 'Regular quality toor dal. Paused for re-grading.', status: 'paused', dateCreated: d(20),
    },
    {
      id: 'listing14', farmerId: 'farmer8', cropName: 'Bajra', cropVariety: 'HHB-67',
      quantity: 70, unit: 'quintal', pricePerUnit: 2100, harvestDate: '2026-03-10',
      qualityGrade: 'B', location: 'Jaipur', district: 'Jaipur', state: 'Rajasthan',
      description: 'Pearl millet, good for cattle feed and flour. Paused pending transport.', status: 'paused', dateCreated: d(18),
    },
    {
      id: 'listing15', farmerId: 'farmer7', cropName: 'Maize', cropVariety: 'DHM-117',
      quantity: 100, unit: 'quintal', pricePerUnit: 1900, harvestDate: '2026-02-22',
      qualityGrade: 'B', location: 'Varanasi', district: 'Varanasi', state: 'Uttar Pradesh',
      description: 'Yellow maize, suitable for poultry feed. Paused for storage.', status: 'paused', dateCreated: d(15),
    },
    // Sold listings (3)
    {
      id: 'listing16', farmerId: 'farmer4', cropName: 'Wheat', cropVariety: 'HD-2967',
      quantity: 200, unit: 'quintal', pricePerUnit: 2300, harvestDate: '2025-12-10',
      qualityGrade: 'A', location: 'Ludhiana', district: 'Ludhiana', state: 'Punjab',
      description: 'Sold to Punjab Roller Flour Mills.', status: 'sold', dateCreated: d(45),
    },
    {
      id: 'listing17', farmerId: 'farmer9', cropName: 'Groundnut', cropVariety: 'TG-37A',
      quantity: 75, unit: 'quintal', pricePerUnit: 5600, harvestDate: '2025-12-20',
      qualityGrade: 'A', location: 'Jodhpur', district: 'Jodhpur', state: 'Rajasthan',
      description: 'Sold to Rajasthan Oilseeds Corp.', status: 'sold', dateCreated: d(40),
    },
    {
      id: 'listing18', farmerId: 'farmer6', cropName: 'Sugarcane', cropVariety: 'Co-86032',
      quantity: 400, unit: 'quintal', pricePerUnit: 360, harvestDate: '2025-12-15',
      qualityGrade: 'B', location: 'Lucknow', district: 'Lucknow', state: 'Uttar Pradesh',
      description: 'Sold to UP Sugar & Allied Industries.', status: 'sold', dateCreated: d(38),
    },
    // Negotiated listings (2)
    {
      id: 'listing19', farmerId: 'farmer2', cropName: 'Onion', cropVariety: 'Nashik Red',
      quantity: 50, unit: 'quintal', pricePerUnit: 1800, harvestDate: '2026-03-10',
      qualityGrade: 'B', location: 'Nagpur', district: 'Nagpur', state: 'Maharashtra',
      description: 'Summer onion harvest, medium size. Currently in negotiation.', status: 'negotiated', dateCreated: d(14),
    },
    {
      id: 'listing20', farmerId: 'farmer5', cropName: 'Maize', cropVariety: 'Pioneer 30V92',
      quantity: 130, unit: 'quintal', pricePerUnit: 2000, harvestDate: '2026-02-28',
      qualityGrade: 'A', location: 'Amritsar', district: 'Amritsar', state: 'Punjab',
      description: 'Yellow hybrid maize, high starch content. In active negotiation.', status: 'negotiated', dateCreated: d(11),
    },
  ];

  const negotiations: Negotiation[] = [
    // 4 pending
    {
      id: 'neg1', listingId: 'listing1', farmerId: 'farmer1', factoryId: 'factory1',
      status: 'pending',
      messages: [
        { sender: 'factory', price: 4200, quantity: 100, message: 'Namaste! Hum 100 quintal soybean kharidna chahte hain. ₹4200/qtl pe deal ho sakti hai?', timestamp: d(2, 4) },
      ],
      lastUpdated: d(2, 4),
    },
    {
      id: 'neg2', listingId: 'listing4', farmerId: 'farmer4', factoryId: 'factory3',
      status: 'pending',
      messages: [
        { sender: 'factory', price: 2200, quantity: 200, message: 'We need 200 quintals of PBW-343 wheat for our flour mill. ₹2200/qtl is our offer.', timestamp: d(3, 2) },
      ],
      lastUpdated: d(3, 2),
    },
    {
      id: 'neg3', listingId: 'listing8', farmerId: 'farmer8', factoryId: 'factory5',
      status: 'pending',
      messages: [
        { sender: 'factory', price: 4900, quantity: 100, message: 'Aapki mustard ki quality dekhi, bahut achhi hai. 100 quintal ke liye ₹4900/qtl offer kar rahe hain.', timestamp: d(1, 6) },
      ],
      lastUpdated: d(1, 6),
    },
    {
      id: 'neg4', listingId: 'listing12', farmerId: 'farmer10', factoryId: 'factory6',
      status: 'pending',
      messages: [
        { sender: 'factory', price: 6200, quantity: 60, message: 'We are interested in all 60 quintals of Shankar-6 cotton. Can you do ₹6200/qtl?', timestamp: d(1, 2) },
      ],
      lastUpdated: d(1, 2),
    },
    // 3 counter-offered
    {
      id: 'neg5', listingId: 'listing3', farmerId: 'farmer3', factoryId: 'factory6',
      status: 'counter-offered',
      messages: [
        { sender: 'factory', price: 6400, quantity: 80, message: 'Excellent Bt Cotton! We want all 80 quintals. ₹6400/qtl — final offer from our side.', timestamp: d(6, 3) },
        { sender: 'farmer', price: 6700, quantity: 80, message: 'Bhai sahab, yeh premium hand-picked cotton hai. ₹6700 se kam nahi hoga. Quality guarantee hai.', timestamp: d(5, 8) },
        { sender: 'factory', price: 6550, quantity: 80, message: 'Theek hai, ₹6550 pe agree karte hain. Pickup Amravati se karenge. Confirm karein?', timestamp: d(4, 5) },
      ],
      lastUpdated: d(4, 5),
    },
    {
      id: 'neg6', listingId: 'listing5', farmerId: 'farmer5', factoryId: 'factory3',
      status: 'counter-offered',
      messages: [
        { sender: 'factory', price: 3900, quantity: 80, message: 'We need 80 quintals of Pusa Basmati 1121 for export. ₹3900/qtl is our opening offer.', timestamp: d(8, 2) },
        { sender: 'farmer', price: 4200, quantity: 80, message: 'Ji, yeh export quality hai. ₹4200 se kam nahi. Aap check karke dekhein.', timestamp: d(7, 4) },
        { sender: 'factory', price: 4050, quantity: 80, message: 'We can go up to ₹4050. That is our best price for 80 quintals.', timestamp: d(6, 6) },
      ],
      lastUpdated: d(6, 6),
    },
    {
      id: 'neg7', listingId: 'listing9', farmerId: 'farmer9', factoryId: 'factory5',
      status: 'counter-offered',
      messages: [
        { sender: 'factory', price: 20000, quantity: 30, message: 'Aapka jeera bahut achha hai. 30 quintal ke liye ₹20000/qtl offer hai.', timestamp: d(5, 1) },
        { sender: 'farmer', price: 22000, quantity: 30, message: 'Yeh GC-4 variety hai, market mein ₹22000 chal raha hai. Isse kam nahi hoga.', timestamp: d(4, 3) },
        { sender: 'factory', price: 21000, quantity: 30, message: 'Chaliye ₹21000 pe settle karte hain. Aaj confirm karein toh kal payment ho jayegi.', timestamp: d(3, 7) },
      ],
      lastUpdated: d(3, 7),
    },
    // 3 accepted
    {
      id: 'neg8', listingId: 'listing6', farmerId: 'farmer6', factoryId: 'factory4',
      status: 'accepted',
      messages: [
        { sender: 'factory', price: 360, quantity: 400, message: 'We need 400 quintals of sugarcane urgently for our crushing season. ₹360/qtl?', timestamp: d(10, 2) },
        { sender: 'farmer', price: 380, quantity: 400, message: 'Hamara rate ₹380 hai. Brix 20+ hai, quality top hai.', timestamp: d(9, 4) },
        { sender: 'factory', price: 375, quantity: 400, message: 'Theek hai ₹375 pe agree karte hain. 400 quintal confirm. Kal truck bhejte hain.', timestamp: d(8, 6) },
        { sender: 'farmer', price: 375, quantity: 400, message: 'Agreed! ₹375 × 400 quintal. Kal subah 8 baje truck aa jaye.', timestamp: d(8, 3) },
      ],
      lastUpdated: d(8, 3),
    },
    {
      id: 'neg9', listingId: 'listing2', farmerId: 'farmer2', factoryId: 'factory3',
      status: 'accepted',
      messages: [
        { sender: 'factory', price: 2100, quantity: 150, message: 'We need all 150 quintals of Lokwan wheat. ₹2100/qtl works?', timestamp: d(12, 3) },
        { sender: 'farmer', price: 2200, quantity: 150, message: 'Price is firm at ₹2200/qtl. Quality is guaranteed, stored in dry warehouse.', timestamp: d(11, 5) },
        { sender: 'factory', price: 2200, quantity: 150, message: 'Agreed. ₹2200/qtl for 150 quintals. Let us finalize the paperwork.', timestamp: d(10, 2) },
      ],
      lastUpdated: d(10, 2),
    },
    {
      id: 'neg10', listingId: 'listing19', farmerId: 'farmer2', factoryId: 'factory2',
      status: 'accepted',
      messages: [
        { sender: 'factory', price: 1600, quantity: 50, message: 'Onion ke liye ₹1600/qtl offer hai. 50 quintal chahiye.', timestamp: d(7, 4) },
        { sender: 'farmer', price: 1800, quantity: 50, message: 'Nashik Red hai, ₹1800 se kam nahi. Market rate yahi hai.', timestamp: d(6, 6) },
        { sender: 'factory', price: 1750, quantity: 50, message: 'Chaliye ₹1750 pe deal karte hain. Pickup hum karenge.', timestamp: d(5, 8) },
        { sender: 'farmer', price: 1750, quantity: 50, message: 'Theek hai, ₹1750 accepted. Kab aayenge?', timestamp: d(5, 4) },
      ],
      lastUpdated: d(5, 4),
    },
    // 2 done
    {
      id: 'neg11', listingId: 'listing16', farmerId: 'farmer4', factoryId: 'factory3',
      status: 'done',
      messages: [
        { sender: 'factory', price: 2250, quantity: 200, message: 'We want 200 quintals of HD-2967 wheat. ₹2250/qtl?', timestamp: d(48, 2) },
        { sender: 'farmer', price: 2300, quantity: 200, message: 'Theek hai ₹2300 pe deal karte hain. Quality A grade hai.', timestamp: d(47, 4) },
        { sender: 'factory', price: 2300, quantity: 200, message: 'Agreed! ₹2300 × 200 quintal. Payment within 3 days of delivery.', timestamp: d(46, 6) },
        { sender: 'farmer', price: 2300, quantity: 200, message: 'Deal confirmed! Maal kal tak pahunch jayega. Bahut shukriya.', timestamp: d(46, 2) },
      ],
      lastUpdated: d(46, 2),
    },
    {
      id: 'neg12', listingId: 'listing17', farmerId: 'farmer9', factoryId: 'factory5',
      status: 'done',
      messages: [
        { sender: 'factory', price: 5400, quantity: 75, message: 'Aapka groundnut bahut achha hai. 75 quintal ke liye ₹5400/qtl offer.', timestamp: d(43, 3) },
        { sender: 'farmer', price: 5600, quantity: 75, message: 'TG-37A variety hai, oil content 48%. ₹5600 final price.', timestamp: d(42, 5) },
        { sender: 'factory', price: 5600, quantity: 75, message: 'Agreed ₹5600. Sending truck tomorrow. Thank you!', timestamp: d(41, 7) },
        { sender: 'farmer', price: 5600, quantity: 75, message: 'Shukriya! Maal ready hai. Bahut achha deal hua. KrishiSaarthi ki wajah se yeh possible hua.', timestamp: d(41, 3) },
      ],
      lastUpdated: d(41, 3),
    },
  ];

  const requirements: FactoryRequirement[] = [
    {
      id: 'req1', factoryId: 'factory1', cropType: 'Soybean', quantityNeeded: 500,
      targetPrice: 4400, qualityGrade: 'A', deliveryLocation: 'Nagpur MIDC',
      deliveryTimeline: '2026-04-15',
      notes: 'Moisture below 12%, cleaned and graded. JS-335 or MACS-450 preferred.',
      status: 'open', dateCreated: d(5),
    },
    {
      id: 'req2', factoryId: 'factory2', cropType: 'Pulses', quantityNeeded: 200,
      targetPrice: 5500, qualityGrade: 'A', deliveryLocation: 'Amravati Industrial Zone',
      deliveryTimeline: '2026-04-30',
      notes: 'Toor dal or chana dal. Must be free of stones and foreign matter.',
      status: 'open', dateCreated: d(4),
    },
    {
      id: 'req3', factoryId: 'factory3', cropType: 'Wheat', quantityNeeded: 1000,
      targetPrice: 2300, qualityGrade: 'A', deliveryLocation: 'GT Road, Ludhiana',
      deliveryTimeline: '2026-05-01',
      notes: 'PBW-343 or HD-2967 preferred. Protein content 11%+. Bulk supply preferred.',
      status: 'open', dateCreated: d(3),
    },
    {
      id: 'req4', factoryId: 'factory4', cropType: 'Sugarcane', quantityNeeded: 2000,
      targetPrice: 370, qualityGrade: 'A', deliveryLocation: 'Kanpur Road, Lucknow',
      deliveryTimeline: '2026-03-31',
      notes: 'Brix 19+. Crushing season ongoing. Immediate supply preferred.',
      status: 'open', dateCreated: d(2),
    },
    {
      id: 'req5', factoryId: 'factory5', cropType: 'Mustard', quantityNeeded: 300,
      targetPrice: 5000, qualityGrade: 'A', deliveryLocation: 'Sitapura, Jaipur',
      deliveryTimeline: '2026-04-20',
      notes: 'Pusa Bold or Varuna variety. Oil content 40%+. Cleaned seeds only.',
      status: 'open', dateCreated: d(2),
    },
    {
      id: 'req6', factoryId: 'factory6', cropType: 'Cotton', quantityNeeded: 400,
      targetPrice: 6600, qualityGrade: 'A', deliveryLocation: 'Naroda, Ahmedabad',
      deliveryTimeline: '2026-04-10',
      notes: 'Shankar-6 or H-6 variety. Staple length 28mm+. Hand-picked preferred.',
      status: 'open', dateCreated: d(1),
    },
  ];

  setFarmers(farmers);
  setFactories(factories);
  setListings(listings);
  setNegotiations(negotiations);
  setRequirements(requirements);
  localStorage.setItem(SEED_KEY, '1');
}
