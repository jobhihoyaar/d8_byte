import { Timestamp } from "firebase/firestore"

export interface User {
  id: string
  name: string
  email: string
  role: string
  status: "active" | "suspended" | "banned"
  profileImage?: string
  createdAt: Timestamp
  lastActive: Timestamp
} 

export interface Profile {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  email: string;
  age?: number;
  dateOfBirth?: string;
  dobEditCount: number;
  homeAddress?: string;
  location?: string;
  locationMatching?: 'home' | 'current' | 'both';
  distancePreference?: number;
  genderIdentity?: 'cis-female' | 'cis-male' | 'non-binary' | 'trans-female' | 'trans-male';
  partnerGenderPreferences?: string[];
  relationshipStatus?: 'single' | 'non-exclusive' | 'exclusive';
  relationshipPreferences?: string[];
  openTo?: string[];
  pronouns?: {
    type: 'preset' | 'custom';
    value: string;
    custom?: {
      pronoun1?: string;
      pronoun2?: string;
    };
  };
  zodiacSign?: string;
  educationLevel?: 'highschool' | 'degree' | 'advanced';
  profession?: string;
  socialMediaLinks?: Record<string, string>;
  photos: string[];
  interests: string[];
  bio?: string;
  mbtiType?: string;
  loveLanguage?: string;
  isProfileComplete?: boolean;
  dietaryPreference?: string;
  smokingHabits?: string;
  alcoholConsumption?: string;
  fitnessHabits?: string;
  personalityTraits?: string[];
  lifeGoals?: string;
  travelStyle?: string[];
  bucketList?: string[];
  idealFirstDate?: string;
  dealBreakers?: string;
  genderPreference?: string[];
} 