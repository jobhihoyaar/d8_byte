'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import {
    MapPin, Star, MessageSquare, Send, ChevronLeft, ChevronRight,
    Check, User, Camera, FileText, Heart, ChevronDown
} from 'lucide-react'
import { motion } from 'framer-motion'
import {doc, setDoc, serverTimestamp, getDoc} from 'firebase/firestore'
import { db } from '@/lib/firebaseConfig'
import { collection, getDocs, updateDoc } from 'firebase/firestore'

interface Profile {
    id: string
    name: string
    photos: string[]
    avatar: string
    bio: string
    age: number
    gender: string
    location: string
    interests?: string[]
    occupation?: string
    isHuman?: boolean
    relationshipStatus: string
    backgroundCheckVerified?: any
    stiTestShared?: any
}

interface ProfileFeedbackCardProps {
    profile: Profile
    onFeedbackSubmitted: (profileId: string) => void
    currentIndex: number
    totalProfiles: number
}

const ProfileFeedbackCard: React.FC<ProfileFeedbackCardProps> = ({
                                                                     profile,
                                                                     onFeedbackSubmitted,
                                                                     currentIndex,
                                                                     totalProfiles
                                                                 }) => {
    const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
    const [photoRatings, setPhotoRatings] = useState<{ [index: number]: 'good' | 'needs-work' | null }>({})
    const [photoTips, setPhotoTips] = useState<{ [index: number]: string[] }>({})
    const [overallPhotoRating, setOverallPhotoRating] = useState(0)
    const [overallPhotoTips, setOverallPhotoTips] = useState<string[]>([])
    const [profileSummaryRating, setProfileSummaryRating] = useState(0)
    const [profileSummaryTips, setProfileSummaryTips] = useState<string[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)
    const photos = profile.photos && profile.photos.length > 0
        ? profile.photos
        : [profile.avatar || '/placeholders/default-photo.png']

    const photoTipOptions = [
        'Too similar to other photo(s)',
        'Low Quality (grainy/blurry)',
        'Low Effort',
        "Can't Identify You In Group"
    ]

    const overallPhotoTipOptions = [
        'Need More photos',
        'Need more variety in photos',
        'Low Quality (grainy/blurry)',
        'Low Effort',
        "Can't Identify you consistently"
    ]

    const profileSummaryTipOptions = [
        'Need More Information',
        'Low Effort',
        'Grammar/Punctuation',
        'Need More Questionnaires'
    ]

    const handlePhotoRating = (photoIndex: number, rating: 'good' | 'needs-work') => {
        setPhotoRatings(prev => ({
            ...prev,
            [photoIndex]: rating
        }))

        // Clear tips if rating changes to 'good'
        if (rating === 'good') {
            setPhotoTips(prev => ({
                ...prev,
                [photoIndex]: []
            }))
        }
    }

    const handlePhotoTips = (photoIndex: number, tip: string) => {
        setPhotoTips(prev => {
            const currentTips = prev[photoIndex] || []
            const updatedTips = currentTips.includes(tip)
                ? currentTips.filter(t => t !== tip)
                : [...currentTips, tip]

            return {
                ...prev,
                [photoIndex]: updatedTips
            }
        })
    }

    const handleOverallPhotoTips = (tip: string) => {
        setOverallPhotoTips(prev =>
            prev.includes(tip)
                ? prev.filter(t => t !== tip)
                : [...prev, tip]
        )
    }

    const handleProfileSummaryTips = (tip: string) => {
        setProfileSummaryTips(prev =>
            prev.includes(tip)
                ? prev.filter(t => t !== tip)
                : [...prev, tip]
        )
    }

    const handleSubmitFeedback = async () => {
        // Validate that all photos are rated
        const allPhotosRated = photos.every((_, index) => photoRatings[index])
        if (!allPhotosRated || !overallPhotoRating || !profileSummaryRating) {
            alert('Please provide ratings for all photos, overall photo quality, and profile summary.')
            return
        }

        setIsSubmitting(true)
        try {
            const feedbackData = {
                profileId: profile.id,
                photoRatings,
                photoTips,
                overallPhotoRating,
                overallPhotoTips,
                profileSummaryRating,
                profileSummaryTips,
                timestamp: serverTimestamp(),
                reviewerId: 'anonymous',
                profileName: profile.name
            }

            await setDoc(
                doc(db, `users/${profile.id}/reviews`, Date.now().toString()),
                feedbackData
            )

            // Calculate and update scores in users/{userId}
            const reviewsRef = collection(db, `users/${profile.id}/reviews`)
            const reviewsSnapshot = await getDocs(reviewsRef)
            const reviews = reviewsSnapshot.docs.map(doc => doc.data())

            // Calculate photo scores
            const photoScores = photos.map((_, photoIndex) => {
                const photoReviews = reviews.filter(r => r.photoRatings && r.photoRatings[photoIndex])
                const goodCount = photoReviews.filter(r => r.photoRatings[photoIndex] === 'good').length
                return photoReviews.length > 0 ? Math.round((goodCount / photoReviews.length) * 100) : 0
            })

            // Calculate averages
            const overallPhotoAvg = reviews.reduce((sum, r) => sum + (r.overallPhotoRating || 0), 0) / reviews.length
            const profileSummaryAvg = reviews.reduce((sum, r) => sum + (r.profileSummaryRating || 0), 0) / reviews.length

            // Count tips
            const photoTipCounts = {}
            const overallPhotoTipCounts = {}
            const profileSummaryTipCounts = {}

            reviews.forEach(review => {
                // Fix for photoTips - properly handle nested arrays
                const photoTipsValues = Object.values(review.photoTips || {})
                photoTipsValues.forEach(tipArray => {
                    if (Array.isArray(tipArray)) {
                        tipArray.forEach(tip => {
                            // @ts-ignore
                            photoTipCounts[tip] = (photoTipCounts[tip] || 0) + 1
                        })
                    }
                })

                // Handle overallPhotoTips array
                if (Array.isArray(review.overallPhotoTips)) {
                    review.overallPhotoTips.forEach(tip => {
                        // @ts-ignore
                        overallPhotoTipCounts[tip] = (overallPhotoTipCounts[tip] || 0) + 1
                    })
                }

                // Handle profileSummaryTips array
                if (Array.isArray(review.profileSummaryTips)) {
                    review.profileSummaryTips.forEach(tip => {
                        // @ts-ignore
                        profileSummaryTipCounts[tip] = (profileSummaryTipCounts[tip] || 0) + 1
                    })
                }
            })

            // Update user document with scores
            const userRef = doc(db, "users", profile.id);
            const userSnap = await getDoc(userRef);

            const newProfileScores = {
                profileName: profile.name || '',
                photoScores: photoScores ?? {},  // default empty object
                overallPhotoAvg: Math.round((overallPhotoAvg ?? 0) * 10) / 10,
                profileSummaryAvg: Math.round((profileSummaryAvg ?? 0) * 10) / 10,
                photoTipCounts: photoTipCounts ?? {},
                overallPhotoTipCounts: overallPhotoTipCounts ?? {},
                profileSummaryTipCounts: profileSummaryTipCounts ?? {},
                totalReviews: Array.isArray(reviews) ? reviews.length : 0,
                lastUpdated: serverTimestamp()
            };

            if (userSnap.exists()) {
                await updateDoc(userRef, { profileScores: newProfileScores });
            } else {
                // await setDoc(userRef, { profileScores: newProfileScores });
            }


            onFeedbackSubmitted(profile.id)

            // Reset form
            setPhotoRatings({})
            setPhotoTips({})
            setOverallPhotoRating(0)
            setOverallPhotoTips([])
            setProfileSummaryRating(0)
            setProfileSummaryTips([])
            setCurrentPhotoIndex(0)
        } catch (error) {
            console.error('Error submitting feedback:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const nextPhoto = () => {
        setCurrentPhotoIndex((prev) => (prev + 1) % photos.length)
    }

    const prevPhoto = () => {
        setCurrentPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length)
    }

    const RatingStars = ({ rating, setRating, label }: any) => (
        <div className="mb-4">
            <label className="text-white text-sm block mb-2">{label}</label>
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        onClick={() => setRating(star)}
                        className={`p-1 transition-colors ${
                            star <= rating ? 'text-yellow-400' : 'text-gray-600'
                        }`}
                    >
                        <Star size={20} fill={star <= rating ? 'currentColor' : 'none'} />
                    </button>
                ))}
            </div>
        </div>
    )

    const TipSelector = ({ selectedTips, onTipToggle, options, label }: any) => (
        <div className="mt-3">
            <label className="text-red-400 text-sm block mb-2">{label}</label>
            <div className="space-y-2">
                {options.map((tip: string) => (
                    <label key={tip} className="flex items-center space-x-2 text-sm">
                        <input
                            type="checkbox"
                            checked={selectedTips.includes(tip)}
                            onChange={() => onTipToggle(tip)}
                            className="rounded border-gray-600 text-[#fe3e00] focus:ring-[#fe3e00]"
                        />
                        <span className="text-gray-300">{tip}</span>
                    </label>
                ))}
            </div>
        </div>
    )

    if (totalProfiles <= 0) {
        return (
            <div className="bg-gray-800 rounded-2xl overflow-hidden shadow-xl">

                <div className="flex flex-col items-center justify-center p-12 text-center">
                    <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center mb-6">
                        <User size={40} className="text-gray-500" />
                    </div>
                    <h2 className="text-white text-2xl font-bold mb-4">No Profiles Found</h2>
                    <p className="text-gray-400 text-lg mb-6">
                        There are currently no profiles available for review.
                    </p>
                    <div className="bg-gray-700 rounded-lg p-4 w-full max-w-md">
                        <p className="text-gray-300 text-sm">
                            Please check back later or contact support if you believe this is an error.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-800 rounded-2xl overflow-hidden shadow-xl">
            {/* Progress Bar */}
            <div className="bg-gray-900 px-6 py-3">
                <div className="flex justify-between items-center text-sm text-gray-400 mb-2">
                    <span>Profile {currentIndex} of {totalProfiles}</span>
                    <span>{Math.round((currentIndex / totalProfiles) * 100)}% Complete</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                        className="bg-[#fe3e00] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(currentIndex / totalProfiles) * 100}%` }}
                    />
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 p-6">
                {/* Profile Display */}
                <div>
                    {/* Photos */}
                    <div className="relative h-80 mb-4 rounded-xl overflow-hidden">
                        <Image
                            src={photos[currentPhotoIndex]}
                            alt={`${profile.name}'s photo ${currentPhotoIndex + 1}`}
                            fill
                            className="object-cover"
                        />

                        {photos.length > 1 && (
                            <>
                                <button
                                    onClick={prevPhoto}
                                    className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <button
                                    onClick={nextPhoto}
                                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full"
                                >
                                    <ChevronRight size={16} />
                                </button>

                                {/* Photo indicators */}
                                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                                    {photos.map((_, index) => (
                                        <div
                                            key={index}
                                            className={`w-2 h-2 rounded-full ${
                                                index === currentPhotoIndex ? 'bg-white' : 'bg-white/50'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    {/* Individual Photo Rating */}
                    <div className="bg-gray-700 rounded-lg p-4 mb-4">
                        <h4 className="text-white font-semibold mb-3">
                            Rate Photo {currentPhotoIndex + 1} of {photos.length}
                        </h4>
                        <div className="flex gap-3 mb-3">
                            <button
                                onClick={() => handlePhotoRating(currentPhotoIndex, 'good')}
                                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                                    photoRatings[currentPhotoIndex] === 'good'
                                        ? 'bg-green-600 text-white'
                                        : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                                }`}
                            >
                                Good
                            </button>
                            <button
                                onClick={() => handlePhotoRating(currentPhotoIndex, 'needs-work')}
                                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                                    photoRatings[currentPhotoIndex] === 'needs-work'
                                        ? 'bg-red-600 text-white'
                                        : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                                }`}
                            >
                                Needs Work
                            </button>
                        </div>

                        {photoRatings[currentPhotoIndex] === 'needs-work' && (
                            <TipSelector
                                selectedTips={photoTips[currentPhotoIndex] || []}
                                onTipToggle={(tip: string) => handlePhotoTips(currentPhotoIndex, tip)}
                                options={photoTipOptions}
                                label="What needs improvement?"
                            />
                        )}
                    </div>

                    {/* Profile Info */}
                    <div className="space-y-3">
                        <div>
                            <h2 className="text-white text-2xl font-bold flex items-center gap-2">
                                {profile.name}, {profile.age},
                                {profile.isHuman && (
                                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#fe3e00]">
                                        <Check className="w-3 h-3 text-white" />
                                    </span>
                                )}
                            </h2>
                            <div className="flex items-center text-gray-300 text-sm mt-1">
                                <MapPin size={14} className="mr-1" />
                                {profile.location}
                            </div>
                            {profile.occupation && (
                                <div className="text-gray-300 text-sm">{profile.occupation}</div>
                            )}
                        </div>

                        {/* Bio */}
                        <div className="bg-gray-700 rounded-lg p-4">
                            <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                                <FileText size={16} />
                                Bio
                            </h4>
                            <p className="text-gray-300 text-sm leading-relaxed">
                                {profile.bio || "No bio provided"}
                            </p>
                        </div>

                        {/* Interests */}
                        {profile.interests && profile.interests.length > 0 && (
                            <div>
                                <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                                    <Heart size={16} />
                                    Interests
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {profile.interests.map((interest, idx) => (
                                        <span
                                            key={idx}
                                            className="bg-gray-700 text-gray-300 px-3 py-1 rounded-full text-xs capitalize"
                                        >
                                            {interest}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Feedback Form */}
                <div>
                    <h3 className="text-white text-xl font-bold mb-6">Provide Feedback</h3>

                    <div className="space-y-6">
                        {/* Overall Photo Quality */}
                        <div className="bg-gray-700 rounded-lg p-4">
                            <RatingStars
                                rating={overallPhotoRating}
                                setRating={setOverallPhotoRating}
                                label="Overall Photo Quality (1-5)"
                            />

                            {overallPhotoRating > 0 && overallPhotoRating <= 3 && (
                                <TipSelector
                                    selectedTips={overallPhotoTips}
                                    onTipToggle={handleOverallPhotoTips}
                                    options={overallPhotoTipOptions}
                                    label="What needs improvement with photos overall?"
                                />
                            )}
                        </div>

                        {/* Profile Summary */}
                        <div className="bg-gray-700 rounded-lg p-4">
                            <RatingStars
                                rating={profileSummaryRating}
                                setRating={setProfileSummaryRating}
                                label="Profile Summary (1-5)"
                            />

                            {profileSummaryRating > 0 && profileSummaryRating <= 3 && (
                                <TipSelector
                                    selectedTips={profileSummaryTips}
                                    onTipToggle={handleProfileSummaryTips}
                                    options={profileSummaryTipOptions}
                                    label="What needs improvement with the profile?"
                                />
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            onClick={handleSubmitFeedback}
                            disabled={
                                !photos.every((_, index) => photoRatings[index]) ||
                                !overallPhotoRating ||
                                !profileSummaryRating ||
                                isSubmitting
                            }
                            className="w-full bg-[#fe3e00] text-white py-3 rounded-lg font-semibold hover:bg-[#ff5722] disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    <Send size={16} />
                                    Submit Feedback
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProfileFeedbackCard