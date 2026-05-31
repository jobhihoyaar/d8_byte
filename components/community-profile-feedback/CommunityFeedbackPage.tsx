'use client'
//@ts-ignore
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import NavbarPage from '@/components/NavbarPage'
import ProfileFeedbackCard from './ProfileFeedbackCard'
import {auth, db} from "@/lib/firebaseConfig";
import {doc, getDoc} from 'firebase/firestore'
import UserProfileScores from "@/components/community-profile-feedback/UserProfileScores";

interface Profile {
    id: string
    name: string
    photos: string[]
    avatar: string
    bio: string
    age: number
    gender: string
    genderIdentity: string
    location: string
    interests?: string[]
    occupation?: string
    isHuman?: boolean
    relationshipStatus: string
    backgroundCheckVerified?: any
    stiTestShared?: any
    partnerGenderPreferences: string[]
    relationshipPreference: string[]
}

interface CommunityFeedbackPageProps {
    initialProfiles: string
}

const CommunityFeedbackPage: React.FC<CommunityFeedbackPageProps> = ({
                                                                         initialProfiles
                                                                     }) => {
    const initalProfilesJSON = JSON.parse(initialProfiles)
    const router = useRouter()
    const [profiles, setProfiles] = useState<Profile[]>(JSON.parse(initialProfiles))
    const [filteredProfiles, setFilteredProfiles] = useState<Profile[]>(JSON.parse(initialProfiles))
    const [currentIndex, setCurrentIndex] = useState(0)
    const [reviewedProfiles, setReviewedProfiles] = useState<string[]>([])
    const [loading, setLoading] = useState<boolean>(true);
    useEffect(() => {
        filterProfiles();
        console.log("Profiles fetched")
        console.log(initalProfilesJSON)
    }, []);

    const filterProfiles = async () => {
        try {
            setLoading(true);
            const currentUser = auth.currentUser;
            const userId = currentUser?.uid;

            if (!userId) {
                console.error("No logged-in user found.");
                return;
            }

            const userDocRef = doc(db, "users", userId);
            const userDocSnap = await getDoc(userDocRef);

            if (!userDocSnap.exists()) {
                console.error("User document not found.");
                return;
            }

            const userData = userDocSnap.data() as Profile;

            if (!userData) {
                console.error("User data is empty.");
                return;
            }

            const userGenderPreferences: string[] = userData.partnerGenderPreferences || [];
            const userRelationshipPreferences: string[] = userData.relationshipPreference || [];

            if (!Array.isArray(userGenderPreferences) || !Array.isArray(userRelationshipPreferences)) {
                console.error("Invalid preference data format.");
                return;
            }
            console.log({profiles})
            const filteredProfiles = profiles.filter(profile => {
                if (!profile) return false;
                if (profile.id === userId) return false;

                // Gender preference check
                if (!userGenderPreferences.includes(profile.genderIdentity)) return false;

                // Relationship preference match
                const youLikeThem = userRelationshipPreferences.some(pref =>
                    Array.isArray(profile.relationshipPreference) &&
                    profile.relationshipPreference.includes(pref)
                );

                const theyLikeYou = Array.isArray(profile.relationshipPreference) &&
                    profile.relationshipPreference.some(pref =>
                        userRelationshipPreferences.includes(pref)
                    );

                return youLikeThem && theyLikeYou;
            });
            console.log({filteredProfiles})
            setProfiles(filteredProfiles);
        } catch (error) {
            setLoading(false);
            console.error("Error filtering profiles:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFeedbackSubmitted = (profileId: string) => {
        setReviewedProfiles(prev => [...prev, profileId])
        // Move to next profile
        if (currentIndex < filteredProfiles.length - 1) {
            setCurrentIndex(currentIndex + 1)
        } else {
            // Reset to beginning or show completion message
            setCurrentIndex(0)
        }
    }

    const currentProfile = filteredProfiles[currentIndex]

    return (
        <div className="bg-gradient-to-b from-black to-gray-900 font-body min-h-screen">
            <NavbarPage />

            <div className="max-w-6xl mx-auto pt-4 pb-16 px-4">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-white text-3xl font-bold mb-4">
                        Community Profile <span className="text-[#fe3e00]">Feedback</span>
                    </h1>
                    <p className="text-gray-300 text-lg mb-6">
                        Help fellow community members improve their profiles by providing constructive feedback
                    </p>
                </div>
                <UserProfileScores />

                {/* Main Content */}
                {profiles.length > 0 && filteredProfiles.length > 0 && !loading ? (

                    <div className="flex flex-col lg:flex-row gap-8">
                        <div className="flex-1">
                            <ProfileFeedbackCard
                                profile={currentProfile}
                                onFeedbackSubmitted={handleFeedbackSubmitted}
                                currentIndex={currentIndex + 1}
                                totalProfiles={profiles.length}
                            />
                        </div>

                        {/* Guidelines Sidebar */}
                        <div className="lg:w-80">
                            <div className="bg-gray-800 rounded-xl p-6 sticky top-6">
                                <h3 className="text-white text-xl font-bold mb-4">Feedback Guidelines</h3>
                                <div className="space-y-4 text-sm text-gray-300">
                                    <div>
                                        <h4 className="text-[#fe3e00] font-semibold mb-2">Be Constructive</h4>
                                        <p>Provide specific, actionable suggestions that can help improve their profile.</p>
                                    </div>
                                    <div>
                                        <h4 className="text-[#fe3e00] font-semibold mb-2">Stay Positive</h4>
                                        <p>Focus on improvements rather than just pointing out issues.</p>
                                    </div>
                                    <div>
                                        <h4 className="text-[#fe3e00] font-semibold mb-2">Be Specific</h4>
                                        <p>Mention particular photos, bio sections, or profile elements.</p>
                                    </div>
                                    <div>
                                        <h4 className="text-[#fe3e00] font-semibold mb-2">Consider Their Goals</h4>
                                        <p>Think about what type of connection they might be seeking.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <div className="text-gray-400 text-xl mb-4">No profiles available for review</div>
                        <p className="text-gray-500 mb-6">
                            {reviewedProfiles.length > 0
                                ? "You've reviewed all available profiles! Great job helping the community."
                                : "Check back later for new profiles to review."
                            }
                        </p>
                        <button
                            onClick={() => router.push('/profiles')}
                            className="px-6 py-2 bg-[#fe3e00] text-white rounded-full hover:bg-[#ff5722] transition-colors"
                        >
                            Browse Profiles
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default CommunityFeedbackPage
