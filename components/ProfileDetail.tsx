"use client";

import { useState, useEffect } from "react";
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
} from "firebase/firestore";
import { auth, db } from "@/lib/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";

import { useRouter } from "next/navigation";

interface ProfileDetailProps {
  user: any;
  nextProfile: () => void;
  prevProfile: () => void;
}

const ProfileDetail: React.FC<ProfileDetailProps> = ({
  user,
  nextProfile,
  prevProfile,
}) => {
  const router = useRouter();
  const [currentImage, setCurrentImage] = useState(0);

  const handleNextImage = () => {
    setCurrentImage((prev) => (prev + 1) % user.photos.length);
  };

  const handlePrevImage = () => {
    setCurrentImage(
      (prev) => (prev - 1 + user.photos.length) % user.photos.length
    );
  };

  const [hasLiked, setHasLiked] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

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

    const unsubscribe = onSnapshot(
      likeDocRef,
      (doc) => {
        if (doc.exists()) {
          const data = doc.data();
          // Check if the field with current user's ID exists and is true
          setHasLiked(data[currentUserId] === true);
        } else {
          setHasLiked(false);
        }
      },
      (error) => {
        console.error("Error checking like status:", error);
      }
    );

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
          [currentUserId]: oldData[currentUserId]
            ? !oldData[currentUserId]
            : true,
          timestamp: serverTimestamp(),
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
          timestamp: serverTimestamp(),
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

  const handleLike = async () => {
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
          timestamp: serverTimestamp(),
        });

        // Check if this creates a match
        const isMatch = updatedLikeStatus && oldData[user.uid] === true;

        // Create notification if it's a new match
        if (updatedLikeStatus) {
          await createNotification(user.uid, isMatch);
        }

        // Update local state
        setHasLiked(updatedLikeStatus);
      } else {
        // Create new like document
        const likeData: any = {
          [currentUserId]: true,
          [user.uid]: false,
          timestamp: serverTimestamp(),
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
  };

  const createNotification = async (recipientId: string, isMatch: boolean) => {
    if (!currentUserId) return;

    try {
      // Get current user's data
      const currentUserDoc = await getDoc(doc(db, "users", currentUserId));
      const currentUserName = currentUserDoc.exists()
        ? currentUserDoc.data().name || "Someone"
        : "Someone";
      const currentUserPhoto = currentUserDoc.exists()
        ? currentUserDoc.data().photos?.[0] || null
        : null;

      // Create notification document inside notifications/{recipientId}/items
      const notificationDocRef = doc(
        db,
        `notifications/${recipientId}/items`,
        `${Date.now()}`
      );

      await setDoc(notificationDocRef, {
        text: isMatch
          ? `You matched with ${currentUserName}!`
          : `${currentUserName} liked your profile!`,
        timestamp: serverTimestamp(),
        type: isMatch ? "match" : "like",
        senderId: currentUserId,
        senderPhotoUrl: currentUserPhoto,
        senderName: currentUserName,
        read: false,
      });

      // Update total unread count inside notifications/{recipientId}
      const countDocRef = doc(db, "notifications", recipientId);
      const countDoc = await getDoc(countDocRef);

      if (countDoc.exists()) {
        await updateDoc(countDocRef, { totalCount: increment(1) });
      } else {
        await setDoc(countDocRef, { totalCount: 1 });
      }

      // 🔹 **NEW**: Update user's notificationCount in users/{recipientId}
      const userDocRef = doc(db, "users", recipientId);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        await updateDoc(userDocRef, { notificationCount: increment(1) });
      } else {
        await setDoc(userDocRef, { notificationCount: 1 }, { merge: true });
      }
    } catch (error) {
      console.error("Error creating notification:", error);
    }
  };

  return (
    <div className="bg-black md:pl-12 md:pr-12">
      <NavbarPage />
      <div className="min-h-screen bg-black text-white flex flex-col items-center p-6">
        <div className="max-w-3xl w-full bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col md:flex-row">
          {/* Image Carousel Section */}
          <div className="md:w-1/2 relative">
            <img
              src={user.photos[currentImage]}
              alt={user.name}
              className="w-full h-full object-cover"
            />
            {user.photos.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black text-white p-2 rounded-full shadow-lg hover:bg-gray-800"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-black text-white p-2 rounded-full shadow-lg hover:bg-gray-800"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {/* User Details Section */}
          <div className="md:w-1/2 p-6 flex flex-col justify-between">
            <div>
              {/* Name and Age */}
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

              {/* Location */}
              <div className="flex items-center text-gray-500 mt-2">
                <MapPin className="w-4 h-4 mr-2" />
                <span>{user.location} • 2 miles away</span>
              </div>

              {/* Profile Tags */}
              <div className="mt-4 flex flex-wrap gap-3">
                {user.education && (
                  <div className="flex items-center px-4 py-2 bg-gray-300 text-black rounded-full">
                    <GraduationCap className="w-4 h-4 mr-2 text-black" />
                    <span>{user.education}</span>
                  </div>
                )}
                {user.job && (
                  <div className="flex items-center px-4 py-2 bg-gray-300 text-black rounded-full">
                    <Briefcase className="w-4 h-4 mr-2 text-black" />
                    <span>{user.job}</span>
                  </div>
                )}
                {user.birthday && (
                  <div className="flex items-center px-4 py-2 bg-gray-300 text-black rounded-full">
                    <Cake className="w-4 h-4 mr-2 text-black" />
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

              {/* Interests */}
              {user.interests && user.interests.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-lg font-semibold mb-2 text-black">
                    Interests
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {user.interests.map((interest: string, index: number) => (
                      <div
                        key={index}
                        className="flex items-center px-4 py-2 bg-[#f34529] text-white rounded-full"
                      >
                        <Heart className="w-4 h-4 mr-2" />
                        <span>{interest}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-around mt-6">
              <button
                onClick={prevProfile}
                className="p-4 bg-gray-300 text-gray-700 rounded-full shadow-lg hover:bg-gray-400 transition"
              >
                <X className="w-6 h-6" />
              </button>
              <button
                onClick={() => router.push(`/chats/${user.uid}`)}
                className="p-4 bg-[#f34529] text-white rounded-full shadow-lg hover:bg-red-600 transition"
              >
                <MessageCircle className="w-6 h-6" />
              </button>
              <button
                onClick={() => {
                  handleLike();
                  nextProfile();
                }}
                className={`p-4 ${
                  hasLiked ? "bg-pink-500" : "bg-red-500"
                } text-white rounded-full shadow-lg hover:bg-red-600 transition`}
                disabled={loading}
              >
                <Heart className="w-6 h-6" fill={hasLiked ? "white" : "none"} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileDetail;
