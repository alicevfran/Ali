export enum RelationshipTier {
  IMMEDIATE_FAMILY = 1, // Eş, Çocuk, Anne, Baba
  CLOSE_FRIENDS = 2,    // Dostlar
  NETWORK = 3           // İş, Akraba
}

export interface Contact {
  id: string;
  name: string;
  relation: string;
  tier: RelationshipTier;
  lastContactDate: string; // ISO Date string
  photoUrl: string;
  phoneNumber: string;
  notes?: string;
}

export interface Task {
  id: string;
  title: string;
  date: string;
  isCompleted: boolean;
  type: 'medication' | 'appointment' | 'general';
}

export interface Memory {
  id: string;
  title: string;
  description: string;
  location?: string;
  type: 'visited' | 'wishlist';
  imageUrl?: string;
}

export type ViewState = 'dashboard' | 'relationships' | 'memories' | 'safety' | 'health';
