export type UserRole = 'farmer' | 'factory' | 'admin';

export interface Farmer {
  id: string;
  fullName: string;
  mobile: string;
  village: string;
  district: string;
  state: string;
  aadhaarLast4: string;
  password: string;
  bankAccount: string;
  upiId?: string;
  profilePhoto?: string;
  status: 'active' | 'suspended';
  registrationDate: string;
}

export interface Factory {
  id: string;
  companyName: string;
  contactPerson: string;
  mobile: string;
  email: string;
  address: string;
  district: string;
  state: string;
  gstin: string;
  processingType: string;
  annualCapacity: number;
  password: string;
  status: 'active' | 'suspended';
  registrationDate: string;
}

export interface CropListing {
  id: string;
  farmerId: string;
  cropName: string;
  cropVariety: string;
  quantity: number;
  unit: 'quintal' | 'kg';
  pricePerUnit: number;
  harvestDate: string;
  qualityGrade: 'A' | 'B' | 'C';
  location: string;
  district: string;
  state: string;
  description: string;
  photo?: string;
  photoBase64?: string;
  status: 'active' | 'paused' | 'sold' | 'negotiated';
  dateCreated: string;
}

export interface NegotiationMessage {
  sender: 'farmer' | 'factory';
  price: number;
  quantity: number;
  message: string;
  timestamp: string;
}

export interface Negotiation {
  id: string;
  listingId: string;
  farmerId: string;
  factoryId: string;
  status: 'pending' | 'counter-offered' | 'accepted' | 'declined' | 'done';
  messages: NegotiationMessage[];
  lastUpdated: string;
}

export interface FactoryRequirement {
  id: string;
  factoryId: string;
  cropType: string;
  quantityNeeded: number;
  targetPrice: number;
  qualityGrade: 'A' | 'B' | 'C';
  deliveryLocation: string;
  deliveryTimeline: string;
  notes: string;
  status: 'open' | 'fulfilled' | 'cancelled';
  dateCreated: string;
}

export interface Session {
  role: UserRole;
  id: string;
  name: string;
}
