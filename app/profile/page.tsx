"use client";

import { JSXElementConstructor, PromiseLikeOfReactNode, ReactElement, ReactNode, ReactPortal,
  useEffect,
  useState
} from "react";
import {useRouter} from "next/navigation";
import {doc, getDoc, updateDoc} from "firebase/firestore";
import {onAuthStateChanged, updateProfile} from "firebase/auth";
import {auth, db} from "@/lib/firebaseConfig";
import NavbarPage from "@/components/NavbarPage";
import Image from "next/image";
import {
  Edit, MapPin, Cake, GraduationCap, Briefcase, Heart, Camera,
  User, Calendar, MessageCircle, ChevronRight, Star, Sparkles,
  Zap, Shield, Coffee, Music, Compass, Book, Film, Palette,
  Utensils, Gamepad, Cpu, Shirt, Leaf, PenTool, Instagram,
  Globe, Brain, Gift, Upload, Users, Target, Check, Facebook,
  Twitter, Linkedin, Youtube, Link, AlertCircle, History
} from 'lucide-react';
import DpChange from "@/components/DpChange";
import ProfileEdit from "@/components/ProfileEdit";
import type {Profile} from "@/lib/users";
import type {MBTIType} from "@/types/mbti";
import type {LoveLanguage} from "@/types/love-language";
import {motion, AnimatePresence} from "framer-motion";
import {uploadToCloudinary} from "@/services/cloudinaryService";
import {arrayUnion, arrayRemove} from "firebase/firestore";
import STIDocumentUpload from "@/components/STIDocumentUpload";

// Add interface to extend Profile type with additional fields
interface ExtendedProfile extends Profile {
  isProfileReview: boolean;
  locationPreference?: "home" | "current" | "both";
  dateOfBirth?: string;
  stiDocuments?: {
    url: string;
    name: string;
    date: string;
  }[];
  stiTestShared?: string;

  address: any;

}

// Helper functions
const getValidPreset = (preset: string | undefined): "any" | "he/him" | "she/her" | "they/them" | "other" | undefined => {
  const validPresets = ["any", "he/him", "she/her", "they/them", "other"];
  return validPresets.includes(preset || '') ? preset as any : "any";
};

const getInterestIcon = (interest: string) => {
  const iconMap: Record<string, any> = {
    Music: Music,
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
    Painting: PenTool,
    Writing: PenTool,
  };
  const Icon = iconMap[interest] || Heart;
  return <Icon className="w-4 h-4 text-[#FE3E00]"/>;
};

const getMBTIDescription = (type: string): string => {
  const descriptions: Record<string, string> = {
    INFP: "Idealistic, loyal to values and people they care about. Seeks to understand people and help them fulfill their potential.",
    INTJ: "Strategic planner with a clear vision. Values intelligence and knowledge.",
    // Add other MBTI descriptions
  };
  return descriptions[type] || "A unique personality type";
};

const getLoveLanguageDescription = (language: string): string => {
  const descriptions: Record<string, string> = {
    "Words of Affirmation": "You value emotional support and encouragement through words.",
    "Physical Touch": "You feel loved through physical closeness and touch.",
    "Quality Time": "You appreciate focused, uninterrupted time together.",
    "Acts of Service": "You feel cared for when others do things to help you.",
    "Receiving Gifts": "You value thoughtful gifts as expressions of love.",
  };
  return descriptions[language] || "A unique way of expressing and receiving love";
};

const getValidCustomPronouns = (custom: { pronoun1?: string; pronoun2?: string } | undefined) => {
  if (!custom?.pronoun1 || !custom?.pronoun2) return undefined;
  return {
    pronoun1: custom.pronoun1,
    pronoun2: custom.pronoun2
  };
};

export default function Profile() {
  const [profile, setProfile] = useState<ExtendedProfile | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("about");
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const router = useRouter();

  // Listen for authentication state change
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/login");
        return;
      }
      setUserId(user.uid);
      await fetchProfile(user.uid);
    });

    return () => unsubscribe();
  }, [router]);

  const fetchProfile = async (uid: string) => {
    try {
      const profileRef = doc(db, "users", uid);
      const profileSnap = await getDoc(profileRef);

      if (profileSnap.exists()) {
        setProfile(profileSnap.data() as ExtendedProfile);
        if (!profileSnap.data().isProfileComplete) {
          setIsEditing(true);
        }
      } else {
        console.log("No profile data found!");
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentUpload = async (url: string, name: string) => {
    if (!userId) return;
    try {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, {
        stiDocuments: arrayUnion({
          url,
          name,
          date: new Date().toISOString(),
        }),
        stiTestShared: new Date().toISOString(),
      });
      setProfile((prev) =>
          prev
              ? {
                ...prev,
                stiDocuments: [
                  ...(prev.stiDocuments || []),
                  {url, name, date: new Date().toISOString()},
                ],
                stiTestShared: new Date().toISOString(),
              }
              : null
      );
    } catch (error) {
      console.error("Error uploading document:", error);
    }
  };

  const handleDocumentDelete = async (url: string) => {
    if (!userId) return;
    try {
      const userRef = doc(db, "users", userId);
      const documentToRemove = profile?.stiDocuments?.find((doc) => doc.url === url);
      if (documentToRemove) {
        await updateDoc(userRef, {
          stiDocuments: arrayRemove(documentToRemove),
        });
        setProfile((prev) =>
            prev
                ? {
                  ...prev,
                  stiDocuments: prev.stiDocuments?.filter((doc) => doc.url !== url) || [],
                }
                : null
        );
      }
    } catch (error) {
      console.error("Error deleting document:", error);
    }
  };


  const updateProfile = async (updatedData: Partial<ExtendedProfile>) => {
    if (!userId) return;
    try {
      const profileRef = doc(db, "users", userId);

      // Ensure all required fields are included
      const dataToUpdate = {
        ...updatedData,
        lastName: updatedData.lastName || profile?.lastName || "",
        profession: updatedData.profession || profile?.profession || "",
        homeAddress: updatedData.homeAddress || profile?.homeAddress || "",
        // Ensure other fields are properly set
        displayName: updatedData?.firstName + ' ' + updatedData?.lastName,
        name: updatedData.displayName || (updatedData.firstName && updatedData.lastName ?
            `${updatedData.firstName} ${updatedData.lastName}` : profile?.name || ""),
        locationPreference: updatedData.locationPreference || profile?.locationPreference || "home",
        // Initialize arrays if they don't exist
        gender: updatedData.gender || "",
        photos: updatedData.photos || profile?.photos || [],
        interests: updatedData.interests || profile?.interests || [],
        genderPreference: updatedData.genderPreference || profile?.genderPreference || [],
        relationshipPreference: updatedData.relationshipPreference || profile?.relationshipPreference || [],
        openTo: updatedData.openTo || profile?.openTo || [],
        personalityTraits: updatedData.personalityTraits || profile?.personalityTraits || [],
        travelStyle: updatedData.travelStyle || profile?.travelStyle || [],
        bucketList: updatedData.bucketList || profile?.bucketList || [],
        idealFirstDate: updatedData.idealFirstDate || profile?.idealFirstDate || [],
        dealBreakers: updatedData.dealBreakers || profile?.dealBreakers || [],
        isTwoFactorAuth: updatedData.isTwoFactorAuth || false,
        profileScores: {}
      };

      // Calculate zodiac sign if date of birth is being updated
      if (updatedData.dateOfBirth) {
        dataToUpdate.zodiacSign = getZodiacSign(updatedData.dateOfBirth);
      }

      // Clean up the pronouns object
      if (updatedData.pronouns) {
        dataToUpdate.pronouns = {
          type: updatedData.pronouns.type,
          ...(updatedData.pronouns.type === 'preset' ? {preset: updatedData.pronouns.preset} : {}),
          ...(updatedData.pronouns.type === 'custom' && updatedData.pronouns.custom ? {
            custom: {
              pronoun1: updatedData.pronouns.custom.pronoun1 || '',
              pronoun2: updatedData.pronouns.custom.pronoun2 || ''
            }
          } : {})
        };
      }

      // Update in Firebase
      await updateDoc(profileRef, dataToUpdate);
      // @ts-ignore
      setProfile(prev => prev ? {...prev, ...dataToUpdate} : null);
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  // Add useEffect to calculate zodiac sign when profile loads
  useEffect(() => {
    if (profile?.dob) {
      const zodiacSign = getZodiacSign(profile.dob);
      setProfile(prev => prev ? {...prev, zodiacSign} : null);
    }
  }, [profile?.dob]);

  // Add zodiac sign calculation function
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

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingBanner(true);
    try {
      const uploadedUrl = await uploadToCloudinary(file);
      const updatedPhotos = profile?.photos || [];
      updatedPhotos[1] = uploadedUrl; // Banner is always second photo
      await updateProfile({photos: updatedPhotos});
    } catch (error) {
      console.error("Error uploading banner:", error);
    } finally {
      setIsUploadingBanner(false);
    }
  };

  const formatAddress = (address: { street: string | number | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | PromiseLikeOfReactNode | null | undefined; city: string | number | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | PromiseLikeOfReactNode | null | undefined; state: string | number | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | PromiseLikeOfReactNode | null | undefined; zipCode: string | number | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | PromiseLikeOfReactNode | null | undefined; country: string | number | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | PromiseLikeOfReactNode | null | undefined; }) => {
    if (!address) return 'No address provided';
    return (
        <div className="space-y-1">
          <div>{address.street}</div>
          <div>{address.city}, {address.state} {address.zipCode}</div>
          <div>{address.country}</div>
        </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="absolute inset-0 bg-[#FE3E00]/20 rounded-full blur-xl"></div>
            <div className="w-16 h-16 border-t-4 border-[#FE3E00] border-solid rounded-full animate-spin relative"></div>
          </div>
          <p className="text-white mt-6 text-lg font-medium">Loading your profile...</p>
          <p className="text-gray-500 text-sm mt-2">Please wait a moment</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="bg-gradient-to-b from-gray-900 to-black p-8 rounded-2xl shadow-2xl text-center max-w-md mx-auto border border-gray-800">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-[#FE3E00]/20 rounded-full blur-xl"></div>
            <User className="w-16 h-16 text-[#FE3E00] mx-auto relative" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Profile Not Found</h2>
          <p className="text-gray-400 mb-8">We couldn&#39;t find your profile information. Please try again or create a new profile.</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-[#FE3E00] text-white rounded-lg hover:bg-opacity-90 transition-all duration-300 shadow-lg shadow-[#FE3E00]/20"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0A0A0A] to-[#121212] text-white pb-20">
      <NavbarPage />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 pt-16 pb-20"
      >
        {/* Banner Section with Parallax Effect */}
        <div className="relative mb-32 group">
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="h-80 rounded-3xl overflow-hidden group relative"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#FE3E00]/30 to-black/50 backdrop-blur-sm group-hover:from-[#FE3E00]/40 group-hover:to-black/60 transition-all duration-500" />
            <Image
              src={profile?.photos?.[1] || "/placeholders/default-banner.jpg"}
              alt="Profile Banner"
              width={1200}
              height={400}
              className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-1000"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#FE3E00]/10 to-black/80" />

            {/* Banner Edit Button with Glassmorphism */}
            <label className="absolute right-6 top-6 z-20 cursor-pointer opacity-0 group-hover:opacity-100 transition-all duration-300 scale-95 hover:scale-100">
              <div className="flex items-center gap-2 px-4 py-2.5 bg-[#FE3E00] backdrop-blur-md rounded-xl border border-[#FE3E00]/30 hover:bg-[#FE3E00]/90 transition-all duration-300 shadow-lg shadow-[#FE3E00]/20">
                <Upload className="w-4 h-4 text-white" />
                <span className="text-sm font-medium">Change Banner</span>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleBannerUpload}
                disabled={isUploadingBanner}
              />
            </label>
          </motion.div>

          {/* Profile Picture with Floating Effect */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="absolute -bottom-20 left-8"
          >
            <div className="relative group">
              <div className="w-40 h-40 rounded-full ring-4 ring-[#0A0A0A] overflow-hidden shadow-2xl">
                <Image
                  src={profile?.photos?.[0] || "/placeholders/default-photo.jpg"}
                  alt="Profile"
                  width={160}
                  height={160}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <DpChange
                setProfilePic={(url) =>
                  updateProfile({ photos: [url, ...profile?.photos?.slice(1) || []] })
                }
              />
            </div>
          </motion.div>
        </div>

        {/* Profile Info with Glass Effect */}
        <div className="mb-12 backdrop-blur-sm bg-white/5 p-8 rounded-2xl border border-white/10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col gap-4"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-4">
                  <h1 className="text-5xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                    {profile?.firstName + ' ' + profile?.lastName}
                  </h1>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#FE3E00] hover:bg-[#FE3E00]/90 text-white rounded-xl transition-all duration-300"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>

                    <a
                        href="/history"
                        className="flex items-center gap-2 px-4 py-2 bg-[#FE3E00] hover:bg-[#FE3E00]/90 text-white rounded-xl transition-all duration-300"
                    >
                        <History className="w-4 h-4" />
                        <span>History</span>
                    </a>
                </div>
                <div className="flex items-center flex-wrap gap-4">
                  {profile?.location && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors duration-300 group">
                      <MapPin className="w-4 h-4 text-[#FE3E00] group-hover:scale-110 transition-transform duration-300" />
                      <span className="text-gray-300">{profile.location}</span>
                    </div>
                  )}
                  {profile?.education && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors duration-300 group">
                      <GraduationCap className="w-4 h-4 text-[#FE3E00] group-hover:scale-110 transition-transform duration-300" />
                      <span className="text-gray-300 capitalize">{profile.education}</span>
                    </div>
                  )}
                  {profile?.profession && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors duration-300 group">
                      <Briefcase className="w-4 h-4 text-[#FE3E00] group-hover:scale-110 transition-transform duration-300" />
                      <span className="text-gray-300">{profile.profession}</span>
                    </div>
                  )}
                  {profile?.zodiacSign && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors duration-300 group">
                      <Star className="w-4 h-4 text-[#FE3E00] group-hover:scale-110 transition-transform duration-300" />
                      <span className="text-gray-300">{profile.zodiacSign}</span>
                    </div>
                  )}
                  {profile?.age && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors duration-300 group">
                      <Cake className="w-4 h-4 text-[#FE3E00] group-hover:scale-110 transition-transform duration-300" />
                      <span className="text-gray-300">{profile.age} years</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Main Content Grid with Glass Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="col-span-1 space-y-8"
          >
            {profile?.about && (
              <div className="backdrop-blur-sm bg-white/5 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-white/10 group hover:-translate-y-1">
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-3 text-[#FE3E00] group-hover:scale-105 transition-transform duration-300">
                  <User className="w-6 h-6" />
                About Me
              </h3>
                <p className="text-gray-300 leading-relaxed text-lg">{profile.about}</p>
              </div>
            )}

            {activeTab === "identity" && (
              <div className="backdrop-blur-sm bg-white/5 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-white/10 group hover:-translate-y-1">
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-3 text-[#FE3E00] group-hover:scale-105 transition-transform duration-300">
                  <User className="w-6 h-6" />
                  Identity & Preferences
                </h3>
                <div className="space-y-6">
                  {profile?.genderIdentity && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Gender Identity:</span>
                      <span className="text-white font-medium">{profile.genderIdentity}</span>
                    </div>
                  )}
                  {profile?.pronouns && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Pronouns:</span>
                      <span className="text-white font-medium">
                        {profile.pronouns.type === 'preset'
                          ? profile.pronouns.preset
                          : `${profile.pronouns.custom?.pronoun1}/${profile.pronouns.custom?.pronoun2}`}
                      </span>
                    </div>
                  )}
                  {profile?.genderPreference && profile.genderPreference.length > 0 && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Interested In:</span>
                      <div className="flex flex-wrap gap-2">
                        {profile.genderPreference.map((gender: string, index: number) => (
                          <span key={index} className="px-3 py-1 bg-[#FE3E00]/10 rounded-full text-sm text-[#FE3E00]">
                            {gender}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {profile?.relationshipPreference && profile.relationshipPreference.length > 0 && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Relationship Preference:</span>
                      <div className="flex flex-wrap gap-2">
                        {profile.relationshipPreference.map((pref: string, index: number) => (
                          <span key={index} className="px-3 py-1 bg-[#FE3E00]/10 rounded-full text-sm text-[#FE3E00]">
                            {pref}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {profile?.openTo && profile.openTo.length > 0 && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Open To:</span>
                      <div className="flex flex-wrap gap-2">
                        {profile.openTo.map((option: string, index: number) => (
                          <span key={index} className="px-3 py-1 bg-[#FE3E00]/10 rounded-full text-sm text-[#FE3E00]">
                            {option}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {profile?.address && (
                      <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                        <span className="text-gray-400 min-w-[140px]">Location:</span>
                        <div className="flex flex-col gap-1 text-white font-medium">
                          <span>{profile.address.street}</span>
                          <span className="text-sm text-gray-300">
        {profile.address.city}, {profile.address.state} {profile.address.zipCode}
      </span>
                          <span className="text-sm text-gray-300">{profile.address.country}</span>
                        </div>
                      </div>
                  )}
                  {profile?.distancePreference && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Distance Preference:</span>
                      <span className="text-white font-medium">{profile.distancePreference} miles</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {(profile?.dietaryPreference || profile?.smokingHabits || profile?.alcoholConsumption || profile?.fitnessHabits) && (
              <div className="backdrop-blur-sm bg-white/5 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-white/10 group hover:-translate-y-1">
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-3 text-[#FE3E00] group-hover:scale-105 transition-transform duration-300">
                  <Coffee className="w-6 h-6" />
                  Lifestyle
                </h3>
                <div className="space-y-6">
                  {profile?.dietaryPreference && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Dietary Preference:</span>
                      <span className="text-white font-medium">{profile.dietaryPreference}</span>
                    </div>
                  )}
                  {profile?.smokingHabits && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Smoking Habits:</span>
                      <span className="text-white font-medium">{profile.smokingHabits}</span>
                    </div>
                  )}
                  {profile?.alcoholConsumption && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Alcohol Consumption:</span>
                      <span className="text-white font-medium">{profile.alcoholConsumption}</span>
                    </div>
                  )}
                  {profile?.fitnessHabits && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Fitness Habits:</span>
                      <span className="text-white font-medium">{profile.fitnessHabits}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Identity Section with same styling as Lifestyle */}
            {(profile?.genderIdentity || profile?.pronouns || profile?.genderPreference || profile?.relationshipPreference || profile?.openTo || profile?.homeAddress || profile?.distancePreference) && (
              <div className="backdrop-blur-sm bg-white/5 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-white/10 group hover:-translate-y-1">
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-3 text-[#FE3E00] group-hover:scale-105 transition-transform duration-300">
                  <Users className="w-6 h-6" />
                  Identity & Preferences
                </h3>
                <div className="space-y-6">
                  {profile?.genderIdentity && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Gender Identity:</span>
                      <span className="text-white font-medium">{profile.genderIdentity}</span>
                    </div>
                  )}
                  {profile?.pronouns && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Pronouns:</span>
                      <span className="text-white font-medium">
                        {profile.pronouns.type === 'preset'
                          ? profile.pronouns.preset
                          : `${profile.pronouns.custom?.pronoun1}/${profile.pronouns.custom?.pronoun2}`}
                      </span>
                    </div>
                  )}
                  {profile?.genderPreference && profile.genderPreference.length > 0 && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Interested In:</span>
                      <div className="flex flex-wrap gap-2">
                        {profile.genderPreference.map((gender: string, index: number) => (
                          <span key={index} className="px-3 py-1 bg-[#FE3E00]/10 rounded-full text-sm text-[#FE3E00]">
                            {gender}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {profile?.relationshipPreference && profile.relationshipPreference.length > 0 && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Relationship Preference:</span>
                      <div className="flex flex-wrap gap-2">
                        {profile.relationshipPreference.map((pref: string, index: number) => (
                          <span key={index} className="px-3 py-1 bg-[#FE3E00]/10 rounded-full text-sm text-[#FE3E00]">
                            {pref}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {profile?.openTo && profile.openTo.length > 0 && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Open To:</span>
                      <div className="flex flex-wrap gap-2">
                        {profile.openTo.map((option: string, index: number) => (
                          <span key={index} className="px-3 py-1 bg-[#FE3E00]/10 rounded-full text-sm text-[#FE3E00]">
                            {option}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {profile?.address && (
                      <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                        <span className="text-gray-400 min-w-[140px]">Location:</span>
                        <div className="flex flex-col gap-1 text-white font-medium">
                          <span>{profile.address.street}</span>
                          <span className="text-sm text-gray-300">
        {profile.address.city}, {profile.address.state} {profile.address.zipCode}
      </span>
                          <span className="text-sm text-gray-300">{profile.address.country}</span>
                        </div>
                      </div>
                  )}
                  {profile?.distancePreference && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Distance Preference:</span>
                      <span className="text-white font-medium">{profile.distancePreference} miles</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>

          {/* Middle Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="col-span-1 space-y-8"
          >
            {(profile?.mbtiType || profile?.personalityTraits?.length) && (
              <div className="backdrop-blur-sm bg-white/5 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-white/10 group hover:-translate-y-1">
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-3 text-[#FE3E00] group-hover:scale-105 transition-transform duration-300">
                  <Brain className="w-6 h-6" />
                  Personality
                </h3>
                <div className="space-y-6">
                  {profile?.mbtiType && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">MBTI Type:</span>
                      <span className="text-white font-medium">{profile.mbtiType}</span>
                    </div>
                  )}
                  {profile?.personalityTraits && profile.personalityTraits.length > 0 && (
                    <div className="flex flex-wrap gap-3">
                      {profile.personalityTraits.map((trait, index) => (
                        <motion.span
                          key={index}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          className="px-4 py-2 bg-gradient-to-r from-[#FE3E00]/10 to-[#FF6B4D]/10 rounded-full text-sm text-[#FE3E00] border border-[#FE3E00]/20 hover:from-[#FE3E00]/20 hover:to-[#FF6B4D]/20 transition-all duration-300 transform hover:-translate-y-0.5"
                        >
                          {trait}
                        </motion.span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {profile?.lifeGoals && (
              <div className="backdrop-blur-sm bg-white/5 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-white/10 group hover:-translate-y-1">
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-3 text-[#FE3E00] group-hover:scale-105 transition-transform duration-300">
                  <Target className="w-6 h-6" />
                  Life Goals
                </h3>
                <p className="text-gray-300">{profile.lifeGoals}</p>
              </div>
            )}

            {(profile?.travelStyle?.length || profile?.bucketList?.length) && (
              <div className="backdrop-blur-sm bg-white/5 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-white/10 group hover:-translate-y-1">
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-3 text-[#FE3E00] group-hover:scale-105 transition-transform duration-300">
                  <Compass className="w-6 h-6" />
                  Travel & Bucket List
                </h3>
                <div className="space-y-6">
                  {profile?.travelStyle && profile.travelStyle.length > 0 && (
                    <div>
                      <h4 className="text-gray-400 mb-2">Travel Style:</h4>
                      <div className="flex flex-wrap gap-3">
                        {profile.travelStyle.map((style, index) => (
                          <motion.span
                            key={index}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="px-4 py-2 bg-gradient-to-r from-[#FE3E00]/10 to-[#FF6B4D]/10 rounded-full text-sm text-[#FE3E00] border border-[#FE3E00]/20 hover:from-[#FE3E00]/20 hover:to-[#FF6B4D]/20 transition-all duration-300 transform hover:-translate-y-0.5"
                          >
                            {style}
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  )}
                  {profile?.bucketList && profile.bucketList.length > 0 && (
                    <div>
                      <h4 className="text-gray-400 mb-2">Bucket List:</h4>
                      <div className="flex flex-wrap gap-3">
                        {profile.bucketList.map((item, index) => (
                          <motion.span
                            key={index}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="px-4 py-2 bg-gradient-to-r from-[#FE3E00]/10 to-[#FF6B4D]/10 rounded-full text-sm text-[#FE3E00] border border-[#FE3E00]/20 hover:from-[#FE3E00]/20 hover:to-[#FF6B4D]/20 transition-all duration-300 transform hover:-translate-y-0.5"
                          >
                            {item}
                          </motion.span>
                        ))}
                  </div>
                  </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="col-span-1 space-y-8"
          >
            <div className="backdrop-blur-sm bg-white/5 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-white/10 group hover:-translate-y-1">
              <h3 className="text-xl font-semibold mb-6 flex items-center gap-3 text-[#FE3E00] group-hover:scale-105 transition-transform duration-300">
                <Shield className="w-6 h-6" />
                Health Verification
              </h3>
              <div className="space-y-4">
                <p className="text-gray-300 text-sm">
                  Optionally share verified STI/Drug test results with matches.
                </p>

                {profile.stiTestShared && (
                    <div className="flex items-center gap-2 text-sm text-green-500">
                      <Check className="w-4 h-4" />
                      <span>
          Last shared: {new Date(profile.stiTestShared).toLocaleDateString()}
        </span>
                    </div>
                )}

                <STIDocumentUpload
                    documents={profile.stiDocuments || []}
                    onUpload={handleDocumentUpload}
                    onDelete={handleDocumentDelete}
                />
              </div>
            </div>
            {/* Social Media Section */}
            {profile?.socialMediaLinks && Object.keys(profile.socialMediaLinks).length > 0 && (
              <div className="backdrop-blur-sm bg-white/5 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-white/10 group hover:-translate-y-1">
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-3 text-[#FE3E00] group-hover:scale-105 transition-transform duration-300">
                  <Globe className="w-6 h-6" />
                  Social Media
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(profile.socialMediaLinks).map(([platform, url], index) => {
                    const getPlatformIcon = (platform: string) => {
                      const platformFromUrl = url.toLowerCase();
                      if (platformFromUrl.includes('instagram')) return <Instagram className="w-4 h-4" />;
                      if (platformFromUrl.includes('facebook')) return <Facebook className="w-4 h-4" />;
                      if (platformFromUrl.includes('twitter')) return <Twitter className="w-4 h-4" />;
                      if (platformFromUrl.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
                      if (platformFromUrl.includes('youtube')) return <Youtube className="w-4 h-4" />;
                      if (platformFromUrl.includes('telegram')) return <MessageCircle className="w-4 h-4" />;
                      return <Link className="w-4 h-4" />;
                    };

                    // Get platform display name from URL
                    const getPlatformDisplayName = (url: string) => {
                      const urlLower = url.toLowerCase();
                      if (urlLower.includes('instagram')) return 'Instagram';
                      if (urlLower.includes('facebook')) return 'Facebook';
                      if (urlLower.includes('twitter')) return 'Twitter';
                      if (urlLower.includes('linkedin')) return 'LinkedIn';
                      if (urlLower.includes('youtube')) return 'YouTube';
                      if (urlLower.includes('telegram')) return 'Telegram';

                      // Try to extract domain name for other URLs
                      try {
                        const domain = new URL(url).hostname
                          .replace('www.', '')
                          .split('.')[0]
                          .charAt(0).toUpperCase() +
                          new URL(url).hostname
                          .replace('www.', '')
                          .split('.')[0]
                          .slice(1);
                        return domain;
                      } catch {
                        return 'Link';
                      }
                    };

                    return (
                      <motion.a
                        key={platform}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-[#FE3E00]/10 transition-all duration-300 group/link border border-white/5 hover:border-[#FE3E00]/20"
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#FE3E00]/10 text-[#FE3E00] group-hover/link:scale-110 transition-transform duration-300">
                          {getPlatformIcon(platform)}
                        </div>
                        <span className="text-gray-300 text-sm font-medium group-hover/link:text-[#FE3E00] transition-colors duration-300">
                          {getPlatformDisplayName(url)}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-500 group-hover/link:text-[#FE3E00] group-hover/link:translate-x-1 transition-all duration-300 ml-auto" />
                      </motion.a>
                    );
                  })}
                </div>
              </div>
            )}

            {(profile?.idealFirstDate || profile?.dealBreakers || profile?.loveLanguage || profile?.genderPreference) && (
              <div className="backdrop-blur-sm bg-white/5 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-white/10 group hover:-translate-y-1">
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-3 text-[#FE3E00] group-hover:scale-105 transition-transform duration-300">
                  <Heart className="w-6 h-6" />
                  Community Preferences
                </h3>
                <div className="space-y-6">
                  {profile?.genderPreference && profile.genderPreference.length > 0 && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Interested In:</span>
                      <div className="flex flex-wrap gap-2">
                        {profile.genderPreference.map((gender: string, index: number) => (
                          <span key={index} className="px-3 py-1 bg-[#FE3E00]/10 rounded-full text-sm text-[#FE3E00]">
                            {gender}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {profile?.idealFirstDate && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Ideal First Date:</span>
                      <span className="text-white">{profile.idealFirstDate}</span>
                    </div>
                  )}
                  {profile?.dealBreakers && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Deal Breakers:</span>
                      <span className="text-white">{profile.dealBreakers}</span>
                    </div>
                  )}
                  {profile?.loveLanguage && (
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <span className="text-gray-400 min-w-[140px]">Love Language:</span>
                      <span className="text-white">{profile.loveLanguage}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {profile?.photos && profile.photos.length > 0 && (
              <div className="backdrop-blur-sm bg-white/5 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-white/10">
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-3 text-[#FE3E00]">
                  <Camera className="w-6 h-6" />
                Photos
              </h3>
                <div className="grid grid-cols-2 gap-6">
                  {profile.photos.map((photo, index) => (
                  <motion.div
                      key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                      className="relative aspect-square rounded-xl overflow-hidden group transform hover:scale-105 transition-transform duration-500"
                  >
                    <Image
                      src={photo}
                      alt={`Photo ${index + 1}`}
                      fill
                        className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Edit Profile Modal */}
        <AnimatePresence>
          {isEditing && profile && (
            <ProfileEdit
              profile={{
                id: profile.uid,
                firstName: profile.firstName || '',
                lastName: profile.lastName || '',
                email: profile.email,
                displayName: profile.name,
                dateOfBirth: profile.dob,
                dobEditCount: 0,
                gender: profile.gender as "male" | "female" | "other",
                genderPreference: profile.partnerGenderPreferences || [],
                interests: profile.interests || [],
                bio: profile.about,
                location: {
                  latitude: 0,
                  longitude: 0,
                  //@ts-ignore
                  address: profile.location
                },
                educationLevel: profile.education as "" | "highschool" | "degree" | "advanced",
                socialLinks: profile.socialMediaLinks ? Object.entries(profile.socialMediaLinks).map(([platform, url]) => ({ platform, url })) : [],
                photos: profile.photos || [],
                mbtiType: profile.mbtiType as MBTIType,
                // address: profile.location,
                // homeAddress: profile.homeAddress || '',
                address: profile.address,
                genderIdentity: profile.genderIdentity || '',
                relationshipStatus: profile.relationshipStatus || '',
                relationshipPreference: profile.relationshipPreference || [],
                openTo: profile.openTo || [],
                pronouns: profile.pronouns ? {
                  type: profile.pronouns.type,
                  preset: getValidPreset(profile.pronouns.preset),
                  custom: getValidCustomPronouns(profile.pronouns.custom)
                } : {
                  type: "preset",
                  preset: "any"
                },
                dietaryPreference: profile.dietaryPreference || '',
                smokingHabits: profile.smokingHabits || '',
                alcoholConsumption: profile.alcoholConsumption || '',
                fitnessHabits: profile.fitnessHabits || '',
                personalityTraits: profile.personalityTraits || [],
                lifeGoals: profile.lifeGoals || '',
                travelStyle: profile.travelStyle || [],
                bucketList: profile.bucketList || [],
                idealFirstDate: profile.idealFirstDate || '',
                dealBreakers: profile.dealBreakers || '',
                socialMediaLinks: profile.socialMediaLinks || {},
                loveLanguage: (profile.loveLanguage || '') as LoveLanguage,
                distancePreference: profile.distancePreference || 50,
                profession: profile.profession || '',
                locationPreference: profile.locationPreference,
                isTwoFactorAuth: profile.isTwoFactorAuth || false,
                isHuman: profile.isHuman || false,
                isProfileReview: profile.isProfileReview || false,
              }}
              onSave={(updatedProfile) => {
                updateProfile({
                  lookingFor: "",
                  name: updatedProfile.displayName,
                  displayName: updatedProfile.displayName,
                  firstName: updatedProfile.firstName,
                  lastName: updatedProfile.lastName || '',
                  email: updatedProfile.email,
                  about: updatedProfile.bio || '',
                  dob: updatedProfile.dateOfBirth,
                  education: updatedProfile.educationLevel,
                  gender: updatedProfile.gender as "male" | "female" | "other",
                  //@ts-ignore
                  location: updatedProfile.location?.address || '',
                  photos: updatedProfile.photos,
                  interests: updatedProfile.interests,
                  mbtiType: updatedProfile.mbtiType,
                  isProfileComplete: true,
                  genderIdentity: updatedProfile.genderIdentity,
                  relationshipStatus: updatedProfile.relationshipStatus,
                  relationshipPreference: updatedProfile.relationshipPreference,
                  openTo: updatedProfile.openTo,
                  pronouns: updatedProfile.pronouns,
                  dietaryPreference: updatedProfile.dietaryPreference,
                  smokingHabits: updatedProfile.smokingHabits,
                  alcoholConsumption: updatedProfile.alcoholConsumption,
                  fitnessHabits: updatedProfile.fitnessHabits,
                  personalityTraits: updatedProfile.personalityTraits,
                  lifeGoals: updatedProfile.lifeGoals,
                  travelStyle: updatedProfile.travelStyle,
                  partnerGenderPreferences: updatedProfile.genderPreference,
                  address: updatedProfile.address,
                  distancePreference: updatedProfile.distancePreference,
                  profession: updatedProfile.profession,
                  dealBreakers: updatedProfile.dealBreakers,
                  idealFirstDate: updatedProfile.idealFirstDate || '',
                  // @ts-ignore
                  locationPreference: updatedProfile.locationPreference || '',
                  isTwoFactorAuth: updatedProfile.isTwoFactorAuth || false,
                  isHuman: updatedProfile.isHuman || false,
                  isProfileReview: updatedProfile.isProfileReview || false,
                });
                setIsEditing(false);
              }}
              onClose={() => setIsEditing(false)}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

