'use client'

import React, { useState, useEffect } from 'react'
import { User, Star } from 'lucide-react'
import { auth, db } from '@/lib/firebaseConfig'
import { doc, getDoc } from 'firebase/firestore'

interface UserScores {
    photoScores: number[]
    overallPhotoAvg: number
    profileSummaryAvg: number
    photoTipCounts: { [key: string]: number }
    overallPhotoTipCounts: { [key: string]: number }
    profileSummaryTipCounts: { [key: string]: number }
    totalReviews: number
    lastUpdated: any
}

interface Profile {
    profileScores?: UserScores
}

const UserProfileScores: React.FC = () => {
    const [userScores, setUserScores] = useState<UserScores>()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchUserScores()
        console.log("This is the user score", userScores);
    }, [])

    const fetchUserScores = async () => {
        console.log("Fetching user scores...");

        try {
            const currentUser = auth.currentUser;
            console.log("Current user from auth:", currentUser);

            const userId = currentUser?.uid
            console.log("Using userId:", userId);

            if (!userId) {
                console.warn("No userId found. Exiting fetchUserScores.");
                return;
            }

            const userDocRef = doc(db, "users", userId);
            console.log("Firestore doc reference created:", userDocRef.path);

            const userDocSnap = await getDoc(userDocRef);
            console.log("Document snapshot fetched. Exists?", userDocSnap.exists());

            if (userDocSnap.exists()) {
                const userData = userDocSnap.data() as Profile;
                console.log("User data from Firestore:", userData);

                // @ts-ignore
                setUserScores(userData.profileScores || null);
                console.log("Set userScores to:", userData.profileScores || null);
            } else {
                console.warn(`No document found for userId: ${userId}`);
            }
        } catch (error) {
            console.error("Error fetching user scores:", error);
        } finally {
            setLoading(false);
            console.log("Finished fetching user scores. Loading set to false.");
        }
    };

    if (loading) {
        return (
            <div className="bg-gray-800 rounded-xl p-6 mb-8">
                <div className="animate-pulse">
                    <div className="h-6 bg-gray-700 rounded w-1/3 mb-4"></div>
                    <div className="grid md:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-gray-700 rounded-lg p-4">
                                <div className="h-4 bg-gray-600 rounded w-2/3 mb-3"></div>
                                <div className="space-y-2">
                                    <div className="h-3 bg-gray-600 rounded"></div>
                                    <div className="h-3 bg-gray-600 rounded w-3/4"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )
    }


    return (
        <div className="bg-gray-800 rounded-xl p-6 mb-8">
            <h2 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                <User size={20} />
                Your Profile Performance
            </h2>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Photo Scores */}
                <div className="bg-gray-700 rounded-lg p-4">
                    <h3 className="text-[#fe3e00] font-semibold mb-3">Photo Ratings</h3>
                    {
                        //@ts-ignore
                        userScores?.photoScores?.length > 0 ? (
                        <div className="space-y-2">
                            {
                                //@ts-ignore
                                userScores.photoScores.map((score: number, index: number) => (
                                <div key={index} className="flex justify-between text-sm">
                                    <span className="text-gray-300">Photo {index + 1}:</span>
                                    <span className={`font-semibold ${
                                        score >= 70 ? 'text-green-400' :
                                            score >= 40 ? 'text-yellow-400' :
                                                'text-red-400'
                                    }`}>
                                        {score}% Good
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-400 text-sm">No ratings yet</p>
                    )}
                </div>

                {/* Overall Ratings */}
                <div className="bg-gray-700 rounded-lg p-4">
                    <h3 className="text-[#fe3e00] font-semibold mb-3">Overall Ratings</h3>
                    {userScores ? (
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-300">Photo Quality:</span>
                                <div className="flex items-center gap-1">
                                    <Star size={14} className="text-yellow-400" />
                                    <span className="text-white font-semibold">
                                        {userScores.overallPhotoAvg || 0}/5
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-300">Profile Summary:</span>
                                <div className="flex items-center gap-1">
                                    <Star size={14} className="text-yellow-400" />
                                    <span className="text-white font-semibold">
                                        {userScores.profileSummaryAvg || 0}/5
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-300">Total Reviews:</span>
                                <span className="text-white font-semibold">
                                    {userScores.totalReviews || 0}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <p className="text-gray-400 text-sm">No ratings yet</p>
                    )}
                </div>

                {/* Top Improvement Tips */}
                <div className="bg-gray-700 rounded-lg p-4">
                    <h3 className="text-[#fe3e00] font-semibold mb-3">Top Improvement Tips</h3>
                    {userScores ? (
                        <div className="space-y-2 text-sm">
                            {/* Combine all tips and sort by frequency */}
                            {(() => {
                                const allTips = {
                                    ...userScores.photoTipCounts,
                                    ...userScores.overallPhotoTipCounts,
                                    ...userScores.profileSummaryTipCounts
                                }

                                return Object.entries(allTips)
                                    .sort(([,a], [,b]) => (b as number) - (a as number))
                                    .slice(0, 3)
                                    .map(([tip, count]) => (
                                        <div key={tip} className="text-gray-300">
                                            <span className="text-xs bg-red-900/50 px-2 py-1 rounded">
                                                {count}x
                                            </span>
                                            <span className="ml-2 text-xs">{tip}</span>
                                        </div>
                                    ))
                            })()}

                            {Object.keys({
                                ...userScores.photoTipCounts,
                                ...userScores.overallPhotoTipCounts,
                                ...userScores.profileSummaryTipCounts
                            }).length === 0 && (
                                <p className="text-gray-400 text-xs">No improvement tips yet</p>
                            )}
                        </div>
                    ) : (
                        <p className="text-gray-400 text-sm">No feedback yet</p>
                    )}
                </div>
            </div>
        </div>
    )
}

export default UserProfileScores
