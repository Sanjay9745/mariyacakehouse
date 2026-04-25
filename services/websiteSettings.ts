import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface WebsiteSettings {
  // Logo & Title
  siteLogo: string;
  siteTitle: string;
  
  // Hero Section
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  heroImage: string;
  heroButtonText: string;

  // Brand Section
  brandQuote: string;
  brandTagline: string;

  // Contact Information
  contactEmail1: string;
  contactEmail2: string;
  contactPhone: string;
  contactPhoneDisplay: string;
  contactAddress: string;
  contactCity: string;
  contactState: string;
  contactZip: string;
  contactCountry: string;

  // Business Hours
  mondayFriday: string;
  saturday: string;
  sunday: string;
  holidays: string;

  // Featured Products Section
  featuredTitle: string;
  featuredSubtitle: string;

  // Categories Section
  categoriesTitle: string;
  categoriesSubtitle: string;

  // Contact Section
  contactTitle: string;
  contactDescription: string;

  // SEO & Meta
  siteDescription: string;
  siteKeywords: string;

  // Social Media
  facebook: string;
  instagram: string;
  twitter: string;
  pinterest: string;

  // Cache management
  lastUpdated: number;
  version: string;
}

const DEFAULT_SETTINGS: WebsiteSettings = {
  // Logo & Title
  siteLogo: "https://images.unsplash.com/photo-1550617931-e17a7b70dce2?q=80&w=300&auto=format&fit=crop", 
  siteTitle: "Mariya Cake House",

  // Hero Section
  heroTitle: "Baking Moments \nInto Memories.",
  heroSubtitle: "Freshly Baked Every Day",
  heroDescription: "Discover Mariya Cake House's exclusive selection of mouth-watering cakes, delicate pastries, and custom desserts for every occasion.",
  heroImage: "https://images.unsplash.com/photo-1535141192574-5d4897c12636?q=80&w=2070&auto=format&fit=crop",
  heroButtonText: "Order Now",

  // Brand Section
  brandQuote: "A party without cake is just a meeting.",
  brandTagline: "Mariya Cake House - Crafted with Love",

  // Contact Information
  contactEmail1: "order@mariyacakehouse.com",
  contactEmail2: "info@mariyacakehouse.com",
  contactPhone: "+917994566080",
  contactPhoneDisplay: "+91 79945 66080 / +91 79945 66050",
  contactAddress: "Main Market Road",
  contactCity: "City Center",
  contactState: "Kerala",
  contactZip: "682001",
  contactCountry: "India",

  // Business Hours
  mondayFriday: "9:00 AM - 9:00 PM IST",
  saturday: "9:00 AM - 9:00 PM IST",
  sunday: "10:00 AM - 8:00 PM IST",
  holidays: "Open on orders",

  // Featured Products Section
  featuredTitle: "Our Signature Cakes",
  featuredSubtitle: "Freshly baked favorites loved by everyone",

  // Categories Section
  categoriesTitle: "Sweet Delights",
  categoriesSubtitle: "Explore our range of baked goods",

  // Contact Section
  contactTitle: "Order Your Cake",
  contactDescription: "Have a special occasion? Get in touch with us to customize your cake or place an order.",

  // SEO & Meta
  siteDescription: "Discover Mariya Cake House's delicious range of homemade cakes, pastries, and custom desserts.",
  siteKeywords: "cakes, bakery, pastries, custom cakes, wedding cakes, mariya cake house",

  // Social Media
  facebook: "",
  instagram: "",
  twitter: "",
  pinterest: "",

  // Cache management
  lastUpdated: Date.now(),
  version: generateHash()
};

// Generate a unique hash for cache busting
function generateHash(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// LocalStorage cache key
const CACHE_KEY = 'mariya_website_settings';
const CACHE_VERSION_KEY = 'mariya_settings_version';

// Get settings from localStorage cache
function getCachedSettings(): WebsiteSettings | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (error) {
    console.error('Error reading cache:', error);
  }
  return null;
}

// Save settings to localStorage cache
function setCachedSettings(settings: WebsiteSettings): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(settings));
    localStorage.setItem(CACHE_VERSION_KEY, settings.version);
  } catch (error) {
    console.error('Error writing cache:', error);
  }
}

// Get settings from Firestore or cache
export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  try {
    // Try cache first
    const cached = getCachedSettings();
    
    // Get from Firestore
    const docRef = doc(db, 'settings', 'website');
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const settings = docSnap.data() as WebsiteSettings;
      
      // If cached version matches, return cache
      if (cached && cached.version === settings.version) {
        return cached;
      }
      
      // Update cache with new version
      setCachedSettings(settings);
      return settings;
    } else {
      // No settings in Firestore, create default
      const defaultSettings = { ...DEFAULT_SETTINGS };
      await setDoc(docRef, defaultSettings);
      setCachedSettings(defaultSettings);
      return defaultSettings;
    }
  } catch (error) {
    console.error('Error fetching website settings:', error);
    // Return cached version if available
    const cached = getCachedSettings();
    if (cached) return cached;
    return DEFAULT_SETTINGS;
  }
}

// Update settings in Firestore and cache
export async function updateWebsiteSettings(settings: Partial<WebsiteSettings>): Promise<void> {
  try {
    const docRef = doc(db, 'settings', 'website');
    
    // Generate new version hash
    const newVersion = generateHash();
    const updatedSettings: WebsiteSettings = {
      ...settings as WebsiteSettings,
      lastUpdated: Date.now(),
      version: newVersion
    };
    
    await setDoc(docRef, updatedSettings, { merge: true });
    
    // Update cache
    const fullSettings = await getDoc(docRef);
    if (fullSettings.exists()) {
      const data = fullSettings.data() as WebsiteSettings;
      setCachedSettings(data);
    }
  } catch (error) {
    console.error('Error updating website settings:', error);
    throw error;
  }
}

// Clear cache (useful for debugging)
export function clearSettingsCache(): void {
  localStorage.removeItem(CACHE_KEY);
  localStorage.removeItem(CACHE_VERSION_KEY);
}

// Check if cache is valid
export function isCacheValid(version: string): boolean {
  const cachedVersion = localStorage.getItem(CACHE_VERSION_KEY);
  return cachedVersion === version;
}
