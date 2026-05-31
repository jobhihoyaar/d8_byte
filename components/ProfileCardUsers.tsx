"use client";

import Image from "next/image";
import {Check, Heart, MessageCircle, MoreVertical} from "lucide-react";
import {useRouter} from "next/navigation";
import {useState, useEffect} from "react";
import {doc, getDoc, increment, serverTimestamp, setDoc, updateDoc} from "firebase/firestore";
import {auth, db} from "@/lib/firebaseConfig";
import {onAuthStateChanged} from "firebase/auth";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {CheckBadgeIcon, ShieldCheckIcon} from "@heroicons/react/24/solid";

interface Profile {
    id: string;
    name: string;
    avatar: string;
    photos: string[];
    gender: string;
    isHuman: boolean;
}

const ProfileCardUsers: React.FC<{ profile: any }> = ({profile}) => {
    const router = useRouter();
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [hasLiked, setHasLiked] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                setCurrentUserId(user.uid);
            } else {
                setCurrentUserId(null);
            }
        });

        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (!currentUserId) return;

        const checkLikeStatus = async () => {
            const chatId = createChatId();
            if (!chatId) return;

            const likeDocRef = doc(db, "likes", chatId);
            const likeDoc = await getDoc(likeDocRef);

            if (likeDoc.exists()) {
                const likeData = likeDoc.data();
                setHasLiked(likeData[currentUserId] || false);
            }
        };

        checkLikeStatus();
    }, [currentUserId]);

    const createChatId = () => {
        if (!currentUserId) return null;

        const user1 = currentUserId < profile.id ? currentUserId : profile.id;
        const user2 = currentUserId < profile.id ? profile.id : currentUserId;

        return `${user1}_${user2}`;
    };

    const createNotification = async (recipientId: string, isMatch: boolean) => {
        if (!currentUserId) return;

        try {
            // Get current user's data
            const currentUserDoc = await getDoc(doc(db, "users", currentUserId));
            const currentUserName = currentUserDoc.exists() ? currentUserDoc.data().name || "Someone" : "Someone";
            const currentUserPhoto = currentUserDoc.exists() ? currentUserDoc.data().photos?.[0] || null : null;

            // Create notification document inside notifications/{recipientId}/items
            const notificationDocRef = doc(db, `notifications/${recipientId}/items`, `${Date.now()}`);

            await setDoc(notificationDocRef, {
                text: isMatch ? `You matched with ${currentUserName}!` : `${currentUserName} liked your profile!`,
                timestamp: serverTimestamp(),
                type: isMatch ? "match" : "like",
                senderId: currentUserId,
                senderPhotoUrl: currentUserPhoto,
                senderName: currentUserName,
                read: false
            });

            const historyDocRef = doc(db, `history/${recipientId}/items`, `${Date.now()}`);

            await setDoc(historyDocRef, {
                text: isMatch ? `You matched with ${currentUserName}!` : `${currentUserName} liked your profile!`,
                timestamp: serverTimestamp(),
                type: isMatch ? "match" : "like",
                senderId: currentUserId,
                senderPhotoUrl: currentUserPhoto,
                senderName: currentUserName,
                read: false
            });

            // Update total unread count inside notifications/{recipientId}
            const countDocRef = doc(db, "notifications", recipientId);
            const countDoc = await getDoc(countDocRef);

            if (countDoc.exists()) {
                await updateDoc(countDocRef, {totalCount: increment(1)});
            } else {
                await setDoc(countDocRef, {totalCount: 1});
            }

            // Update user's notificationCount in users/{recipientId}
            const userDocRef = doc(db, "users", recipientId);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists()) {
                await updateDoc(userDocRef, {notificationCount: increment(1)});
            } else {
                await setDoc(userDocRef, {notificationCount: 1}, {merge: true});
            }

        } catch (error) {
            console.error("Error creating notification:", error);
        }
    };

    const handleLike = async () => {
        if (!currentUserId) {
            alert("Please log in to like profiles");
            return;
        }

        const chatId = createChatId();
        if (!chatId) return;

        try {
            const likeDocRef = doc(db, "likes", chatId);
            const likeDoc = await getDoc(likeDocRef);

            if (likeDoc.exists()) {
                const oldData = likeDoc.data();
                const currentUserLikeStatus = oldData[currentUserId] || false;

                const updatedLikeStatus = !currentUserLikeStatus;

                await updateDoc(likeDocRef, {
                    [currentUserId]: updatedLikeStatus,
                    timestamp: serverTimestamp()
                });
                await createNotification(profile.id, false);

                setHasLiked(updatedLikeStatus);
            } else {
                const likeData: any = {
                    [currentUserId]: true,
                    [profile.id]: false,
                    timestamp: serverTimestamp()
                };

                await setDoc(likeDocRef, likeData);
                await createNotification(profile.id, false);

                setHasLiked(true);
            }
        } catch (error) {
            console.error("Error liking/unliking profile:", error);
        }
    };

    return (
        <div
            className="relative block w-[350px] text-white rounded-2xl p-4 h-[400px] shadow-lg cursor-pointer"
            onClick={() => router.push(`/users/${profile.id}`)}
        >
            {/* Profile Image */}
            <div className="relative h-full">
                <Image
                    src={profile?.photos?.[0] ?? "/placeholders/default-photo.png"}
                    alt={profile.name}
                    width={320}
                    height={400}
                    className="rounded-xl h-full w-full object-cover"
                />

                {/* Name and Avatar */}
                <div className="absolute top-4 left-4 flex items-center gap-2">
                    <Image
                        src={profile.avatar ?? "/placeholders/avatar.png"}
                        alt={profile.name}
                        width={40}
                        height={40}
                        className="rounded-full border-2 w-12 h-12 object-cover border-white"
                    />
                    <div className="flex items-center bg-black/80 px-3 py-1 rounded-full">
                        <span className="font-bold text-sm">
                            {profile.name?.toUpperCase()}
                        </span>
                        {profile.isHuman && (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <span className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#FE3E00] cursor-help">
                                            <Check className="w-3 h-3 text-white"/>
                                        </span>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Human Verified</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        )}
                    </div>
                </div>

                {/* Verification Badges - Placed at bottom left */}
                <div className="absolute bottom-4 left-4 flex flex-col gap-2 w-full max-w-[calc(100%-32px)]">
                    {profile.backgroundCheckVerified && new Date(profile.backgroundCheckVerified) >= new Date() && (
                        <div className="flex items-center gap-1 bg-green-600/90 text-white px-3 py-1 rounded-full text-xs font-semibold w-fit">
                            <CheckBadgeIcon className="w-4 h-4"/>
                            <span>Background Verified</span>
                        </div>
                    )}
                    {profile.stiTestShared && new Date(profile.stiTestShared) >= new Date() && (
                        <div className="flex items-center gap-1 bg-blue-600/90 text-white px-3 py-1 rounded-full text-xs font-semibold w-fit">
                            <ShieldCheckIcon className="w-4 h-4"/>
                            <span>STI/Drug Test Shared</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Action Buttons */}
            <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
                <button
                    className={`relative p-2 rounded-full font-medium text-white transition-all duration-500 ease-in-out overflow-hidden group ${
                        hasLiked ? "bg-red-600" : "bg-[#fe3e00]"
                    }`}
                    onClick={(e) => {
                        e.stopPropagation();
                        handleLike();
                    }}
                >
                    <div className={`relative z-10 transition-colors duration-500 ease-in-out ${hasLiked ? "text-white" : "group-hover:text-[#fe3e00]"}`}>
                        <Heart size={20} fill={hasLiked ? "white" : "none"}/>
                    </div>
                </button>

                <button
                    className="relative p-2 rounded-full font-medium text-white bg-[#fe3e00] transition-all duration-500 ease-in-out overflow-hidden group"
                    onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/chats/${profile.id}`);
                    }}
                >
                    <div className="relative z-10 transition-colors duration-500 ease-in-out group-hover:text-[#fe3e00]">
                        <MessageCircle size={20}/>
                    </div>
                </button>

                <button
                    className="relative p-2 rounded-full font-medium text-white bg-[#fe3e00] transition-all duration-500 ease-in-out overflow-hidden group"
                    onClick={(e) => {
                        e.stopPropagation();
                        router.push("/login");
                    }}
                >
                    <div className="relative z-10 transition-colors duration-500 ease-in-out group-hover:text-[#fe3e00]">
                        <MoreVertical size={20}/>
                    </div>
                </button>
            </div>
        </div>
    );
};

export default ProfileCardUsers;
