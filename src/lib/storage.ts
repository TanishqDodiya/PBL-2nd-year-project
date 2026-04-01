import { Farmer, Factory, CropListing, Negotiation, FactoryRequirement, Session } from './types';

const KEYS = {
  farmers: 'ks_farmers',
  factories: 'ks_factories',
  listings: 'ks_listings',
  negotiations: 'ks_negotiations',
  requirements: 'ks_requirements',
  session: 'ks_session',
};

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Generic helpers
function getArray<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch { return []; }
}
function setArray<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Farmers
export const getFarmers = () => getArray<Farmer>(KEYS.farmers);
export const setFarmers = (f: Farmer[]) => setArray(KEYS.farmers, f);
export const addFarmer = (f: Omit<Farmer, 'id' | 'status' | 'registrationDate'>) => {
  const farmers = getFarmers();
  const farmer: Farmer = { ...f, id: genId(), status: 'active', registrationDate: new Date().toISOString() };
  farmers.push(farmer);
  setFarmers(farmers);
  return farmer;
};
export const updateFarmer = (id: string, updates: Partial<Farmer>) => {
  const farmers = getFarmers().map(f => f.id === id ? { ...f, ...updates } : f);
  setFarmers(farmers);
};
export const deleteFarmer = (id: string) => {
  setFarmers(getFarmers().filter(f => f.id !== id));
};

// Factories
export const getFactories = () => getArray<Factory>(KEYS.factories);
export const setFactories = (f: Factory[]) => setArray(KEYS.factories, f);
export const addFactory = (f: Omit<Factory, 'id' | 'status' | 'registrationDate'>) => {
  const factories = getFactories();
  const factory: Factory = { ...f, id: genId(), status: 'active', registrationDate: new Date().toISOString() };
  factories.push(factory);
  setFactories(factories);
  return factory;
};
export const updateFactory = (id: string, updates: Partial<Factory>) => {
  const factories = getFactories().map(f => f.id === id ? { ...f, ...updates } : f);
  setFactories(factories);
};
export const deleteFactory = (id: string) => {
  setFactories(getFactories().filter(f => f.id !== id));
};

// Listings
export const getListings = () => getArray<CropListing>(KEYS.listings);
export const setListings = (l: CropListing[]) => setArray(KEYS.listings, l);
export const addListing = (l: Omit<CropListing, 'id' | 'dateCreated'>) => {
  const listings = getListings();
  const listing: CropListing = { ...l, id: genId(), dateCreated: new Date().toISOString() };
  listings.push(listing);
  setListings(listings);
  return listing;
};
export const updateListing = (id: string, updates: Partial<CropListing>) => {
  const listings = getListings().map(l => l.id === id ? { ...l, ...updates } : l);
  setListings(listings);
};
export const deleteListing = (id: string) => {
  setListings(getListings().filter(l => l.id !== id));
};

// Negotiations
export const getNegotiations = () => getArray<Negotiation>(KEYS.negotiations);
export const setNegotiations = (n: Negotiation[]) => setArray(KEYS.negotiations, n);
export const addNegotiation = (n: Omit<Negotiation, 'id' | 'lastUpdated'>) => {
  const negotiations = getNegotiations();
  const neg: Negotiation = { ...n, id: genId(), lastUpdated: new Date().toISOString() };
  negotiations.push(neg);
  setNegotiations(negotiations);
  return neg;
};
export const updateNegotiation = (id: string, updates: Partial<Negotiation>) => {
  const negotiations = getNegotiations().map(n => n.id === id ? { ...n, ...updates, lastUpdated: new Date().toISOString() } : n);
  setNegotiations(negotiations);
};
export const deleteNegotiation = (id: string) => {
  setNegotiations(getNegotiations().filter(n => n.id !== id));
};

// Requirements
export const getRequirements = () => getArray<FactoryRequirement>(KEYS.requirements);
export const setRequirements = (r: FactoryRequirement[]) => setArray(KEYS.requirements, r);
export const addRequirement = (r: Omit<FactoryRequirement, 'id' | 'dateCreated'>) => {
  const requirements = getRequirements();
  const req: FactoryRequirement = { ...r, id: genId(), dateCreated: new Date().toISOString() };
  requirements.push(req);
  setRequirements(requirements);
  return req;
};
export const updateRequirement = (id: string, updates: Partial<FactoryRequirement>) => {
  const requirements = getRequirements().map(r => r.id === id ? { ...r, ...updates } : r);
  setRequirements(requirements);
};
export const deleteRequirement = (id: string) => {
  setRequirements(getRequirements().filter(r => r.id !== id));
};

// Session
export const getSession = (): Session | null => {
  try {
    const s = sessionStorage.getItem(KEYS.session);
    return s ? JSON.parse(s) : null;
  } catch { return null; }
};
export const setSession = (s: Session) => {
  sessionStorage.setItem(KEYS.session, JSON.stringify(s));
};
export const clearSession = () => {
  sessionStorage.removeItem(KEYS.session);
};

export { genId };
