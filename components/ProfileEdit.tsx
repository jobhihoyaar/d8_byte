//@ts-ignore
"use client"
import React, { useState, useEffect, useRef } from "react"
import SaveIcon from "@mui/icons-material/Save";
import {
  X,
  PlusCircle,
  Loader2,
  GraduationCap,
  Briefcase,
  Cake,
  Check,
  AlertCircle,
  User,
  Heart,
  Calendar,
  MapPin,
  Info,
  Sparkles,
  Star,
  Film,
  Utensils,
  Cpu,
  Gamepad,
  Shirt,
  Book,
  Leaf,
  Palette,
  PenTool,
  Instagram,
  MusicIcon,
  Zap,
  Compass,
  Camera,
  Lock,
  Globe,
  Brain,
  TrashIcon,
  RefreshCw,
  ClipboardCheck,
  Users,
  Trash2,
  ChevronRight,
  Facebook,
  Twitter,
  Linkedin,
  Youtube,
  Shield
} from "lucide-react"
import { uploadToCloudinary, deleteFromCloudinary, extractPublicIdFromUrl } from "@/services/cloudinaryService"
import { motion, AnimatePresence } from "framer-motion"
import dynamic from "next/dynamic"
import LoveLanguageTest from "@/components/LoveLanguageTest"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar } from "@/components/ui/avatar"
import { AvatarImage } from "@/components/ui/avatar"
import { AvatarFallback } from "@/components/ui/avatar"
import type { LoveLanguage } from "@/types/love-language"
import { useMBTITest } from "@/hooks/useMBTITest"
import type { MBTIType } from "@/types/mbti"
// import { personalityDescriptions } from "@/hooks/useMBTITest"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { doc, getDoc } from "firebase/firestore";
import {db} from "@/lib/firebaseConfig";

const MBTITest = dynamic(() => import("@/components/MBTITest"), {
  ssr: true
})

type TabId = "private-info" | "identity-relationships" | "about-me" | "questionnaires" | "lifestyle";

interface SocialLink {
  platform: string;
  url: string;
}

interface Profile {
  isHuman: boolean;
  isProfileReview: boolean;
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  displayName: string;
  dateOfBirth: string;
  dobEditCount: number;
  gender: "male" | "female" | "other";
  genderPreference?: string[];
  relationshipStatus?: string;
  relationshipPreference?: string[];
  openTo?: string[];
  interests: string[];
  bio?: string;
  profession?: string;
  location?: {
    latitude: number;
    longitude: number;
    address: {
      country: string;
      street: string;
      city: string;
      state: string;
      zipCode: string;
    };
  };
  distancePreference?: number;
  locationPreference?: "home" | "current" | "both";
  pronouns: {
    type: "preset" | "custom";
    preset?: "any" | "he/him" | "she/her" | "they/them" | "other";
    custom?: {
      pronoun1: string;
      pronoun2: string;
    };
  };
  educationLevel: "highschool" | "degree" | "advanced" | "";
  socialLinks: SocialLink[];
  photos: string[];
  loveLanguage?: string;
  mbtiType?: string;
  address: string;
  homeAddress?: string;
  genderIdentity?: string;
  socialMediaLinks?: Record<string, string>;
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
  zodiacSign?: string;
  isTwoFactorAuth?: boolean;
}

interface ProfileEditProps {
  profile: Profile;
  onSave: (profile: Profile) => void;
  onClose: () => void;
}

interface SocialMediaModalProps {
  onClose: () => void;
  onResult: (result: string) => void;
  buttonPosition: { x: number; y: number } | null;
}

interface Option {
  value: string;
  label: string;
}

interface SelectOption {
  value: string;
  label: string;
}

// Custom TikTok icon component
const TikTok: React.FC = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17 2h-3v6.5a4.5 4.5 0 1 1-4.5-4.5" />
    <path d="M15 22a5 5 0 0 1-5-5V7" />
  </svg>
);

const SocialMediaModal: React.FC<SocialMediaModalProps> = ({ onClose, onResult, buttonPosition }) => {
  const [input, setInput] = useState("")
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (modalRef.current && buttonPosition) {
      const modalRect = modalRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const viewportWidth = window.innerWidth;

      // Calculate if modal would go off screen
      let top = buttonPosition.y;
      let left = buttonPosition.x;

      // Adjust vertical position if needed
      if (top + modalRect.height > viewportHeight) {
        top = buttonPosition.y - modalRect.height - 10; // Position above the button
      }

      // Adjust horizontal position if needed
      if (left + modalRect.width > viewportWidth) {
        left = viewportWidth - modalRect.width - 20;
      }

      modalRef.current.style.top = `${top}px`;
      modalRef.current.style.left = `${left}px`;
    }
  }, [buttonPosition]);

  const handleSubmit = () => {
    if (!input.trim()) {
      alert('Please enter a URL');
      return;
    }

    try {
      new URL(input);
      onResult(input);
      onClose();
    } catch (error) {
      alert('Please enter a valid URL');
    }
  };

  if (!buttonPosition) return null;

  return (
    <div className="fixed inset-0 z-[70] pointer-events-none">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm pointer-events-auto" onClick={onClose} />
      <motion.div
        ref={modalRef}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        style={{ position: 'absolute' }}
        className="pointer-events-auto w-[300px] bg-[#1A2333] border border-gray-700/50 rounded-lg shadow-xl p-4"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-white">Add Social Media Link</h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="space-y-2">
            <label className="text-sm text-[#FE3E00]">Social Media URL</label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full p-2 bg-[#0F1623] border border-gray-700/50 rounded-lg text-white focus:border-[#FE3E00] focus:ring-1 focus:ring-[#FE3E00] transition-all duration-200 outline-none text-sm"
              placeholder="Enter social media link"
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-gray-400 hover:text-white text-sm py-1 h-8"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="bg-[#FE3E00] text-white hover:bg-[#FE3E00]/90 text-sm py-1 h-8"
            >
              Add Link
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const ProfileEdit: React.FC<ProfileEditProps> = ({ profile, onSave, onClose }): JSX.Element => {
  // Initialize with ALL profile fields, properly spreading the profile data
  const [customTraits, setCustomTraits] = useState<string[]>([]);
  const [newTrait, setNewTrait] = useState("");


  const [updatedProfile, setUpdatedProfile] = useState<any>(() => ({
    // @ts-ignore
    ...profile,
    id: profile.id || "",
    firstName: profile.firstName || "",
    lastName: profile.lastName || "",
    email: profile.email || "",
    displayName: profile.displayName || "",
    dateOfBirth: profile.dateOfBirth || "",
    profession: profile.profession || "",
    address: profile.address || {
      country: '',
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    photos: profile.photos || [],
    interests: profile.interests || [],
    genderIdentity: profile.genderIdentity || "",
    genderPreference: profile.genderPreference || [],
    relationshipStatus: profile.relationshipStatus || "",
    relationshipPreference: profile.relationshipPreference || [],
    openTo: profile.openTo || [],
    bio: profile.bio || "",
    location: profile.location || { latitude: 0, longitude: 0, address: "" },
    distancePreference: profile.distancePreference || 50,
    locationPreference: profile.locationPreference || "home",
    pronouns: profile.pronouns || { type: "preset", preset: "any" },
    educationLevel: profile.educationLevel || "",
    socialLinks: profile.socialLinks || [],
    loveLanguage: profile.loveLanguage || "",
    mbtiType: profile.mbtiType || "",
    dietaryPreference: profile.dietaryPreference || "",
    smokingHabits: profile.smokingHabits || "",
    alcoholConsumption: profile.alcoholConsumption || "",
    fitnessHabits: profile.fitnessHabits || "",
    personalityTraits: profile.personalityTraits || [],
    lifeGoals: profile.lifeGoals || "",
    travelStyle: profile.travelStyle || [],
    bucketList: profile.bucketList || [],
    idealFirstDate: profile.idealFirstDate || "",
    dealBreakers: profile.dealBreakers || "",
    socialMediaLinks: profile.socialMediaLinks || {},
    dobEditCount: profile.dobEditCount || 0,
    zodiacSign: profile.zodiacSign || "",
    isTwoFactorAuth: profile.isTwoFactorAuth || false,
    isHuman: profile.isHuman || false
  }));
  const [uploadingPhotos, setUploadingPhotos] = useState<number[]>([])
  const [deletingPhotos, setDeletingPhotos] = useState<string[]>([])
  const [showWarning, setShowWarning] = useState(false)
  const [activeTab, setActiveTab] = useState<TabId>("private-info")
  const [showMBTITest, setShowMBTITest] = useState(false)
  const [showLoveLanguageTest, setShowLoveLanguageTest] = useState(false)
  const [mbtiResult, setMbtiResult] = useState<string | null>(profile.mbtiType || null)
  const [loveLanguageResult, setLoveLanguageResult] = useState<string | null>(profile.loveLanguage || null)
  const [completionPercentage, setCompletionPercentage] = useState(0)
  const [animateCompletion, setAnimateCompletion] = useState(false)
  const [showDobWarning, setShowDobWarning] = useState(false)
  const [dobWarningTimeout, setDobWarningTimeout] = useState<NodeJS.Timeout | null>(null)
  const [dobEditAttempted, setDobEditAttempted] = useState(false)
  const [showSocialMediaModal, setShowSocialMediaModal] = useState(false)
  const [addLinkButtonPosition, setAddLinkButtonPosition] = useState<{ x: number; y: number } | null>(null)
  const [isFormValid, setIsFormValid] = useState(false);
  const [captchaColors, setCaptchaColors] = useState<string[]>([]);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [correctColor, setCorrectColor] = useState<string>('');
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [personalityDescriptions, setPersonalityData] = useState(null);
    useEffect(() => {
        const loadData = async () => {
            try {
                const data = await fetchPersonalityDescriptions();
                setPersonalityData(data);
            } catch (error) {
                console.error('Failed to load personality data:', error);
            } finally {
                // setLoading(false);
            }
        };

        loadData();
    }, []);



  useEffect(() => {
    generateColorCaptcha();
  }, []);

  const generateColorCaptcha = () => {
    const colors = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];
    const shuffled = [...colors].sort(() => 0.5 - Math.random());
    const answer = shuffled[Math.floor(Math.random() * shuffled.length)];

    setCaptchaColors(shuffled);
    setCorrectColor(answer);
    setSelectedColor('');
    setCaptchaVerified(false);
    handleChange("isHuman", false);
  };

  const fetchPersonalityDescriptions = async () => {
    try {
      const docRef = doc(db, 'settings', 'personalityDescriptions');
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return docSnap.data().data; // Returns your personality descriptions object
      } else {
        throw new Error('No personality data found');
      }
    } catch (error) {
      console.error('Error fetching personality data:', error);
      throw error;
    }
  };




  const handleAddSocialMedia = (link: string) => {
    try {
      const url = new URL(link);
      const hostname = url.hostname;

      // Extract platform name from common social media URLs
      let platform = '';
      if (hostname.includes('instagram')) platform = 'instagram';
      else if (hostname.includes('facebook')) platform = 'facebook';
      else if (hostname.includes('twitter') || hostname.includes('x.com')) platform = 'twitter';
      else if (hostname.includes('linkedin')) platform = 'linkedin';
      else if (hostname.includes('tiktok')) platform = 'tiktok';
      else if (hostname.includes('youtube')) platform = 'youtube';
      else platform = 'other';

      if (platform) {
        setUpdatedProfile((prev: { socialMediaLinks: any; }) => ({
          ...prev,
          socialMediaLinks: {
            ...(prev.socialMediaLinks || {}),
            [platform]: link
          }
        }));
      }
    } catch (error) {
      alert('Please enter a valid URL');
    }
  };

  // Calculate profile completion percentage
  useEffect(() => {
    const requiredFields = [
      "name",
      "location",
      "about",
      "education",
      "job",
      "firstDate",
      "uniqueTrait",
      "lookingFor",
    ]

    const arrayFields = [
      { name: "photos", minLength: 1 },
      { name: "interests", minLength: 5 },
    ]

    let completedCount = 0

    // Check required text fields
    requiredFields.forEach((field) => {
      if (updatedProfile[field as keyof typeof updatedProfile]) {
        completedCount++
      }
    })

    // Check array fields
    arrayFields.forEach((field) => {
      const array = updatedProfile[field.name as keyof typeof updatedProfile] as any[]
      if (array && array.length >= field.minLength) {
        completedCount++
      }
    })

    // Optional fields that add to completion
    const optionalFields = [
      "gender",
      "pronouns",
      "sexualOrientation",
      "relationshipGoals",
      "zodiacSign",
      "loveLanguage",
      "mbtiType",
    ]

    optionalFields.forEach((field) => {
      if (updatedProfile[field as keyof typeof updatedProfile]) {
        completedCount += 0.5 // Optional fields count as half
      }
    })

    // Calculate percentage (required + arrays + optional)
    const totalPossible = requiredFields.length + arrayFields.length + optionalFields.length * 0.5
    const percentage = Math.min(100, Math.round((completedCount / totalPossible) * 100))

    setCompletionPercentage(percentage)
    setAnimateCompletion(true)

    const timer = setTimeout(() => {
      setAnimateCompletion(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [updatedProfile])

  // Handle input changes for text fields
  const handleChange = (field: keyof Profile, value: any) => {
    setUpdatedProfile((prev: any) => ({
          ...prev,
          [field]: value
    }));
  };

  const isProfileComplete = () => {
    const requiredFields = [
      "name",
      "location",
      "about",
      "education",
      "job",
      "firstDate",
      "uniqueTrait",
      "lookingFor",
    ]

    // Check if all required fields are filled
    const textFieldsComplete = requiredFields.every((field) =>
      Boolean(updatedProfile[field as keyof typeof updatedProfile]),
    )

    // Check if photos array has at least one item
    const hasPhotos = updatedProfile.photos && updatedProfile.photos.length > 0

    // Check if interests array has at least 5 items
    const hasInterests = updatedProfile.interests && updatedProfile.interests.length >= 5

    return textFieldsComplete && hasPhotos && hasInterests
  }

  // Handle close without validation
  const handleClose = () => {
    onClose();
  };

  // Handle photo upload with Cloudinary
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Prevent more than 4 photos
    if (updatedProfile.photos.length >= 4) {
      alert("Maximum 4 photos allowed")
      return
    }

    // Create a unique identifier for the uploading photo
    const uploadId = Date.now()
    setUploadingPhotos((prev) => [...prev, uploadId])

    try {
      // Upload to Cloudinary
      const uploadedUrl = await uploadToCloudinary(file)

      // Remove upload indicator and add photo
      setUploadingPhotos((prev) => prev.filter((id) => id !== uploadId))
      setUpdatedProfile((prev: { photos: any; }) => ({
        ...prev,
        photos: [...prev.photos, uploadedUrl],
      }))
    } catch (error) {
      console.error("Photo upload failed", error)
      setUploadingPhotos((prev) => prev.filter((id) => id !== uploadId))
      alert("Failed to upload photo")
    }
  }

  // Handle photo removal
  const handlePhotoRemove = async (indexToRemove: number) => {
    const photoToRemove = updatedProfile.photos[indexToRemove]

    try {
      // Extract public ID from Cloudinary URL
      const publicId = extractPublicIdFromUrl(photoToRemove)

      if (publicId) {
        // Add photo to deleting state
        setDeletingPhotos((prev) => [...prev, photoToRemove])

        // Delete from Cloudinary
        await deleteFromCloudinary(publicId)
      }

      // Remove the photo from the local state
      const updatedPhotos = updatedProfile.photos.filter((_: any, index: number) => index !== indexToRemove)

      setUpdatedProfile((prev: any) => ({
        ...prev,
        photos: updatedPhotos,
      }))

      // Remove from deleting state
      setDeletingPhotos((prev) => prev.filter((p) => p !== photoToRemove))
    } catch (error) {
      console.error("Failed to remove photo:", error)
      // Remove from deleting state
      setDeletingPhotos((prev) => prev.filter((p) => p !== photoToRemove))
      alert("Failed to remove photo")
    }
  }

  // Handle interest selection
  const handleInterestToggle = (interestToToggle: string) => {
    setUpdatedProfile((prev: { interests: string[]; }) => ({
      ...prev,
      interests: prev.interests?.includes(interestToToggle)
        ? prev.interests.filter(i => i !== interestToToggle)
        : [...(prev.interests || []), interestToToggle]
    }))
  }

  // Handle MBTI result
  const handleMBTIResult = (result: string) => {
    setMbtiResult(result);
    handleChange("mbtiType", result);
    setShowMBTITest(false);
  };

  const handleLoveLanguageResult = (result: string) => {
    setLoveLanguageResult(result);
    handleChange("loveLanguage", result);
    setShowLoveLanguageTest(false);
  };

  // Get interest icon
  const getInterestIcon = (interest: string) => {
    const iconMap: Record<string, any> = {
      Music: MusicIcon,
      Sports: Zap,
      Traveling: Compass,
      Photography: Camera,
      Cooking: Utensils,
      Reading: Book,
      Gaming: Gamepad,
      Technology: Cpu,
      Art: Palette,
      Fitness: Zap,
      Fashion: Shirt,
      Movies: Film,
      Nature: Leaf,
      Painting: Palette,
      Dancing: MusicIcon,
      Writing: PenTool,
      Volunteering: Heart,
    }
    return iconMap[interest] || Heart
  }

  // Update the predefined interests list with more options and icons
  const predefinedInterests = [
    { id: "music", label: "Music", icon: MusicIcon, color: "text-purple-500" },
    { id: "sports", label: "Sports", icon: Zap, color: "text-green-500" },
    { id: "travel", label: "Traveling", icon: Compass, color: "text-blue-500" },
    { id: "photography", label: "Photography", icon: Camera, color: "text-pink-500" },
    { id: "cooking", label: "Cooking", icon: Utensils, color: "text-yellow-500" },
    { id: "reading", label: "Reading", icon: Book, color: "text-indigo-500" },
    { id: "gaming", label: "Gaming", icon: Gamepad, color: "text-red-500" },
    { id: "tech", label: "Technology", icon: Cpu, color: "text-cyan-500" },
    { id: "art", label: "Art", icon: Palette, color: "text-orange-500" },
    { id: "fitness", label: "Fitness", icon: Zap, color: "text-lime-500" },
    { id: "fashion", label: "Fashion", icon: Shirt, color: "text-rose-500" },
    { id: "movies", label: "Movies", icon: Film, color: "text-amber-500" },
    { id: "nature", label: "Nature", icon: Leaf, color: "text-emerald-500" },
    { id: "writing", label: "Writing", icon: PenTool, color: "text-violet-500" },
    { id: "volunteering", label: "Volunteering", icon: Heart, color: "text-pink-500" }
  ];

  // Save changes and close modal
  const handleSave = () => {
    // Validate all required fields
    console.log(updatedProfile)
    const requiredFields = {
      firstName: "First Name",
      lastName: "Last Name",
      email: "Email",
      displayName: "Display Name",
      dateOfBirth: "Date of Birth",
      profession: "Profession",
      'address.country': 'Country',
      'address.street': 'Street Address',
      'address.city': 'City',
      'address.state': 'State/Province',
      'address.zipCode': 'Zip/Postal Code',
      genderIdentity: "Gender Identity",
      relationshipStatus: "Relationship Status",
      locationPreference: "Location Matching Choice",
      dietaryPreference: "Dietary Preference",
      smokingHabits: "Smoking Habits",
      alcoholConsumption: "Alcohol Consumption",
      fitnessHabits: "Fitness Habits",
      lifeGoals: "Life Goals",
      educationLevel: "Education Level",
      idealFirstDate: "Ideal First Interaction",
      dealBreakers: "Deal Breakers",
    };

    const missingFields = [];
    for (const [fieldPath, label] of Object.entries(requiredFields)) {
      const fieldValue = fieldPath.split('.').reduce((obj, key) =>
          (obj && obj[key] !== undefined) ? obj[key] : null, updatedProfile
      );

      if (!fieldValue) {
        missingFields.push(label);
      }
    }


    // Validate arrays
    if (!updatedProfile.photos || updatedProfile.photos.length === 0) {
      missingFields.push("Photos (minimum 1)");
    }
    if (!updatedProfile.interests || updatedProfile.interests.length < 5) {
      missingFields.push("Interests (minimum 5)");
    }
    if (!updatedProfile.genderPreference || updatedProfile.genderPreference.length === 0) {
      missingFields.push("Gender Preferences");
    }
    if (!updatedProfile.relationshipPreference || updatedProfile.relationshipPreference.length === 0) {
      missingFields.push("Relationship Preferences");
    }
    if (!updatedProfile.openTo || updatedProfile.openTo.length === 0) {
      missingFields.push("Open To");
    }
    if (!updatedProfile.personalityTraits || updatedProfile.personalityTraits.length === 0) {
      missingFields.push("Personality Traits");
    }
    if (!updatedProfile.travelStyle || updatedProfile.travelStyle.length === 0) {
      missingFields.push("Travel Style");
    }

    if (missingFields.length > 0) {
      // Show warning popup
      const warningPopup = document.createElement('div');
      warningPopup.className = 'fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg backdrop-blur-sm bg-[#FE3E00]/10 border border-[#FE3E00]/20 animate-fade-in';
      warningPopup.innerHTML = `
        <div class="flex items-start gap-3">
          <div class="flex-shrink-0">
            <svg class="w-6 h-6 text-[#FE3E00]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div class="flex-1">
            <h3 class="text-lg font-medium text-[#FE3E00] mb-2">Required Fields Missing</h3>
            <ul class="text-sm text-gray-300 space-y-1">
              ${missingFields.map(field => `<li>• ${field}</li>`).join('')}
            </ul>
          </div>
          <button onclick="this.parentElement.remove()" class="text-gray-400 hover:text-[#FE3E00] transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      `;
      document.body.appendChild(warningPopup);
      setTimeout(() => warningPopup.remove(), 5000);
      return;
    }

    // Prepare the complete profile data
    const finalProfile: Profile = {
      ...updatedProfile,
      // Ensure these fields are explicitly set
      lastName: updatedProfile.lastName || "",
      profession: updatedProfile.profession || "",
      address: {
        country: updatedProfile.address?.country || "",
        street: updatedProfile.address?.street || "",
        city: updatedProfile.address?.city || "",
        state: updatedProfile.address?.state || "",
        zipCode: updatedProfile.address?.zipCode || "",
      },

      locationPreference: updatedProfile.locationPreference || "home",
      // Include all other required fields
      firstName: updatedProfile.firstName || "",
      email: updatedProfile.email || "",
      displayName: updatedProfile.displayName || "",
      dateOfBirth: updatedProfile.dateOfBirth || "",
      genderIdentity: updatedProfile.genderIdentity || "",
      relationshipStatus: updatedProfile.relationshipStatus || "",
      dietaryPreference: updatedProfile.dietaryPreference || "",
      smokingHabits: updatedProfile.smokingHabits || "",
      alcoholConsumption: updatedProfile.alcoholConsumption || "",
      fitnessHabits: updatedProfile.fitnessHabits || "",
      lifeGoals: updatedProfile.lifeGoals || "",
      educationLevel: updatedProfile.educationLevel || "",
      idealFirstDate: updatedProfile.idealFirstDate || "",
      dealBreakers: updatedProfile.dealBreakers || "",
      // Initialize arrays
      photos: updatedProfile.photos || [],
      interests: updatedProfile.interests || [],
      genderPreference: updatedProfile.genderPreference || [],
      relationshipPreference: updatedProfile.relationshipPreference || [],
      openTo: updatedProfile.openTo || [],
      personalityTraits: updatedProfile.personalityTraits || [],
      travelStyle: updatedProfile.travelStyle || [],
      bucketList: updatedProfile.bucketList || [],
      // Include other optional fields
      bio: updatedProfile.bio || "",
      socialLinks: updatedProfile.socialLinks || [],
      socialMediaLinks: updatedProfile.socialMediaLinks || {},
      dobEditCount: updatedProfile.dobEditCount || 0,
      zodiacSign: updatedProfile.zodiacSign || "",
      isTwoFactorAuth: updatedProfile.isTwoFactorAuth || false,
    };

    // Call parent's onSave with complete profile data
    onSave(finalProfile);
    onClose();
  };

  // Add styles for the warning popup animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fade-in {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in {
      animation: fade-in 0.3s ease-out;
    }
  `;
  document.head.appendChild(style);

  // Navigation tabs
  const tabs: Array<{id: TabId; label: string; icon: any}> = [
    {
      id: "private-info",
      label: "Private Info",
      icon: Lock
    },
    {
      id: "identity-relationships",
      label: "Identity & Relationships",
      icon: Users
    },
    {
      id: "about-me",
      label: "About",
      icon: User
    },
    {
      id: "lifestyle",
      label: "Lifestyle",
      icon: Heart
    },
    {
      id: "questionnaires",
      label: "Questionnaires",
      icon: ClipboardCheck
    }
  ]

  const getZodiacSign = (dateOfBirth: string): string => {
    if (!dateOfBirth) return "";

    const date = new Date(dateOfBirth);
    const month = date.getMonth() + 1;
    const day = date.getDate();

    if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Aries";
    if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Taurus";
    if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Gemini";
    if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Cancer";
    if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Leo";
    if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Virgo";
    if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Libra";
    if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "Scorpio";
    if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return "Sagittarius";
    if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "Capricorn";
    if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "Aquarius";
    if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return "Pisces";

    return "";
  };

  // Update handleDobChange to also update zodiac sign
  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDob = e.target.value;
    const zodiacSign = getZodiacSign(newDob);

    setUpdatedProfile((prev: any) => ({
      ...prev,
      dateOfBirth: newDob,
      zodiacSign: zodiacSign
    }));
  };

  // Update useEffect to calculate zodiac sign when profile loads
  useEffect(() => {
    if (profile.dateOfBirth) {
      const zodiacSign = getZodiacSign(profile.dateOfBirth);
      setUpdatedProfile((prev: any) => ({
        ...prev,
        zodiacSign: zodiacSign
      }));
    }
  }, [profile.dateOfBirth]);

  const genderIdentityOptions = [
    { value: "cis-female", label: "Cis-Female" },
    { value: "cis-male", label: "Cis-Male" },
    { value: "non-binary", label: "Non-Binary" },
    { value: "trans-female", label: "Trans-Female" },
    { value: "trans-male", label: "Trans-Male" }
  ];

  const relationshipStatusOptions = [
    { value: "single", label: "Single" },
    { value: "non-exclusive", label: "Non-Exclusive Relationship(s)" },
    { value: "exclusive", label: "Exclusive Relationship(s)" }
  ];

  const relationshipPreferenceOptions = [
    { value: "monogamy", label: "Monogamy" },
    { value: "ethical-non-monogamy", label: "Ethical Non-Monogamy" }
  ];

  const openToOptions = [
    { value: "community", label: "Community" },
    { value: "friends", label: "Friends" },
    { value: "one-time", label: "One Time Things" },
    { value: "casual", label: "Casual Relationship(s)" },
    { value: "serious", label: "Serious Relationship(s)" }
  ];

  // Update the handleMultiSelect function to handle all array fields
  const handleMultiSelect = (field: keyof Profile, value: string) => {
    if (!Array.isArray(updatedProfile[field])) {
      return;
    }

    const currentArray = updatedProfile[field] as string[];
    const newArray = currentArray.includes(value)
      ? currentArray.filter((item) => item !== value)
      : [...currentArray, value];

    setUpdatedProfile((prev: any) => ({
      ...prev,
      [field]: newArray
    }));
  };

  // Update label styles to include required indicator
  const RequiredLabel: React.FC<{ text: string }> = ({ text }) => (
    <label className="text-sm text-[#FE3E00] flex items-center gap-2">
      {text}
      <span className="text-xs text-[#FE3E00]">(Required)</span>
    </label>
  );

  const handleOptionSelect = (option: string, field: keyof Profile) => {
    handleChange(field, option);
  };

  const handleOptionChange = (value: string, field: keyof Profile) => {
    handleChange(field, value);
  };

  const renderMBTIDescription = (mbtiType: string) => {
    // @ts-ignore
    if (!mbtiType || !(mbtiType in personalityDescriptions)) return null;
    // @ts-ignore
    const description = personalityDescriptions[mbtiType as keyof typeof personalityDescriptions];
    return description ? (
      <div className="mt-4 p-4 bg-white/5 rounded-lg">
        <span className="text-sm text-gray-300">{description.description}</span>
      </div>
    ) : null;
  };

  const handleSelectChange = (option: SelectOption | null, field: keyof Profile) => {
    if (option) {
      handleChange(field, option.value);
    }
  };

  // Initialize profile state with all fields from props
  useEffect(() => {
    setUpdatedProfile({
      ...profile,
      lastName: profile.lastName || "",
      profession: profile.profession || "",
      address: profile.address || {},
      photos: profile.photos || [],
      interests: profile.interests || [],
      socialLinks: profile.socialLinks || [],
      bucketList: profile.bucketList || [],
      personalityTraits: profile.personalityTraits || [],
      travelStyle: profile.travelStyle || [],
      genderPreference: profile.genderPreference || [],
      relationshipPreference: profile.relationshipPreference || [],
      openTo: profile.openTo || [],
      socialMediaLinks: profile.socialMediaLinks || {}
    });
  }, [profile]);

  return (
    <TooltipProvider>
      <motion.div className="fixed inset-0 z-50 flex items-start justify-center bg-gradient-to-br from-black/90 to-[#0F1623]/90 backdrop-blur-md">
        <motion.div className="relative w-full max-w-[900px] my-8 rounded-2xl bg-gradient-to-b from-[#1A2333] to-[#0F1623] border border-white/10 shadow-2xl flex flex-col max-h-[90vh]">
          {/* Header - Fixed at top */}
          <div className="p-6 border-b border-white/5">
            <div className="flex justify-between items-center mb-6">
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-2xl font-semibold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent"
              >
                Edit Profile
              </motion.h2>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors duration-200"
              >
                <X className="w-5 h-5" />
              </motion.button>
          </div>

            {/* Tab Navigation */}
            <div className="flex space-x-3 overflow-x-auto scrollbar-hide">
              {tabs.map((tab) => (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`
                    flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all duration-300 whitespace-nowrap
                    ${activeTab === tab.id 
                      ? "bg-gradient-to-r from-[#FE3E00] to-[#FF6B4A] text-white shadow-lg shadow-[#FE3E00]/20" 
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                    }
                  `}
                >
                  <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? "animate-pulse" : ""}`} />
                  <span className="text-sm font-medium">{tab.label}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Content Area - Scrollable */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6 bg-black/20">
              <AnimatePresence mode="wait">
                <motion.div>
                  {activeTab === "private-info" && (
                    <div className="space-y-8">
                      {/* First Name & Last Name */}
                      <div className="grid grid-cols-2 gap-6">
              <motion.div
                          className="space-y-2"
                          initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 }}
                        >
                          <RequiredLabel text="First Name" />
                          <input
                            type="text"
                            value={updatedProfile.firstName || ""}
                            onChange={(e) => handleChange("firstName", e.target.value)}
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200"
                            placeholder="Enter your first name"
                            required
                          />
              </motion.div>

                <motion.div
                          className="space-y-2"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                        >
                          <RequiredLabel text="Last Name" />
                    <input
                      type="text"
                            value={updatedProfile.lastName || ""}
                            onChange={(e) => handleChange("lastName", e.target.value)}
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200"
                            placeholder="Enter your last name"
                    />
                  </motion.div>
                      </div>

                      {/* Date of Birth and Zodiac Sign */}
                      <div className="grid grid-cols-2 gap-6">
                        <motion.div
                          className="space-y-2"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.6 }}
                        >
                          <div className="flex items-center justify-between">
                            <label className="text-sm text-[#FE3E00]">Date of Birth</label>
                            {updatedProfile.dobEditCount > 0 && (
                              <span className="text-xs text-red-500">(One-time edit used)</span>
                            )}
                            {updatedProfile.dobEditCount === 0 && (
                              <span className="text-xs text-yellow-500">(One-time edit available)</span>
                            )}
                          </div>
                          <div className="relative">
                            <input
                              type="date"
                              value={updatedProfile.dateOfBirth || ""}
                              onChange={handleDobChange}
                              disabled={updatedProfile.dobEditCount > 0}
                              className={`w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white transition-all duration-200 ${
                                updatedProfile.dobEditCount > 0 ? "opacity-50 cursor-not-allowed" : ""
                              }`}
                            />
                          </div>
                          <p className="text-xs text-gray-400">
                            Note: Date of Birth can only be changed once for security purposes
                          </p>
                        </motion.div>

                        {/* Remove the zodiac sign display but keep the grid layout */}
                        <div className="hidden sm:block"></div>
                      </div>

                      {/* Address Section */}
                      <motion.div
                          className="space-y-4"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                      >
                        <h3 className="text-sm font-medium text-[#FE3E00]">Address</h3>

                        {/* Country */}
                        <div className="space-y-2">
                          <RequiredLabel text="Country" />
                          <input
                              type="text"
                              value={updatedProfile.address?.country || ""}
                              onChange={(e) => handleChange("address", {
                                ...updatedProfile.address,
                                country: e.target.value
                              })}
                              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200"
                              placeholder="Enter your country"
                              required
                          />
                        </div>

                        {/* Street Address */}
                        <div className="space-y-2">
                          <RequiredLabel text="Street Address" />
                          <input
                              type="text"
                              value={updatedProfile.address?.street || ""}
                              onChange={(e) => handleChange("address", {
                                ...updatedProfile.address,
                                street: e.target.value
                              })}
                              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200"
                              placeholder="Enter your street address"
                              required
                          />
                        </div>

                        {/* City, State, Zip Code - In one row */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {/* City */}
                          <div className="space-y-2">
                            <RequiredLabel text="City" />
                            <input
                                type="text"
                                value={updatedProfile.address?.city || ""}
                                onChange={(e) => handleChange("address", {
                                  ...updatedProfile.address,
                                  city: e.target.value
                                })}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200"
                                placeholder="City"
                                required
                            />
                          </div>

                          {/* State */}
                          <div className="space-y-2">
                            <RequiredLabel text="State/Province" />
                            <input
                                type="text"
                                value={updatedProfile.address?.state || ""}
                                onChange={(e) => handleChange("address", {
                                  ...updatedProfile.address,
                                  state: e.target.value
                                })}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200"
                                placeholder="State/Province"
                                required
                            />
                          </div>

                          {/* Zip Code */}
                          <div className="space-y-2">
                            <RequiredLabel text="Zip/Postal Code" />
                            <input
                                type="text"
                                value={updatedProfile.address?.zipCode || ""}
                                onChange={(e) => handleChange("address", {
                                  ...updatedProfile.address,
                                  zipCode: e.target.value
                                })}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200"
                                placeholder="Zip/Postal Code"
                                required
                            />
                          </div>
                        </div>
                      </motion.div>

                      {/* Location Matching Choices */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                      >
                        <div className="flex justify-between items-center">
                          <RequiredLabel text="Location Matching Choices" />
                          {!updatedProfile.locationPreference && (
                            <span className="text-xs text-amber-500">Required</span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {[
                            { value: "home", label: "Home location only" },
                            { value: "current", label: "Current location", note: "(Location access required)" },
                            { value: "both", label: "Both Home and Current Locations", note: "(Location access required)" }
                          ].map((option) => (
                            <motion.button
                              key={option.value}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleChange("locationPreference", option.value)}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.locationPreference === option.value
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span>{option.label}</span>
                                {option.note && (
                                  <span className="text-xs text-[#FE3E00]">{option.note}</span>
                                )}
                              </div>
                            </motion.button>
                          ))}
                        </div>
                  </motion.div>

                      {/* Distance Matching Preference */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                      >
                    <div className="flex justify-between items-center">
                          <label className="text-sm text-[#FE3E00]">Distance Matching Preference</label>
                          <span className="text-sm text-gray-400">{updatedProfile.distancePreference || 50}miles</span>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {[10, 25, 50, 100, 150].map((distance) => (
                      <motion.button
                              key={distance}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleChange("distancePreference", distance)}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.distancePreference === distance
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                              {`Within ${distance}miles`}
                      </motion.button>
                          ))}
                        </div>
                  </motion.div>
                      {/* Two-Factor Authentication */}
                      <motion.div
                          className="space-y-2"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.6 }}
                      >
                        <div className="flex items-center gap-3">
                          <Switch
                              id="twoFactorAuth"
                              checked={updatedProfile.isTwoFactorAuth || false}
                              onCheckedChange={(checked) => handleChange("isTwoFactorAuth", checked)}
                              className="data-[state=checked]:bg-[#FE3E00]"
                          />
                          <Label htmlFor="twoFactorAuth" className="text-sm text-[#FE3E00]">
                            Enable Two-Factor Authentication
                          </Label>
                        </div>
                        <div className="flex items-center gap-3">
                          <Switch
                              id="isProfileReview"
                              checked={updatedProfile.isProfileReview || false}
                              onCheckedChange={(checked) => handleChange("isProfileReview", checked)}
                              className="data-[state=checked]:bg-[#FE3E00]"
                          />
                          <Label htmlFor="isProfileReview" className="text-sm text-[#FE3E00]">
                            Enable Community Profile Review
                          </Label>
                        </div>
                        <p className="text-xs text-gray-400">
                          Let other users anonymously review your profile based on photos and content. Receive constructive feedback and rate others in return. All activity is moderated to prevent abuse.
                        </p>
                      </motion.div>
                      {/* Warning about private information */}
                      <motion.div
                        className="mt-6 p-4 bg-[#FE3E00]/10 border border-[#FE3E00]/20 rounded-lg"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                      >
                        <div className="flex items-start gap-3">
                          <Lock className="w-5 h-5 text-[#FE3E00] mt-0.5" />
                          <div className="space-y-1">
                            <h4 className="font-medium text-[#FE3E00]">Private Information</h4>
                            <p className="text-sm text-gray-400">
                              This information is kept private and will not be displayed to other users.
                              Only your display name and selected location will be visible on your profile.
                            </p>
                          </div>
                        </div>
                </motion.div>
                    </div>
              )}

                  {activeTab === "identity-relationships" && (
                    <div className="space-y-8">
                      {/* Gender Identity */}
                <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <RequiredLabel text="Gender Identity" />
                        <div className="grid grid-cols-2 gap-4">
                          {genderIdentityOptions.map((option) => (
                            <motion.button
                              key={option.value}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleChange("genderIdentity", option.value)}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.genderIdentity === option.value
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                              {option.label}
                            </motion.button>
                          ))}
                        </div>
                  </motion.div>

                      {/* Partner Gender Preferences */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <RequiredLabel text="Partner Gender Preference(s)" />
                        <div className="grid grid-cols-2 gap-4">
                          {genderIdentityOptions.map((option) => (
                            <motion.button
                              key={option.value}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleMultiSelect("genderPreference", option.value)}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.genderPreference?.includes(option.value)
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`w-4 h-4 border rounded ${
                                  updatedProfile.genderPreference?.includes(option.value)
                                    ? "bg-[#FE3E00] border-[#FE3E00]"
                                    : "border-gray-500"
                                }`}>
                                  {updatedProfile.genderPreference?.includes(option.value) && (
                                    <Check className="w-3 h-3 text-white" />
                                  )}
                                </div>
                                {option.label}
                              </div>
                            </motion.button>
                          ))}
                        </div>
                  </motion.div>

                      {/* Relationship Status */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <RequiredLabel text="Relationship Status" />
                        <div className="grid grid-cols-1 gap-4">
                          {relationshipStatusOptions.map((option) => (
                            <motion.button
                              key={option.value}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleChange("relationshipStatus", option.value)}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.relationshipStatus === option.value
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                              {option.label}
                            </motion.button>
                          ))}
                        </div>
                  </motion.div>

                      {/* Relationship Preferences Section */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="space-y-4"
                      >
                        <div className="flex justify-between items-center">
                          <RequiredLabel text="Relationship Preferences" />
                          {(!updatedProfile.relationshipPreference || updatedProfile.relationshipPreference.length === 0) && (
                            <span className="text-xs text-amber-500">Must select at least one option</span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {relationshipPreferenceOptions.map((option) => (
                            <motion.button
                              key={option.value}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleMultiSelect("relationshipPreference", option.value)}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.relationshipPreference?.includes(option.value)
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                                {option.label}
                            </motion.button>
                          ))}
                        </div>
                  </motion.div>
                      {/* Visual CAPTCHA Verification */}
                      <motion.div
                          className="space-y-4"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.7 }}
                      >
                        <div className="flex items-center gap-2">
                          <Shield className="w-5 h-5 text-[#FE3E00]" />
                          <Label className="text-sm text-[#FE3E00]">Human Verification</Label>
                        </div>

                        <div className="space-y-3">
                          <p className="text-sm text-gray-300">
                            Select the color: <span className="font-bold capitalize">{correctColor}</span>
                          </p>

                          <div className="grid grid-cols-3 gap-3">
                            {captchaColors.map((color) => (
                                <motion.button
                                    key={color}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => {
                                      setSelectedColor(color);
                                      if (color === correctColor) {
                                        setCaptchaVerified(true);
                                        handleChange("isHuman", true);
                                      } else {
                                        setCaptchaVerified(false);
                                        handleChange("isHuman", false);
                                      }
                                    }}
                                    className={`h-12 rounded-lg border-2 transition-all ${
                                        selectedColor === color
                                            ? color === correctColor
                                                ? 'border-green-500 shadow-green-500/20'
                                                : 'border-red-500 shadow-red-500/20'
                                            : 'border-white/10 hover:border-white/20'
                                    }`}
                                    style={{ backgroundColor: color }}
                                    aria-label={color}
                                />
                            ))}
                          </div>

                          <div className="flex items-center justify-between">
                            {captchaVerified ? (
                                <div className="flex items-center gap-2 text-green-500">
                                  <Check className="w-4 h-4" />
                                  <span className="text-sm">Verified!</span>
                                </div>
                            ) : selectedColor ? (
                                <div className="flex items-center gap-2 text-red-500">
                                  <X className="w-4 h-4" />
                                  <span className="text-sm">Try again</span>
                                </div>
                            ) : null}

                            <button
                                onClick={generateColorCaptcha}
                                className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
                            >
                              <RefreshCw className="w-3 h-3" />
                              Refresh CAPTCHA
                            </button>
                          </div>
                        </div>
                      </motion.div>
                      {/* Open To Section */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="space-y-4"
                      >
                        <div className="flex justify-between items-center">
                          <RequiredLabel text="Open To" />
                          {(!updatedProfile.openTo || updatedProfile.openTo.length === 0) && (
                            <span className="text-xs text-amber-500">Must select at least one option</span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {openToOptions.map((option) => (
                            <motion.button
                              key={option.value}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleMultiSelect("openTo", option.value)}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.openTo?.includes(option.value)
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                                  {option.label}
                            </motion.button>
                          ))}
                        </div>
                  </motion.div>
                    </div>
                  )}

                  {activeTab === "about-me" && (
                    <div className="space-y-8">
                      {/* Photos Section - Updated with smaller size */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <div className="flex justify-between items-center">
                          <label className="text-sm text-[#FE3E00]">Photos</label>
                          <span className="text-xs text-gray-400">
                            {updatedProfile.photos.length}/4 photos (min: 1)
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 max-w-[400px] mx-auto">
                          {[...Array(4)].map((_, index) => (
                            <motion.div
                              key={index}
                              className="relative aspect-square w-full max-w-[180px] rounded-lg overflow-hidden"
                            >
                              {updatedProfile.photos[index] ? (
                                <div className="relative group">
                                  <img
                                    src={updatedProfile.photos[index]}
                                    alt={`Photo ${index + 1}`}
                                    className="w-full h-full object-cover"
                                  />
                                  <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => handlePhotoRemove(index)}
                                    className="absolute top-2 right-2 p-1.5 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <Trash2 className="w-3 h-3 text-white" />
                                  </motion.button>
                                </div>
                              ) : (
                                <label className="flex items-center justify-center w-full h-full border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-[#FE3E00] transition-colors">
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhotoUpload}
                                    className="hidden"
                                    disabled={updatedProfile.photos.length >= 4}
                                  />
                                  <PlusCircle className="w-6 h-6 text-gray-400" />
                                </label>
                              )}
                            </motion.div>
                          ))}
                        </div>
                  </motion.div>

                      {/* Display Name */}
                      <motion.div
                        className="space-y-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <RequiredLabel text="Preferred/Display Name" />
                    <input
                          type="text"
                          value={updatedProfile.displayName || ""}
                          onChange={(e) => handleChange("displayName", e.target.value)}
                          className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200"
                          placeholder="Enter your display name"
                        />
                      </motion.div>

                      {/* Bio */}
                      <motion.div
                        className="space-y-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <RequiredLabel text="Bio" />
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-400">
                            {updatedProfile.bio?.length || 0}/500 characters
                          </span>
                    </div>
                        <textarea
                          value={updatedProfile.bio || ""}
                          onChange={(e) => handleChange("bio", e.target.value)}
                          maxLength={500}
                          rows={4}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200 resize-none"
                          placeholder="Write a little about yourself..."
                        />
                        <p className="text-xs text-gray-400">
                          Share something interesting about yourself that makes you unique!
                        </p>
                      </motion.div>

                      {/* Pronouns */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <RequiredLabel text="Pronouns" />
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            {["any", "he/him", "she/her", "they/them", "other"].map((option) => (
                              <motion.button
                                key={option}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handleChange("pronouns", { type: option === "other" ? "custom" : "preset", preset: option })}
                                className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                  updatedProfile.pronouns?.type === (option === "other" ? "custom" : "preset") &&
                                  updatedProfile.pronouns?.preset === option
                                    ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                    : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                                }`}
                              >
                                {option.charAt(0).toUpperCase() + option.slice(1)}
                              </motion.button>
                            ))}
                          </div>

                          {updatedProfile.pronouns?.type === "custom" && (
                            <div className="grid grid-cols-2 gap-4">
                        <input
                          type="text"
                                value={updatedProfile.pronouns?.custom?.pronoun1 || ""}
                                onChange={(e) => handleChange("pronouns", {
                                  ...updatedProfile.pronouns,
                                  custom: { ...updatedProfile.pronouns.custom, pronoun1: e.target.value }
                                })}
                                className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white"
                                placeholder="Pronoun 1"
                              />
                        <input
                          type="text"
                                value={updatedProfile.pronouns?.custom?.pronoun2 || ""}
                                onChange={(e) => handleChange("pronouns", {
                                  ...updatedProfile.pronouns,
                                  custom: { ...updatedProfile.pronouns.custom, pronoun2: e.target.value }
                                })}
                                className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white"
                                placeholder="Pronoun 2"
                        />
                      </div>
                          )}
                    </div>
                  </motion.div>

                      {/* Education Level */}
                <motion.div
                        className="space-y-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <RequiredLabel text="Education Level" />
                        <select
                          value={updatedProfile.educationLevel || ""}
                          onChange={(e) => handleChange("educationLevel", e.target.value)}
                          className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white"
                        >
                          <option className="bg-black text-white" value="">
                            Select Education Level
                          </option>
                          <option className="bg-black text-white" value="highschool">
                            High School
                          </option>
                          <option className="bg-black text-white" value="degree">
                            Bachelor&#39;s Degree
                          </option>
                          <option className="bg-black text-white" value="advanced">
                            Advanced Degree
                          </option>
                        </select>
                      </motion.div>

                      {/* Profession */}
                      <motion.div
                        className="space-y-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <RequiredLabel text="Profession" />
                        <input
                          type="text"
                          value={updatedProfile.profession || ""}
                          onChange={(e) => handleChange("profession", e.target.value)}
                          className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200"
                          placeholder="Enter your profession"
                          required
                        />
                      </motion.div>

                      {/* Social Media Links */}
                        <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <div className="flex justify-between items-center">
                          <label className="text-sm text-[#FE3E00]">Social Media Links</label>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              const newLinks = updatedProfile.socialMediaLinks ? { ...updatedProfile.socialMediaLinks } : {};
                              const linkCount = Object.keys(newLinks).length;
                              newLinks[`link${linkCount + 1}`] = '';
                              setUpdatedProfile({ ...updatedProfile, socialMediaLinks: newLinks });
                            }}
                            className="flex items-center gap-1 text-sm text-[#FE3E00] hover:text-[#FF6B4A] transition-colors"
                          >
                            <PlusCircle className="w-4 h-4" />
                            <span>Add Link</span>
                          </motion.button>
                        </div>
                        <div className="space-y-3">
                          {Object.entries(updatedProfile.socialMediaLinks || {}).map(([key, url], index) => (
                            <div key={key} className="flex gap-2">
                              <div className="flex-1">
                                <input
                                  type="url"
                                  value={url as string}
                                  onChange={(e) => {
                                    const newLinks = { ...updatedProfile.socialMediaLinks };
                                    newLinks[key] = e.target.value;
                                    setUpdatedProfile({ ...updatedProfile, socialMediaLinks: newLinks });
                                  }}
                                  placeholder="Enter social media URL"
                                  className="w-full px-4 py-2.5 bg-[#1A2333] border border-gray-700/50 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200"
                                />
                          </div>
                          <motion.button
                                whileHover={{ scale: 1.05, backgroundColor: 'rgb(239, 68, 68, 0.2)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                  const newLinks = { ...updatedProfile.socialMediaLinks };
                                  delete newLinks[key];
                                  setUpdatedProfile({ ...updatedProfile, socialMediaLinks: newLinks });
                                }}
                                className="p-2 text-red-500 hover:text-red-400 transition-colors bg-[#1A2333] border border-gray-700/50 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                          </motion.button>
                          </div>
                          ))}
                          {(!updatedProfile.socialMediaLinks || Object.keys(updatedProfile.socialMediaLinks).length === 0) && (
                            <div className="text-center py-4 text-gray-400 text-sm bg-[#1A2333] border border-gray-700/50 rounded-lg">
                              No social media links added yet
                            </div>
                          )}
                        </div>
                      </motion.div>

                      {/* Interests with limits */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <div className="flex justify-between items-center">
                          <label className="text-sm text-[#FE3E00]">Interests</label>
                          <span className="text-xs text-gray-400">
                            {updatedProfile.interests?.length || 0}/6 selected (min: 5)
                              </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          {predefinedInterests.map((interest) => (
                            <motion.button
                              key={interest.id}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                if (!updatedProfile.interests?.includes(interest.id) &&
                                    (updatedProfile.interests?.length || 0) >= 6) {
                                  return; // Don't add if already at max
                                }
                                handleInterestToggle(interest.id);
                              }}
                              disabled={!updatedProfile.interests?.includes(interest.id) &&
                                       (updatedProfile.interests?.length || 0) >= 6}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.interests?.includes(interest.id)
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : (!updatedProfile.interests?.includes(interest.id) && 
                                     (updatedProfile.interests?.length || 0) >= 6)
                                      ? "border-white/10 bg-white/5 text-gray-400 opacity-50 cursor-not-allowed"
                                      : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <interest.icon className={`w-4 h-4 ${updatedProfile.interests?.includes(interest.id) ? "animate-pulse" : ""}`} />
                                  {interest.label}
                                </div>
                                <div className={`w-4 h-4 border rounded ${
                                  updatedProfile.interests?.includes(interest.id)
                                    ? "bg-[#FE3E00] border-[#FE3E00]"
                                    : "border-gray-500"
                                }`}>
                                  {updatedProfile.interests?.includes(interest.id) && (
                                    <Check className="w-3 h-3 text-white" />
                      )}
                    </div>
                              </div>
                            </motion.button>
                          ))}
                        </div>
                  </motion.div>
                    </div>
                  )}

                  {activeTab === "lifestyle" && (
                    <div className="space-y-8">
                      {/* Dietary Preferences */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <RequiredLabel text="Dietary Preferences" />
                        <div className="grid grid-cols-2 gap-4">
                          {["Vegetarian", "Vegan", "Non-Vegetarian", "Flexitarian"].map((option) => (
                            <motion.button
                              key={option}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleChange("dietaryPreference", option)}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.dietaryPreference === option
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                              {option}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>

                      {/* Smoking Habits */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                      >
                        <RequiredLabel text="Smoking Habits" />
                        <div className="grid grid-cols-3 gap-4">
                          {["Never", "Occasionally", "Regularly"].map((option) => (
                            <motion.button
                              key={option}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleChange("smokingHabits", option)}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.smokingHabits === option
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                              {option}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>

                      {/* Alcohol Consumption */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <RequiredLabel text="Alcohol Consumption" />
                        <div className="grid grid-cols-3 gap-4">
                          {["Never", "Occasionally", "Regularly"].map((option) => (
                            <motion.button
                              key={option}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleChange("alcoholConsumption", option)}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.alcoholConsumption === option
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                              {option}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>

                      {/* Fitness Habits */}
                      <motion.div
                        className="space-y-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        <RequiredLabel text="Fitness Habits" />
                        <textarea
                          value={updatedProfile.fitnessHabits || ""}
                          onChange={(e) => handleChange("fitnessHabits", e.target.value)}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200 resize-none"
                          placeholder="Describe your fitness habits..."
                          rows={4}
                        />
                      </motion.div>

                      {/* People Describe me as */}
                      <motion.div
                          className="space-y-4"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 }}
                      >
                        <RequiredLabel text="People Describe me as" />

                        {/* Input to add custom trait */}
                        <div className="flex gap-2">
                          <input
                              type="text"
                              placeholder="Type how people describe you..."
                              value={newTrait}
                              onChange={(e) => setNewTrait(e.target.value)}
                              className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 flex-1"
                          />
                          <button
                              onClick={() => {
                                const trimmed = newTrait.trim();
                                if (
                                    trimmed &&
                                    ![
                                      ...customTraits,
                                      "Adventurous", "Creative", "Ambitious", "Compassionate",
                                      "Intellectual", "Humorous", "Empathetic", "Confident"
                                    ].includes(trimmed)
                                ) {
                                  setCustomTraits([...customTraits, trimmed]);
                                  setNewTrait("");
                                }
                              }}
                              className="px-4 py-2 rounded-lg bg-[#FE3E00] text-white hover:bg-[#ff5126] transition"
                          >
                            Add
                          </button>
                        </div>

                        {/* Trait selection */}
                        <div className="grid grid-cols-2 gap-4">
                          {Array.from(new Set([

                            ...updatedProfile.personalityTraits,
                            "Adventurous", "Creative", "Ambitious", "Compassionate",
                            "Intellectual", "Humorous", "Empathetic", "Confident",
                            ...customTraits,
                          ])).map((trait) => (
                              <motion.button
                                  key={trait}
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => handleMultiSelect("personalityTraits", trait)}
                                  className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                      updatedProfile.personalityTraits?.includes(trait)
                                          ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                          : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                                  }`}
                              >
                                <div className="flex items-center gap-2">
                                  <div className={`w-4 h-4 border rounded ${
                                      updatedProfile.personalityTraits?.includes(trait)
                                          ? "bg-[#FE3E00] border-[#FE3E00]"
                                          : "border-gray-500"
                                  }`}>
                                    {updatedProfile.personalityTraits?.includes(trait) && (
                                        <Check className="w-3 h-3 text-white" />
                                    )}
                                  </div>
                                  {trait}
                                </div>
                              </motion.button>
                          ))}
                        </div>
                      </motion.div>


                      {/* Life Goals & Aspirations */}
                      <motion.div
                        className="space-y-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                      >
                        <RequiredLabel text="Life Goals & Aspirations" />
                        <textarea
                          value={updatedProfile.lifeGoals || ""}
                          onChange={(e) => handleChange("lifeGoals", e.target.value)}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200 resize-none"
                          placeholder="Share your life goals and aspirations..."
                          rows={4}
                        />
                      </motion.div>

                      {/* Travel Preferences */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                      >
                        <RequiredLabel text="Travel Style" />
                        <div className="grid grid-cols-2 gap-4">
                          {["Adventure", "Luxury", "Backpacking", "Cultural", "Relaxation", "Business"].map((style) => (
                            <motion.button
                              key={style}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleMultiSelect("travelStyle", style)}
                              className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
                                updatedProfile.travelStyle?.includes(style)
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FF6B4A]/20 text-white"
                                  : "border-white/10 bg-white/5 text-gray-400 hover:text-white hover:border-white/20"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`w-4 h-4 border rounded ${
                                  updatedProfile.travelStyle?.includes(style)
                                    ? "bg-[#FE3E00] border-[#FE3E00]"
                                    : "border-gray-500"
                                }`}>
                                  {updatedProfile.travelStyle?.includes(style) && (
                                    <Check className="w-3 h-3 text-white" />
                                  )}
                                </div>
                                {style}
                              </div>
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>

                      {/* Bucket List */}
                      <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                      >
                        <div className="flex justify-between items-center">
                          <label className="text-sm text-[#FE3E00]">Bucket List</label>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              const newBucketList = [...(updatedProfile.bucketList || []), ""];
                              handleChange("bucketList", newBucketList);
                            }}
                            className="flex items-center gap-1 text-sm text-[#FE3E00] hover:text-[#FF6B4A] transition-colors"
                          >
                            <PlusCircle className="w-4 h-4" />
                            <span>Add Destination</span>
                          </motion.button>
                        </div>
                        <div className="space-y-3">
                          {(updatedProfile.bucketList || []).map((destination:any, index:any) => (
                            <div key={index} className="flex gap-2">
                              <input
                                type="text"
                                value={destination}
                                onChange={(e) => {
                                  const newBucketList = [...(updatedProfile.bucketList || [])];
                                  newBucketList[index] = e.target.value;
                                  handleChange("bucketList", newBucketList);
                                }}
                                placeholder="Enter a destination"
                                className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200"
                              />
                              <motion.button
                                whileHover={{ scale: 1.05, backgroundColor: 'rgb(239, 68, 68, 0.2)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                  const newBucketList = [...(updatedProfile.bucketList || [])];
                                  newBucketList.splice(index, 1);
                                  handleChange("bucketList", newBucketList);
                                }}
                                className="p-2 text-red-500 hover:text-red-400 transition-colors bg-white/5 border border-white/10 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                          ))}
                        </div>
                      </motion.div>

                      {/* Ideal First Date */}
                      <motion.div
                        className="space-y-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                      >
                        <RequiredLabel text="Ideal First Date" />
                        <textarea
                          value={updatedProfile.idealFirstDate || ""}
                          onChange={(e) => handleChange("idealFirstDate", e.target.value)}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200 resize-none"
                          placeholder="Describe your ideal first date..."
                          rows={4}
                        />
                      </motion.div>

                      {/* Deal Breakers */}
                      <motion.div
                        className="space-y-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.9 }}
                      >
                        <RequiredLabel text="Deal Breakers" />
                        <textarea
                          value={updatedProfile.dealBreakers || ""}
                          onChange={(e) => handleChange("dealBreakers", e.target.value)}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-[#FE3E00]/50 focus:border-[#FE3E00] text-white placeholder-gray-500 transition-all duration-200 resize-none"
                          placeholder="List your deal breakers..."
                          rows={4}
                        />
                      </motion.div>
                    </div>
                  )}

                  {activeTab === "questionnaires" && (
                    <div className="space-y-6">
                      {/* MBTI Test Card */}
                      <motion.div
                        className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#1A2333] to-[#0F1623] border border-white/10 p-6"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FE3E00]/10 rounded-full blur-3xl"></div>
                        <div className="relative space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                                <Brain className="w-5 h-5 text-[#FE3E00]" />
                                MBTI Personality Test
                              </h3>
                              <p className="text-sm text-gray-400">
                                Discover your personality type and how you interact with the world
                              </p>
                    </div>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => setShowMBTITest(true)}
                              className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#FE3E00] to-[#FF6B4A] text-white text-sm font-medium hover:opacity-90 transition-all duration-200 shadow-lg shadow-[#FE3E00]/20"
                            >
                              {mbtiResult ? "Retake Test" : "Take Test"}
                            </motion.button>
                          </div>

                          {mbtiResult && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                              className="mt-4 p-4 rounded-lg bg-white/5 border border-white/10"
                            >
                              <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                  <span className="text-sm text-gray-400">Your Result</span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-2xl font-bold text-white">{mbtiResult}</span>
                                    <Sparkles className="w-4 h-4 text-yellow-500" />
                    </div>
                                </div>
                                <div className="text-right">
                                  <span className="text-sm text-gray-400">Personality Type</span>
                                  <div className="text-sm font-medium text-[#FE3E00]">
                                    {mbtiResult && renderMBTIDescription(mbtiResult)}
                                  </div>
                                </div>
                              </div>
                </motion.div>
              )}
                        </div>
                      </motion.div>

                      {/* Love Language Test Card */}
                <motion.div
                        className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#1A2333] to-[#0F1623] border border-white/10 p-6"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FE3E00]/10 rounded-full blur-3xl"></div>
                        <div className="relative space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                                <Heart className="w-5 h-5 text-[#FE3E00]" />
                                Love Language Test
                              </h3>
                              <p className="text-sm text-gray-400">
                                Understand how you express and receive love in relationships
                              </p>
                    </div>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => setShowLoveLanguageTest(true)}
                              className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#FE3E00] to-[#FF6B4A] text-white text-sm font-medium hover:opacity-90 transition-all duration-200 shadow-lg shadow-[#FE3E00]/20"
                            >
                              {loveLanguageResult ? "Retake Test" : "Take Test"}
                            </motion.button>
                          </div>

                          {loveLanguageResult && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="mt-4 p-4 rounded-lg bg-white/5 border border-white/10"
                            >
                              <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                  <span className="text-sm text-gray-400">Your Primary Love Language</span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xl font-bold text-white">
                                      {loveLanguageResult.split('-').map(word =>
                                        word.charAt(0).toUpperCase() + word.slice(1)
                                      ).join(' ')}
                                    </span>
                                    <Heart className="w-4 h-4 text-pink-500 fill-pink-500" />
                                  </div>
                                </div>
                                <div className="text-right">
                                  <span className="text-sm text-gray-400">Understanding</span>
                                  <div className="text-sm font-medium text-[#FE3E00]">
                                    {loveLanguageResult === "words-of-affirmation" && "Expressing love through words"}
                                    {loveLanguageResult === "quality-time" && "Spending meaningful time together"}
                                    {loveLanguageResult === "receiving-gifts" && "Giving and receiving thoughtful gifts"}
                                    {loveLanguageResult === "acts-of-service" && "Doing things for your partner"}
                                    {loveLanguageResult === "physical-touch" && "Physical connection and affection"}
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </div>
                  </motion.div>

                      {/* Info Section */}
                      <motion.div
                        className="mt-6 p-4 rounded-lg bg-[#FE3E00]/10 border border-[#FE3E00]/20"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <div className="flex items-start gap-3">
                          <Info className="w-5 h-5 text-[#FE3E00] mt-0.5" />
                          <div className="space-y-1">
                            <h4 className="font-medium text-[#FE3E00]">Why Take These Tests?</h4>
                            <p className="text-sm text-gray-400">
                              Understanding your personality type and love language can help you build better relationships
                              and find more compatible matches. These insights help others understand you better too!
                            </p>
                          </div>
                        </div>
                  </motion.div>
                    </div>
              )}
                </motion.div>
            </AnimatePresence>
            </div>
          </div>

          {/* Save Button - Fixed at bottom */}
          <div className="p-6 bg-gradient-to-t from-[#0F1623] to-[#0F1623]/95 border-t border-white/5 backdrop-blur-sm">
            <div className="flex justify-end gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleClose}
                className="px-6 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors duration-200"
              >
                Cancel
              </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
                className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#FE3E00] to-[#FF6B4A] text-white hover:opacity-90 transition-opacity duration-200 flex items-center gap-2"
              >
              Save Changes
            </motion.button>
          </div>
          </div>

          {showSocialMediaModal && (
            <SocialMediaModal
              onClose={() => {
                setShowSocialMediaModal(false);
                setAddLinkButtonPosition(null);
              }}
              onResult={handleAddSocialMedia}
              buttonPosition={addLinkButtonPosition}
            />
          )}

          {showMBTITest && (
            <MBTITest
              onClose={() => setShowMBTITest(false)}
              onResult={handleMBTIResult}
            />
          )}

          {showLoveLanguageTest && (
            <LoveLanguageTest
              onClose={() => setShowLoveLanguageTest(false)}
              onResult={handleLoveLanguageResult}
            />
          )}
        </motion.div>
      </motion.div>
    </TooltipProvider>
  )
}

export default ProfileEdit

