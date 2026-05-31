export interface Profile {
    mbtiType: string;
    uid: string;
    name: string;
    firstName?: string;
    lastName?: string;
    displayName?: string;
    email: string;
    about: string;
    dob: string; // Date of birth as a string (YYYY-MM-DD)
    education: string;
    gender: "male" | "female" | "other";
    createdAt: Date;
    firstDate: string;
    interest: string[]; // Array of interests (e.g., ["Music"])
    interests: string[]; // Another array of interests (e.g., ["female"])
    isProfileComplete: boolean;
    job: string;
    profession?: string;
    location: string;
    lookingFor: string;
    photos: string[]; // Array of photo URLs
    promotions: boolean;
    uniqueTrait: string;
    age: number;
    zodiacSign?: string;
    genderIdentity?: string;
    genderPreference?: string[];
    partnerGenderPreferences?: string[];
    relationshipStatus?: string;
    relationshipPreference?: string[];
    openTo?: string[];
    pronouns?: {
        type: "preset" | "custom";
        preset?: string;
        custom?: {
            pronoun1?: string;
            pronoun2?: string;
        };
    };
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
    socialMediaLinks?: Record<string, string>;
    loveLanguage?: string;
    homeAddress?: string;
    distancePreference?: number;
    isTwoFactorAuth?: boolean;
    isHuman?: boolean;
}


export interface BlockStatus {
    isBlocked: boolean;
    isBlockedBy: boolean;
}
