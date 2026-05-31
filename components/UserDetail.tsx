//@ts-nocheck
"use client";
import { CheckBadgeIcon, ShieldCheckIcon } from '@heroicons/react/24/solid';
import {useRouter} from "next/navigation";
import {useState, useEffect} from "react";
import {
    MapPin,
    Cake,
    GraduationCap,
    Briefcase,
    Heart,
    MessageCircle,
    X,
    ChevronLeft,
    ChevronRight,
    ArrowLeft,
    AlertCircle,
    EyeOff,
    Pen,
    Ban
} from "lucide-react";
import NavbarPage from "@/components/NavbarPage";
import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
    serverTimestamp,
    increment,
    onSnapshot,
    collection,
    getDocs,
    arrayUnion,
    FieldValue
} from "firebase/firestore";
import {onAuthStateChanged} from "firebase/auth";
import * as geofire from "geofire-common";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {Button} from "@/components/ui/button"
import {auth, db, firestore} from "@/lib/firebaseConfig"
import {BlockStatus} from "@/lib/users"


interface UserProfile {
    uid: string;
    name: string;
    photos: string[];
    // ... other fields
    createdAt?: string; // Now a string instead of Timestamp
    lastSeen?: string;
    // ... other fields
}

interface UserLocation {
    latitude: number;
    longitude: number;
    geohash: string;
    updatedAt: any; // Firestore Timestamp or string
    userId: string;
}

interface relationshipNetwork {
    [currUserId: string]: {
        relationshipName: string;
        name: string;
    }
}

const UserDetail = ({user}: { user: any }) => {
    const router = useRouter();
    const [currentImage, setCurrentImage] = useState(0);
    const [hasLiked, setHasLiked] = useState(false);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [returnPath, setReturnPath] = useState<string | null>(null);
    const [distance, setDistance] = useState<number | null>(null);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [unlikeReason, setUnlikeReason] = useState("");
    const [unlikeDialogOpen, setUnlikeDialogOpen] = useState<boolean>(false);
    const [isSubmittingUnlike, setIsSubmittingUnlike] = useState(false);
    const [relationshipNetworks, setRelationshipNetworks] = useState<boolean | relationshipNetwork[]>(false);
    const [reviewDialogOpen, setReviewDialogOpen] = useState<boolean>(false);
    const [optOutReason, setOptOutReason] = useState<string>("");
    const [isSubmittingOptOut, setIsSubmittingOptOut] = useState<boolean>(false);
    const [blockStatus, setBlockStatus] = useState<BlockStatus>({isBlocked: false, isBlockedBy: false});
    const [blockDialogOpen, setBlockDialogOpen] = useState(false);
    const [isBlocking, setIsBlocking] = useState(false);

    // Check for return path in sessionStorage
    useEffect(() => {
        const checkBlockStatus = async () => {
            if (!currentUserId || !user?.uid) return;

            try {
                // Check if current user has blocked this profile
                const currentUserDoc = await getDoc(doc(db, "users", currentUserId));
                const isBlocked = currentUserDoc.exists() &&
                    currentUserDoc.data()?.blocked?.[user.uid] === true;

                // Check if current user is blocked by this profile
                const viewedUserDoc = await getDoc(doc(db, "users", user.uid));
                const isBlockedBy = viewedUserDoc.exists() &&
                    viewedUserDoc.data()?.blocked?.[currentUserId] === true;

                setBlockStatus({isBlocked, isBlockedBy});
            } catch (error) {
                console.error("Error checking block status:", error);
            }
        };

        checkBlockStatus();
    }, [currentUserId, user?.uid]);


    async function incrementBlockCount(db: any, uid: string) {
        const userRef = doc(db, "users", uid);
        const userSnap = await getDoc(userRef);

        let name = null;
        let profilePic = null;

        if (userSnap.exists()) {
            const userData = userSnap.data();
            name = userData.name || null;
            profilePic = userData.photos[0] || null;
        }

        const blockRef = doc(db, "blockedPeopleData", uid);
        const blockSnap = await getDoc(blockRef);

        let count = 0;
        if (blockSnap.exists()) {
            count = blockSnap.data().count || 0;
        }

        await setDoc(
            blockRef,
            {
                count: count + 1,
                name,
                profilePic,
            },
            { merge: true }
        );
    }

    async function decrementBlockCount(db: any, uid: string) {
        const userRef = doc(db, "users", uid);
        const userSnap = await getDoc(userRef);

        let name = null;
        let profilePic = null;

        if (userSnap.exists()) {
            const userData = userSnap.data();
            name = userData.name || null;
            profilePic = userData.photos[0] || null;
        }

        const blockRef = doc(db, "blockedPeopleData", uid);
        const blockSnap = await getDoc(blockRef);

        let count = 0;
        if (blockSnap.exists()) {
            count = blockSnap.data().count || 0;
        }

        const newCount = Math.max(count - 1, 0);

        await setDoc(
            blockRef,
            {
                count: newCount,
                name,
                profilePic,
            },
            { merge: true }
        );
    }

    const handleBlockToggle = async () => {
        //user -> saamne wala
        //currentUserId -> current user jo block button daba raha
        if (!currentUserId || !user?.uid || isBlocking) return;
        setIsBlocking(true);
        console.log("this is the UI user:", user);
        try {
            const currentUserRef = doc(db, "users", currentUserId);
            const viewedUserRef = doc(db, "users", user.uid);

            if (blockStatus.isBlocked) {
                // Unblock the user
                await updateDoc(currentUserRef, {
                    [`blocked.${user.uid}`]: false,
                });
                decrementBlockCount(db, user.uid);
                await updateDoc(viewedUserRef, {
                    [`blockedBy.${currentUserId}`]: false,
                });

                setBlockStatus(prev => ({...prev, isBlocked: false}));
            } else {
                // Block the user
                await updateDoc(currentUserRef, {
                    [`blocked.${user.uid}`]: true,
                });

                incrementBlockCount(db, user.uid);
                await updateDoc(viewedUserRef, {
                    [`blockedBy.${currentUserId}`]: true,
                });

                setBlockStatus(prev => ({...prev, isBlocked: true}));
            }

            setBlockDialogOpen(false);
        } catch (error) {
            console.error("Error toggling block status:", error);
        } finally {
            setIsBlocking(false);
        }
    };
    useEffect(() => {

        const fetchRelationshipNetwork = async () => {
            console.log("ye mera user", user);
            console.log("currentUserId", currentUserId);
            if (!user) return;

            try {
                const userUid = sessionStorage.getItem("userUid");
                // @ts-ignore
                console.log("ye mera khudka userUid", userUid);
                // @ts-ignore
                const isProfileVisible = user?.profileVisible?.[userUid]?.checked;
                console.log(isProfileVisible);
                if (isProfileVisible) {
                    const chatsRef = collection(firestore, `users/${userUid}/chats`);
                    const querySnapshot = await getDocs(chatsRef);

                    const result: relationshipNetwork[] = [];

                    querySnapshot.forEach((docSnap) => {
                        const data = docSnap.data();
                        const chatUid = docSnap.id;

                        if (data.relationships != null && data.name != null) {
                            result.push({
                                [chatUid]: {
                                    relationshipName: data.relationships,
                                    name: data.name,
                                },
                            });
                        }
                    });
                    console.log("this is my relationshop network bro", result);
                    setRelationshipNetworks(result);

                }
            } catch (error) {
                console.error("Error fetching relationship network: ", error);
            }
        }

        fetchRelationshipNetwork();

    }, []);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const path = sessionStorage.getItem('returnPath');
            setReturnPath(path);
        }
    }, []);

    useEffect(() => {
        if (!currentUserId) return;

// Replace the calculateDistance function in your useEffect with this:
        const formatDistance = (km: number) => {
            const miles = km * 0.621371;
            return miles < 0.1 ? 'Less than 0.1 miles' : `${miles.toFixed(1)} miles`;
        };
        const calculateDistance = async () => {
            try {
                // Get current user's location
                const currentUserDoc = await getDoc(doc(db, "userLocations", currentUserId));
                if (!currentUserDoc.exists()) {
                    setLocationError("Your location is not available");
                    return;
                }

                const currentUserLocation = currentUserDoc.data();
                if (currentUserLocation?.latitude === undefined || currentUserLocation?.longitude === undefined) {
                    setLocationError("Your location coordinates are missing");
                    return;
                }

                // Get viewed user's location
                const viewedUserDoc = await getDoc(doc(db, "userLocations", user.uid));
                if (!viewedUserDoc.exists()) {
                    setLocationError(`${user.name}'s location is not available`);
                    return;
                }

                const viewedUserLocation = viewedUserDoc.data();
                if (viewedUserLocation?.latitude === undefined || viewedUserLocation?.longitude === undefined) {
                    setLocationError(`${user.name}'s location coordinates are missing`);
                    return;
                }

                const distanceInKm = geofire.distanceBetween(
                    [currentUserLocation.latitude, currentUserLocation.longitude],
                    [viewedUserLocation.latitude, viewedUserLocation.longitude]
                );

                // Convert to miles for display (but keep calculations in meters/km)
                setDistance(distanceInKm * 0.621371);
                setLocationError(null);
            } catch (error) {
                console.error("Error calculating distance:", error);
                setLocationError("Could not calculate distance");
            }
        };
        calculateDistance();
    }, [currentUserId, user.uid, user.name]);


    const handleNextImage = () => {
        setCurrentImage((prev: number) => (prev + 1) % user.photos.length);
    };

    const handlePrevImage = () => {
        setCurrentImage((prev: number) => (prev - 1 + user.photos.length) % user.photos.length);
    };

    const handleBack = () => {
        if (returnPath) {
            router.push(returnPath);
            // Clear the return path after using it
            sessionStorage.removeItem('returnPath');
        } else {
            router.push('/home');
        }
    };

    // Get current user ID
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
            if (authUser) {
                try {
                    const userDocRef = doc(db, "users", authUser.uid);
                    const userDoc = await getDoc(userDocRef);

                    if (userDoc.exists()) {
                        const userData = userDoc.data();
                        setCurrentUserId(userData.uid || authUser.uid);
                    } else {
                        setCurrentUserId(authUser.uid);
                    }
                } catch (error) {
                    console.error("Error fetching user data:", error);
                    setCurrentUserId(authUser.uid);
                } finally {
                    setLoading(false);
                }
            } else {
                setCurrentUserId(null);
                setLoading(false);
            }
        });

        return () => unsubscribe();
    }, []);

    // Determine which user ID is lower to create consistent chatId
    const createChatId = () => {
        if (!currentUserId) return null;

        const user1 = currentUserId < user.uid ? currentUserId : user.uid;
        const user2 = currentUserId < user.uid ? user.uid : currentUserId;

        return `${user1}_${user2}`;
    };

    // Check if current user has already liked this profile
    useEffect(() => {
        if (!currentUserId || loading) return;

        const chatId = createChatId();
        if (!chatId) return;

        const likeDocRef = doc(db, "likes", chatId);

        const unsubscribe = onSnapshot(likeDocRef, (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                // Check if the field with current user's ID exists and is true
                setHasLiked(data[currentUserId] === true);
            } else {
                setHasLiked(false);
            }
        }, (error) => {
            console.error("Error checking like status:", error);
        });

        return () => unsubscribe();
    }, [currentUserId, user.uid, loading]);

    const handleLikeOld = async () => {
        if (!currentUserId) {
            alert("Please log in to like profiles");
            return;
        }

        const chatId = createChatId();
        if (!chatId) return;

        try {
            // Reference to like document
            const likeDocRef = doc(db, "likes", chatId);
            // Check if like document exists
            const likeDoc = await getDoc(likeDocRef);
            console.log("likeDoc", likeDoc.data());
            if (likeDoc.exists()) {
                const oldData = likeDoc.data();
                console.log("oldData", oldData[currentUserId]);
                console.log("currentUserId", currentUserId);
                // Update existing document - set current user's like status
                const updateData: any = {
                    [currentUserId]: oldData[currentUserId] ? !oldData[currentUserId] : true,
                    timestamp: serverTimestamp()
                };
                console.log("upadted", updateData);
                await updateDoc(likeDocRef, updateData);

                // Check if this creates a match - check if other user liked current user
                const likeData = likeDoc.data();
                const isMatch = likeData[user.uid] === true;

                // Create notification for the other user
                await createNotification(user.uid, isMatch);
            } else {
                // Create new like document
                const likeData: any = {
                    [currentUserId]: true,
                    [user.uid]: false,
                    timestamp: serverTimestamp()
                };

                await setDoc(likeDocRef, likeData);

                // Create notification
                await createNotification(user.uid, false);
            }

            // Update local state
            setHasLiked(true);
        } catch (error) {
            console.error("Error liking profile:", error);
        }
    };

    const handleLike = async (unlikeReason: string | null) => {
        setIsSubmittingUnlike(true);
        if (!currentUserId) {
            alert("Please log in to like profiles");
            return;
        }

        const chatId = createChatId();
        if (!chatId) return;

        try {
            // Reference to like document
            const likeDocRef = doc(db, "likes", chatId);
            const likeDoc = await getDoc(likeDocRef);

            if (likeDoc.exists()) {
                const oldData = likeDoc.data();
                const currentUserLikeStatus = oldData[currentUserId] || false; // Default to false if undefined

                // Toggle like status
                const updatedLikeStatus = !currentUserLikeStatus;

                // Update Firestore
                await updateDoc(likeDocRef, {
                    [currentUserId]: updatedLikeStatus,
                    timestamp: serverTimestamp()
                });

                // Check if this creates a match
                const isMatch = updatedLikeStatus && oldData[user.uid] === true;

                // Create notification if it's a new match
                if (updatedLikeStatus) {
                    await createNotification(user.uid, isMatch);
                } else {
                    await createNotificationForUnlike(user.uid, unlikeReason);
                }

                // Update local state
                setHasLiked(updatedLikeStatus);
            } else {
                // Create new like document
                const likeData: any = {
                    [currentUserId]: true,
                    [user.uid]: false,
                    timestamp: serverTimestamp()
                };

                await setDoc(likeDocRef, likeData);

                // Create notification
                await createNotification(user.uid, false);

                // Update local state
                setHasLiked(true);
            }
        } catch (error) {
            console.error("Error liking/unliking profile:", error);
        }
        setUnlikeDialogOpen(false);
        setIsSubmittingUnlike(false);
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

            // 🔹 **NEW**: Update user's notificationCount in users/{recipientId}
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

    const createNotificationForUnlike = async (recipientId: string, unlikeReason: string | null) => {
        if (!currentUserId) return;

        try {
            // Get current user's data
            const currentUserDoc = await getDoc(doc(db, "users", currentUserId));
            const currentUserName = currentUserDoc.exists() ? currentUserDoc.data().name || "Someone" : "Someone";
            const currentUserPhoto = currentUserDoc.exists() ? currentUserDoc.data().photos?.[0] || null : null;

            // Create notification document inside notifications/{recipientId}/items
            const notificationDocRef = doc(db, `notifications/${recipientId}/items`, `${Date.now()}`);

            await setDoc(notificationDocRef, {
                text: unlikeReason,
                timestamp: serverTimestamp(),
                type: "unlike",
                senderId: "anonymous",
                senderPhotoUrl: "https://www.freepik.com/free-photos-vectors/anonymous-profile",
                senderName: "Anonymous",
                read: false
            });

            // Create notification document inside notifications/{recipientId}/items
            const historyDocRef = doc(db, `history/${recipientId}/items`, `${Date.now()}`);

            await setDoc(historyDocRef, {
                text: unlikeReason,
                timestamp: serverTimestamp(),
                type: "unlike",
                senderId: "anonymous",
                senderPhotoUrl: "https://www.freepik.com/free-photos-vectors/anonymous-profile",
                senderName: "Anonymous",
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

            // 🔹 **NEW**: Update user's notificationCount in users/{recipientId}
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

    const handleOptOut = async (optOutReason: string) => {
        console.log(optOutReason);
        if (!optOutReason) return;

        console.log("This is my ID: ", user.uid);

        const userRef = doc(firestore, "users", user.uid);
        try {
            await updateDoc(userRef, {
                anonymousReview: arrayUnion(optOutReason)
            })
        } catch (error) {
            console.error("Error creating anonymous reason :", error);
        }
        setReviewDialogOpen(false);
    }

    const formatDistance = (km: number) => {
        const miles = km * 0.621371;
        return miles < 0.1 ? 'Less than 0.1 miles' : `${miles.toFixed(1)} miles`;
    };

    return (
        <div className="bg-black p-4 md:p-6 md:pl-12 md:pr-12">
            <NavbarPage/>
            <Dialog open={unlikeDialogOpen} onOpenChange={setUnlikeDialogOpen} unlikeReason={unlikeReason}>
                <DialogContent className="bg-white rounded-lg max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-black">Why are you unliking?</DialogTitle>
                        <DialogDescription className="text-gray-600">
                            Your feedback helps us improve. This won&#39;t be shared with {user.name}.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="grid gap-2">
                            <label className="text-sm font-medium text-gray-700">Reason (optional)</label>
                            <textarea
                                value={unlikeReason}
                                onChange={(e) => setUnlikeReason(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md text-black"
                                placeholder="E.g. Not my type, too far away, etc."
                                rows={3}
                            />
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setUnlikeDialogOpen(false);
                                    setUnlikeReason("");
                                }}
                                disabled={isSubmittingUnlike}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={() => handleLike(unlikeReason)}
                                disabled={isSubmittingUnlike}
                                className="bg-[#f34529] hover:bg-[#e03b21]"
                            >
                                {isSubmittingUnlike ? "Processing..." : "Confirm Unlike"}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
                <DialogContent className="bg-white rounded-lg max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-black">Would you like to opt out of leaving a review?</DialogTitle>
                        <DialogDescription className="text-gray-600">
                            Your response will remain completely anonymous and private.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="grid gap-2">
                            <label className="text-sm font-medium text-gray-700">Your reason (optional)</label>
                            <textarea
                                value={optOutReason}
                                onChange={(e) => setOptOutReason(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md text-black"
                                placeholder="E.g. Prefer privacy, not interested in reviews, etc."
                                rows={3}
                            />
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setReviewDialogOpen(false);
                                    setOptOutReason("");
                                }}
                                disabled={isSubmittingOptOut}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={() => handleOptOut(optOutReason)}
                                disabled={isSubmittingOptOut}
                                className="bg-[#f34529] hover:bg-[#e03b21]"
                            >
                                {isSubmittingOptOut ? "Processing..." : "Submit Anonymously"}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen}>
                <DialogContent className="bg-white rounded-lg max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-black">
                            {blockStatus.isBlocked ? `Unblock ${user?.name}?` : `Block ${user?.name}?`}
                        </DialogTitle>
                        <DialogDescription className="text-gray-600">
                            {blockStatus.isBlocked
                                ? "This will allow you to see each other's profiles and message again."
                                : "This will prevent you from seeing each other's profiles and messaging."}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex justify-end gap-2 mt-4">
                        <Button
                            variant="outline"
                            onClick={() => setBlockDialogOpen(false)}
                            disabled={isBlocking}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleBlockToggle}
                            disabled={isBlocking}
                            className={blockStatus.isBlocked ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}
                        >
                            {isBlocking
                                ? "Processing..."
                                : blockStatus.isBlocked
                                    ? "Confirm Unblock"
                                    : "Confirm Block"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
            {/* Add this near the top of your component, perhaps after the NavbarPage */}
            {(blockStatus.isBlocked || blockStatus.isBlockedBy) && (
                <div className="w-full flex justify-center">
                    <div className="w-full max-w-3xl mb-4 p-4 bg-red-100 text-red-800 rounded-lg flex items-center">
                        <AlertCircle className="w-5 h-5 mr-2"/>
                        {blockStatus.isBlocked
                            ? "You have blocked this person."
                            : "You can't view their profile."}
                    </div>
                </div>
            )}


            {!blockStatus.isBlockedBy &&
                //Complete profile
                <div className="min-h-screen bg-black text-white flex flex-col items-center p-6">
                    <div
                        className="max-w-3xl w-full bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col md:flex-row">
                        {/* Image Carousel Section */}
                        <div className="md:w-1/2 relative">
                            <img src={user.photos[currentImage]} alt={user.name}
                                 className="w-full h-full object-cover"/>
                            {user.photos.length > 1 && (
                                <>
                                    <button onClick={handlePrevImage}
                                            className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black text-white p-2 rounded-full shadow-lg hover:bg-gray-800">
                                        <ChevronLeft className="w-6 h-6"/>
                                    </button>
                                    <button onClick={handleNextImage}
                                            className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-black text-white p-2 rounded-full shadow-lg hover:bg-gray-800">
                                        <ChevronRight className="w-6 h-6"/>
                                    </button>
                                </>
                            )}
                        </div>

                        {/* User Details Section */}
                        <div className="md:w-1/2 p-6 flex flex-col justify-between">
                            <div>
                                {/* Name and Age */}
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-3xl font-bold text-black">
                                            {user.name}, {user.age}
                                        </h1>
                                        {user.uniqueTrait && (
                                            <span className="px-3 py-1 bg-[#f34529] text-white rounded-full text-xs font-medium">
        {user.uniqueTrait}
      </span>
                                        )}
                                    </div>

                                    {/* Verification badges below name */}
                                    <div className="flex gap-3 mt-2">
                                        {user.backgroundCheckVerified && new Date(user.backgroundCheckVerified) >= new Date() && (
                                            <div className="flex items-center gap-1 bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-semibold">
                                                <CheckBadgeIcon className="w-5 h-5" />
                                                <span>Background Verified</span>
                                            </div>
                                        )}

                                        {user.stiTestShared && new Date(user.stiTestShared) >= new Date() && (
                                            <div className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold">
                                                <ShieldCheckIcon className="w-5 h-5" />
                                                <span>STI/Drug Test Shared</span>
                                            </div>
                                        )}
                                    </div>
                                </div>


                                {/* Location */}
                                {/*<div className="flex items-center text-gray-500 mt-2">*/}
                                {/*    <MapPin className="w-4 h-4 mr-2"/>*/}
                                {/*    <span>{user.location} • 2 miles away</span>*/}
                                {/*</div>*/}

                                <div className="flex items-center text-gray-500 mt-2">
                                    <MapPin className="w-4 h-4 mr-2"/>
                                    <span>
                                    {user.location} •
                                        {/*{locationError ? (*/}
                                        {/*    <span className="text-yellow-600 ml-1 flex items-center">*/}
                                        {/*        <AlertCircle className="w-4 h-4 mr-1"/>*/}
                                        {/*        {locationError}*/}
                                        {/*    </span>*/}
                                        {/*) : distance !== null ? (*/}
                                        {/*    ` ${distance.toFixed(1)} miles away`*/}
                                        {/*) : (*/}
                                        {/*    " Calculating distance..."*/}
                                        {/*)}*/}

                                        {locationError ? (
                                            <span className="text-yellow-600 ml-1 flex items-center">
        <AlertCircle className="w-4 h-4 mr-1"/>
        Location unavailable
    </span>
                                        ) : distance !== null ? (
                                            ` ${formatDistance(distance)} away`
                                        ) : (
                                            " Calculating distance..."
                                        )}
                                </span>
                                </div>


                                {/* Profile Tags */}
                                <div className="mt-4 flex flex-wrap gap-3">
                                    {user.education && (
                                        <div
                                            className="flex items-center px-4 py-2 bg-gray-300 text-black rounded-full">
                                            <GraduationCap className="w-4 h-4 mr-2 text-black"/>
                                            <span>{user.education}</span>
                                        </div>
                                    )}
                                    {user.job && (
                                        <div
                                            className="flex items-center px-4 py-2 bg-gray-300 text-black rounded-full">
                                            <Briefcase className="w-4 h-4 mr-2 text-black"/>
                                            <span>{user.job}</span>
                                        </div>
                                    )}
                                    {user.birthday && (
                                        <div
                                            className="flex items-center px-4 py-2 bg-gray-300 text-black rounded-full">
                                            <Cake className="w-4 h-4 mr-2 text-black"/>
                                            <span>{user.birthday}</span>
                                        </div>
                                    )}
                                </div>

                                {/* About Me */}
                                {user.about && (
                                    <div className="mt-4">
                                        <h3 className="text-lg font-semibold text-black">About Me</h3>
                                        <p className="text-gray-600 leading-relaxed">{user.about}</p>
                                    </div>
                                )}

                                {/* Interested In */}
                                {user.interest && user.interest.length > 0 && (
                                    <div className="mt-4">
                                        <h3 className="text-lg font-semibold mb-2 text-black">Interests</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {user.interest.map((interest: string, index: number) => (
                                                <div key={index}
                                                     className="flex items-center px-4 py-2 bg-[#f34529] text-white rounded-full">
                                                    <Heart className="w-4 h-4 mr-2"/>
                                                    <span>{interest}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Interests */}
                                {user.interests && user.interests.length > 0 && (
                                    <div className="mt-4">
                                        <h3 className="text-lg font-semibold mb-2 text-black">Interests</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {user.interests.map((interest: string, index: number) => (
                                                <div key={index}
                                                     className="flex items-center px-4 py-2 bg-[#f34529] text-white rounded-full">
                                                    <Heart className="w-4 h-4 mr-2"/>
                                                    <span>{interest}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Relationship Status */}
                            <div className="mt-4">
                                {relationshipNetworks &&
                                    <h3 className="text-lg font-semibold text-black">Relationship Network</h3>}
                                {relationshipNetworks && Array.isArray(relationshipNetworks) && relationshipNetworks.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-3">
                                        {relationshipNetworks.map((network, index) => {
                                            const userId = Object.keys(network)[0];
                                            const relationship = network[userId];
                                            return (
                                                <div
                                                    key={index}
                                                    className={`flex items-center px-4 py-2 rounded-full ${
                                                        relationship.relationshipName
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-gray-200 text-gray-700'
                                                    }`}
                                                >
                                                    <div className={`w-2 h-2 rounded-full mr-2 ${
                                                        relationship.relationshipName ? 'bg-green-500' : 'bg-gray-500'
                                                    }`}></div>
                                                    <span className="text-sm font-medium">
                            {relationship.name} • {relationship.relationshipName?.charAt(0).toUpperCase() + relationship.relationshipName?.slice(1) || 'Connected'}
                        </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex justify-around mt-6">
                                <button onClick={handleBack}
                                        className="p-4 bg-gray-300 text-gray-700 rounded-full shadow-lg hover:bg-gray-400 transition">
                                    <X className="w-6 h-6"/>
                                </button>
                                {
                                    user.isProfileReview &&
                                    <button
                                        onClick={() => {
                                            setReviewDialogOpen(true);
                                        }}
                                        className="p-4 bg-[#f34529] text-white rounded-full shadow-lg hover:bg-red-600 transition"
                                    >
                                        <Pen className="w-6 h-6"/>

                                    </button>
                                }
                                <button
                                    onClick={() => setBlockDialogOpen(true)}
                                    className={`p-4 rounded-full shadow-lg transition ${
                                        blockStatus.isBlocked
                                            ? "bg-green-500 text-white hover:bg-green-600"
                                            : "bg-gray-600 text-white hover:bg-gray-700"
                                    }`}
                                    disabled={blockStatus.isBlockedBy}
                                >
                                    {blockStatus.isBlocked ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
                                             viewBox="0 0 24 24"
                                             fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                                             strokeLinejoin="round">
                                            <path d="M18 6L6 18"></path>
                                            <path d="M6 6l12 12"></path>
                                        </svg>
                                    ) : (
                                        <Ban className="w-6 h-6"/>
                                    )}
                                </button>
                                <button onClick={() => router.push(`/chats/${user.uid}`)}
                                        className="p-4 bg-[#f34529] text-white rounded-full shadow-lg hover:bg-red-600 transition">
                                    <MessageCircle className="w-6 h-6"/>
                                </button>
                                <button
                                    onClick={hasLiked ? () => setUnlikeDialogOpen(true) : handleLike}
                                    className={`p-4 ${hasLiked ? 'bg-pink-500' : 'bg-red-500'} text-white rounded-full shadow-lg hover:bg-red-600 transition`}
                                    disabled={loading}
                                >
                                    <Heart className="w-6 h-6" fill={hasLiked ? "white" : "none"}/>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

            }


        </div>
    );
};

export default UserDetail;
