"use client"
import React from "react"
import { useEffect, useState } from "react"
import {collection, getDocs, doc, getDoc, setDoc, updateDoc, serverTimestamp, query, where, Timestamp} from "firebase/firestore"
import { db, auth } from "@/lib/firebaseConfig"
import { onAuthStateChanged } from "firebase/auth"
import { useRouter } from "next/navigation"
import NavbarPage from "@/components/NavbarPage"
import Image from "next/image"
import ProfileSkeleton, { ProfileGridSkeleton } from "@/components/ProfileSkeleton"
import {
    Heart, X, MessageCircle, Filter, Sliders, Search, MapPin,
    Star, Coffee, Wine, Music, Book, ChevronDown, User, ArrowLeft,
    ArrowRight, Info, Zap, Compass, Film, Palette, Camera, Utensils, Gamepad, Cpu, Shirt, Leaf, PenTool, Check
} from "lucide-react"
import { motion, type PanInfo, useAnimation } from "framer-motion"
import * as geofire from "geofire-common";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";


// Import geolocation utilities
import {
    findUsersWithinRadius,
    getCurrentLocation,
    saveUserLocation
} from "@/utils/locationUtils"
import { GeoPoint } from "firebase/firestore";
import {CheckBadgeIcon, ShieldCheckIcon} from "@heroicons/react/24/solid";

interface Profile {
    address: any;
    dob: string;
    stiTestShared: any;
    backgroundCheckVerified: any;
    gender: string
    id: string
    name: string
    photos: string[]
    avatar: string
    bio: string
    age?: number
    location?: string
    interests?: string[]
    lastActive?: Date
    occupation?: string
    // Add geolocation properties
    latitude?: number
    longitude?: number
    geohash?: string
    distance: number
    isHuman?: boolean
    relationshipStatus: string
}

const ProfilesPage: React.FC = () => {
    const router = useRouter()
    const [users, setUsers] = useState<Profile[]>([])
    const [filteredUsers, setFilteredUsers] = useState<Profile[]>([])
    const [currentIndex, setCurrentIndex] = useState(0)
    const [viewMode, setViewMode] = useState<"swipe" | "grid">("swipe")
    const [showSearch, setShowSearch] = useState(false)
    const [searchTerm, setSearchTerm] = useState("")
    const [showFilters, setShowFilters] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [showSwipeHelp, setShowSwipeHelp] = useState(false)
    const [removedUserIds, setRemovedUserIds] = useState<string[]>([])
    const cardControls = useAnimation()
    const [ageRange, setAgeRange] = useState<[number, number]>([21, 45])
    const [distance, setDistance] = useState<number>(10000)
    const [selectedInterests, setSelectedInterests] = useState<string[]>([])
    const [selectedLocation, setSelectedLocation] = useState<string>("")
    const [sortBy, setSortBy] = useState<string>("newest")
    const [currentUserLocation, setCurrentUserLocation] = useState<any | null>(null)
    const [relationshipStatus, setRelationshipStatus] = useState<string>("");

    // Available locations and interests
    const [availableLocations, setAvailableLocations] = useState<string[]>([])

    const interests = [
        "Coffee",
        "Drinks",
        "Music",
        "Reading",
        "Adventure",
        "Dating"
    ];
    const getInterestIcon = (interest: string) => {
        const iconMap: Record<string, any> = {
            "Music": Music,
            "Sports": Zap,
            "Traveling": Compass,
            "Coffee": Coffee,
            "Reading": Book,
            "Movies": Film,
            "Art": Palette,
            "Photography": Camera,
            "Cooking": Utensils,
            "Gaming": Gamepad,
            "Technology": Cpu,
            "Fashion": Shirt,
            "Nature": Leaf,
            "Painting": Palette,
            "Dancing": Music,
            "Writing": PenTool,
            "Volunteering": Heart,
        };
        return iconMap[interest] || Heart;
    };
    const interestOptions = interests.map((interest) => ({
        icon: React.createElement(getInterestIcon(interest), { size: 16 }),
        label: interest
    }));

    const [userLocation, setUserLocation] = useState<{
        latitude: number,
        longitude: number,
        geohash: string;
    } | null>(null);
    const [nearbyUsers, setNearbyUsers] = useState<{
        accepted: Profile[];
        rejected: Profile[];
    }>({ accepted: [], rejected: [] });
    const [locationLoading, setLocationLoading] = useState(false);

// Update the location tracking useEffect
    useEffect(() => {
        if (!currentUserId) return;

        const trackLocation = async () => {
            setLocationLoading(true);
            try {
                // Get current position
                const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject, {
                        enableHighAccuracy: true,
                        timeout: 10000,
                        maximumAge: 0
                    });
                });

                const newLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    geohash: geofire.geohashForLocation([
                        position.coords.latitude,
                        position.coords.longitude
                    ]),
                    timestamp: new Date()
                };

                // Save to Firestore with standardized structure
                await setDoc(doc(db, "userLocations", currentUserId), {
                    // latitude: newLocation.latitude,
                    // longitude: newLocation.longitude,
                    latitude: newLocation.latitude,
                    longitude: newLocation.longitude,
                    geohash: newLocation.geohash,
                    updatedAt: serverTimestamp(),
                    userId: currentUserId
                });

                setUserLocation(newLocation);
            } catch (error) {
                console.error("Error updating location:", error);
            } finally {
                setLocationLoading(false);
            }
        };

        // Initial call
        trackLocation();

        // Set up periodic updates (every 5 minutes)
        const intervalId = setInterval(trackLocation, 5 * 60 * 1000);
        return () => clearInterval(intervalId);
    }, [currentUserId]);


// Update your distance filtering useEffect
    useEffect(() => {
        if (!userLocation || !users.length) return;

        const filterByDistance = async () => {
            setLocationLoading(true);
            try {
                // Convert slider miles to meters for geofire
                const radiusInMeters = distance * 1609.34;

                // Get geohash bounds for efficient querying
                const bounds = geofire.geohashQueryBounds(
                    [userLocation.latitude, userLocation.longitude],
                    radiusInMeters
                );

                // Query users within these geohash bounds
                const queries = bounds.map((b) =>
                    query(
                        collection(db, "users"),
                        where("geohash", ">=", b[0]),
                        where("geohash", "<=", b[1])
                    )
                );

                const snapshots = await Promise.all(queries.map(q => getDocs(q)));
                const nearbyUserIds = new Set(
                    snapshots.flatMap(snapshot =>
                        snapshot.docs.map(doc => doc.id)
                    )
                );

                // Categorize users based on actual distance
                const accepted: Profile[] = [];
                const rejected: Profile[] = [];
                let distanceInKm: number;
                users.forEach(user => {
                    if (user.latitude && user.longitude) {
                        console.log(user.latitude, user.latitude, " He kay ahe bagh")
                        distanceInKm = geofire.distanceBetween(
                            [userLocation.latitude, userLocation.longitude],
                            [user.latitude, user.longitude]
                        );
                        const distanceInMiles = distanceInKm * 0.621371;
                        console.log(`${user.name} is ${distanceInMiles} km away right now and the limit is ${distance} is liye ${Number(distanceInMiles) <= Number(distance)}`);

                        if (Number(distanceInMiles) <= Number(distance)) {
                            // @ts-ignore
                            accepted.push({
                                ...user,
                                // Add distance to user object for display
                                distance: distanceInMiles
                            });
                            console.log(accepted);
                        } else {
                            rejected.push(user);
                            console.log(distanceInKm, " ithna km door tha kya karta mai?")
                        }
                    } else {
                        rejected.push(user);
                        console.log(distanceInKm, " ithna km door tha kya karta mai?")
                    }
                });

                setNearbyUsers({
                    accepted: accepted.sort((a, b) => (a.distance || 0) - (b.distance || 0)),
                    rejected
                });

            } catch (error) {
                console.error("Error filtering by distance:", error);
            } finally {
                setLocationLoading(false);
            }
        };

        // Debounce to prevent rapid recalculations
        const debounceTimer = setTimeout(filterByDistance, 300);
        return () => clearTimeout(debounceTimer);
    }, [distance, users, userLocation]);
    // working but removed for further testing
    // useEffect(() => {
    //     if (!userLocation || !users.length) return;
    //
    //     const filterByDistance = async () => {
    //         setLocationLoading(true);
    //         try {
    //             const bounds = geofire.geohashQueryBounds(
    //                 [userLocation.latitude, userLocation.longitude],
    //                 distance * 1609.34 // Convert miles to meters
    //             );
    //
    //             const queries = bounds.map((b) =>
    //                 query(
    //                     collection(db, "users"),
    //                     where("geohash", ">=", b[0]),
    //                     where("geohash", "<=", b[1])
    //                 )
    //             );
    //
    //             const snapshots = await Promise.all(queries.map(q => getDocs(q)));
    //             const nearbyUserIds = new Set(
    //                 snapshots.flatMap(snapshot =>
    //                     snapshot.docs.map(doc => doc.id)
    //                 )
    //             );
    //
    //             // Categorize users
    //             const accepted: Profile[] = [];
    //             const rejected: Profile[] = [];
    //
    //             users.forEach(user => {
    //                 if (nearbyUserIds.has(user.id)) {
    //                     accepted.push(user);
    //                 } else {
    //                     rejected.push(user);
    //                 }
    //             });
    //
    //             setNearbyUsers({ accepted, rejected });
    //
    //             // Debug output
    //             console.log("--- Distance Filter Debug ---");
    //             console.log(`Filtering for ${distance} miles radius`);
    //             console.log("Accepted users (within radius):", accepted.map(u => u.name));
    //             console.log("Rejected users (outside radius):", rejected.map(u => u.name));
    //             console.log("-----------------------------");
    //
    //         } catch (error) {
    //             console.error("Error filtering by distance:", error);
    //         } finally {
    //             setLocationLoading(false);
    //         }
    //     };
    //
    //     const debounceTimer = setTimeout(filterByDistance, 500);
    //     return () => clearTimeout(debounceTimer);
    // }, [distance, users, userLocation]);


    // Get current user ID
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
            if (authUser) {
                try {
                    const userDocRef = doc(db, "users", authUser.uid)
                    const userDoc = await getDoc(userDocRef)

                    if (userDoc.exists()) {
                        const userData = userDoc.data()
                        setCurrentUserId(userData.uid || authUser.uid)
                    } else {
                        setCurrentUserId(authUser.uid)
                    }
                } catch (error) {
                    console.error("Error fetching user data:", error)
                    setCurrentUserId(authUser.uid)
                }
            } else {
                setCurrentUserId(null)
            }
        })

        return () => unsubscribe()
    }, [])

    useEffect(() => {
        fetchUsers()
    }, [])

    useEffect(() => {
        filterProfiles()
    }, [searchTerm, ageRange, distance, selectedInterests, selectedLocation, sortBy, users, removedUserIds, nearbyUsers, relationshipStatus])

    // Auto-switch to grid view when filtering
    useEffect(() => {
        if (searchTerm || selectedInterests.length > 0 || selectedLocation) {
            setViewMode("grid")
        }
    }, [searchTerm, selectedInterests, selectedLocation])

    useEffect(() => {
        const fetchUserLocation = async () => {
            const location = await getCurrentLocation()
            if (location) {
                setCurrentUserLocation(location)
                // Save location if user is logged in
                if (currentUserId) {
                    await saveUserLocation(currentUserId, location)
                }
            }
        }

        fetchUserLocation()
    }, [currentUserId])


    // Determine which user ID is lower to create consistent chatId
    const createChatId = (userId: string) => {
        if (!currentUserId) return null

        const user1 = currentUserId < userId ? currentUserId : userId
        const user2 = currentUserId < userId ? userId : currentUserId

        return `${user1}_${user2}`
    }

    const fetchUsers1 = async () => {
        setIsLoading(true)
        try {
            const querySnapshot = await getDocs(collection(db, "users"))
            const usersData = querySnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
                lastActive: doc.data().lastActive?.toDate() || new Date(),
            })) as Profile[]

            // Add geolocation to mock data if not present
            const enhancedData = await Promise.all(usersData.map(async (user) => {
                // Sample coordinates for demonstration
                const sampleLocations = [
                    { latitude: 40.7128, longitude: -74.0060 },  // New York
                    { latitude: 34.0522, longitude: -118.2437 }, // Los Angeles
                    { latitude: 25.7617, longitude: -80.1918 },  // Miami
                    { latitude: 41.8781, longitude: -87.6298 },  // Chicago
                    { latitude: 30.2672, longitude: -97.7431 }   // Austin
                ]

                const randomLocation = sampleLocations[Math.floor(Math.random() * sampleLocations.length)]

                return {
                    ...user,
                    latitude: randomLocation.latitude,
                    longitude: randomLocation.longitude,
                    geohash: geofire.geohashForLocation([randomLocation.latitude, randomLocation.longitude]),
                    age: user.age || Math.floor(Math.random() * 15) + 25,
                    location: user.location || ["New York", "Los Angeles", "Miami", "Chicago", "Austin"][Math.floor(Math.random() * 5)],
                }
            }))

            setUsers(enhancedData)
            setFilteredUsers(enhancedData)
        } catch (error) {
            console.error("Error fetching users:", error)
        } finally {
            setIsLoading(false)
        }
    }

    // Modify filtering to include distance-based filtering
    const filterProfiles1 = async () => {
        let result = [...users]

        // Distance-based filtering if user location is available
        if (currentUserLocation) {
            try {
                const nearbyUserIds = await findUsersWithinRadius(
                    [currentUserLocation.latitude, currentUserLocation.longitude],
                    distance
                )

                // Filter users within the specified radius
                result = result.filter(user =>
                    nearbyUserIds.includes(user.id)
                )
            } catch (error) {
                console.error("Error filtering by distance:", error)
            }
        }

        // Rest of your existing filtering logic remains the same
        // ... (search term, age range, interests, etc.)

        setFilteredUsers(result)
        setCurrentIndex(0)
    }

    const getBlockedUserIds = async (): Promise<string[]> => {
        const currentUser = auth.currentUser;

        if (!currentUser) {
            console.log("No user signed in.");
            return [];
        }

        try {
            const userDocRef = doc(db, "users", currentUser.uid);
            const userDoc = await getDoc(userDocRef);

            if (!userDoc.exists()) {
                console.log("Current user document not found.");
                return [];
            }

            const userData = userDoc.data();
            const blocked = userData?.blocked || {};
            const blockedBy = userData?.blockedBy || {};

            // Combine both keys (UIDs), make sure there are no duplicates
            const blockedIds = Array.from(
                new Set([
                    ...Object.keys(blocked).filter((id) => blocked[id]),
                    ...Object.keys(blockedBy).filter((id) => blockedBy[id]),
                ])
            );

            console.log("Blocked user IDs:", blockedIds);
            return blockedIds;
        } catch (error) {
            console.error("Error fetching blocked user IDs:", error);
            return [];
        }
    };

    function calculateAge(dob: string) {
        const birthDate = new Date(dob);
        const today = new Date();

        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        const dayDiff = today.getDate() - birthDate.getDate();

        // Adjust if birthday hasn't occurred yet this year
        if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
            age--;
        }

        return age;
    }


    const fetchUsers = async () => {
        setIsLoading(true);

        const blockedIDs = await getBlockedUserIds();
        console.log(blockedIDs);
        try {
            // 1. First fetch all users
            const usersSnapshot = await getDocs(collection(db, "users"));
            const usersData = usersSnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
                lastActive: doc.data().lastActive?.toDate() || new Date(),
            })) as Profile[];

            const filteredUsersData = usersData.filter(user => !blockedIDs.includes(user.id));


            // 2. Fetch all user locations in a single query
            const locationsSnapshot = await getDocs(collection(db, "userLocations"));
            const locationsData = locationsSnapshot.docs.reduce((acc, doc) => {
                acc[doc.id] = doc.data();
                return acc;
            }, {} as Record<string, any>);
            // Sample data for demo purposes
            const sampleInterests = [
                ["coffee", "music", "travel"],
                ["fitness", "cooking", "hiking"],
                ["art", "movies", "reading"],
                ["adventure", "photography", "drinks"],
                ["gaming", "technology", "dating"],
            ];

            // 3. Enhance user data with location info
            const enhancedData = await Promise.all(filteredUsersData.map(async (user) => {
                // Get location data from userLocations collection
                const userLocation = locationsData[user.id] || {};

                // Fallback to random location if no location data exists
                const fallbackLocations = [
                    { city: "New York", lat: 40.7128, lng: -74.0060 },
                    { city: "Los Angeles", lat: 34.0522, lng: -118.2437 },
                    { city: "Miami", lat: 25.7617, lng: -80.1918 },
                    { city: "Chicago", lat: 41.8781, lng: -87.6298 },
                    { city: "Austin", lat: 30.2672, lng: -97.7431 }
                ];
                const randomLocation = fallbackLocations[Math.floor(Math.random() * fallbackLocations.length)];
                console.log(userLocation);
                return {
                    ...user,
                    age: calculateAge(user.dob),
                    location: user?.address?.city + " " + user?.address?.country,
                    interests: user.interests || null,
                    occupation: user.occupation || null,
                    // Add location data
                    latitude: userLocation.latitude,
                    longitude: userLocation.longitude,
                    // geohash: userLocation.geohash ||
                    //     geofire.geohashForLocation([
                    //         userLocation.latitude,
                    //         userLocation.longitude
                    //     ])
                };
            }));

            // Extract unique locations
            // @ts-ignore
            const locations = [...new Set(enhancedData.map((user) => user.location))];
            setAvailableLocations(locations as string[]);

            // @ts-ignore
            setUsers(enhancedData);
            // @ts-ignore
            setFilteredUsers(enhancedData);
            // Add a small delay before setting isLoading to false to ensure state updates have propagated
            setTimeout(() => {
                setIsLoading(false);
            }, 100);
        } catch (error) {
            console.error("Error fetching users:", error);
            setIsLoading(false);
        }
    };
    const filterProfiles = () => {
        let result = [...nearbyUsers.accepted]
        console.log(nearbyUsers.accepted);
        // Filter out removed users
        if (removedUserIds.length > 0) {
            result = result.filter((user) => !removedUserIds.includes(user.id))
        }

        // Apply search term
        if (searchTerm) {
            result = result.filter(
                (user) =>
                    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    user.bio?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    user.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    user.occupation?.toLowerCase().includes(searchTerm.toLowerCase()),
            )
        }

        // Apply age filter
        result = result.filter((user) => user.age && user.age >= ageRange[0] && user.age <= ageRange[1])

        // Apply location filter
        if (selectedLocation) {
            result = result.filter((user) => user.location === selectedLocation)
        }

        // Apply interests filter
        if (selectedInterests.length > 0) {
            result = result.filter((user) =>
                user.interests?.some((interest) => selectedInterests.includes(interest.toLowerCase())),
            )
        }

        if(relationshipStatus){
            result = result.filter((user)=>
                user.relationshipStatus === relationshipStatus
            )
        }

        // Apply sorting
        switch (sortBy) {
            case "newest":
                result.sort((a, b) => (b.lastActive?.getTime() || 0) - (a.lastActive?.getTime() || 0))
                break
            case "nameAsc":
                result.sort((a, b) => a.name.localeCompare(b.name))
                break
            case "nameDesc":
                result.sort((a, b) => b.name.localeCompare(a.name))
                break
            case "ageAsc":
                result.sort((a, b) => (a.age || 0) - (b.age || 0))
                break
            case "ageDesc":
                result.sort((a, b) => (b.age || 0) - (a.age || 0))
                break
        }

        setFilteredUsers(result);
        setCurrentIndex(0);
    }

    const handleSwipe = async (info: PanInfo) => {
        const threshold = 100

        if (info.offset.x > threshold) {
            // Swipe right (like)
            await cardControls.start({
                x: 500,
                opacity: 0,
                rotate: 30,
                transition: { duration: 0.3 },
            })
            handleLike()
        } else if (info.offset.x < -threshold) {
            // Swipe left (dislike)
            await cardControls.start({
                x: -500,
                opacity: 0,
                rotate: -30,
                transition: { duration: 0.3 },
            })
            handlePass()
        } else {
            // Return to center if not swiped enough
            cardControls.start({
                x: 0,
                opacity: 1,
                rotate: 0,
                transition: { duration: 0.3 },
            })
        }
    }

    const handleLike = async () => {
        if (!currentUserId) {
            alert("Please log in to like profiles")
            return
        }

        const currentProfile = filteredUsers[currentIndex]
        if (!currentProfile) return

        const chatId = createChatId(currentProfile.id)
        if (!chatId) return

        try {
            // Reference to like document
            const likeDocRef = doc(db, "likes", chatId)
            const likeDoc = await getDoc(likeDocRef)

            if (likeDoc.exists()) {
                const oldData = likeDoc.data()
                const currentUserLikeStatus = oldData[currentUserId] || false

                // Set like status to true
                await updateDoc(likeDocRef, {
                    [currentUserId]: true,
                    timestamp: serverTimestamp(),
                })

                // Check if this creates a match
                const isMatch = oldData[currentProfile.id] === true

                // Create notification
                await createNotification(currentProfile.id, isMatch)
            } else {
                // Create new like document
                const likeData: any = {
                    [currentUserId]: true,
                    [currentProfile.id]: false,
                    timestamp: serverTimestamp(),
                }

                await setDoc(likeDocRef, likeData)

                // Create notification
                await createNotification(currentProfile.id, false)
            }
        } catch (error) {
            console.error("Error liking profile:", error)
        }

        moveToNextProfile()
    }

    const handlePass = () => {
        console.log(`Passed profile: ${filteredUsers[currentIndex]?.id}`)
        moveToNextProfile()
    }

    const handleMessage = () => {
        const currentProfile = filteredUsers[currentIndex]
        if (currentProfile) {
            router.push(`/chats/${currentProfile.id}`)
        }
    }

    const handleRemoveUser = (userId: string) => {
        setRemovedUserIds((prev) => [...prev, userId])
    }

    const moveToNextProfile = () => {
        setTimeout(() => {
            if (currentIndex < filteredUsers.length - 1) {
                setCurrentIndex(currentIndex + 1)
            } else {
                // End of profiles
                setCurrentIndex(0)
            }
            cardControls.set({ x: 0, opacity: 1, rotate: 0 })
        }, 300)
    }

    const createNotification = async (recipientId: string, isMatch: boolean) => {
        if (!currentUserId) return

        try {
            // Get current user's data
            const currentUserDoc = await getDoc(doc(db, "users", currentUserId))
            const currentUserName = currentUserDoc.exists() ? currentUserDoc.data().name || "Someone" : "Someone"
            const currentUserPhoto = currentUserDoc.exists() ? currentUserDoc.data().photos?.[0] || null : null

            // Create notification document inside notifications/{recipientId}/items
            const notificationDocRef = doc(db, `notifications/${recipientId}/items`, `${Date.now()}`)

            await setDoc(notificationDocRef, {
                text: isMatch ? `You matched with ${currentUserName}!` : `${currentUserName} liked your profile!`,
                timestamp: serverTimestamp(),
                type: isMatch ? "match" : "like",
                senderId: currentUserId,
                senderPhotoUrl: currentUserPhoto,
                senderName: currentUserName,
                read: false,
            })

            const historyDocRef = doc(db, `history/${recipientId}/items`, `${Date.now()}`)

            await setDoc(historyDocRef, {
                text: isMatch ? `You matched with ${currentUserName}!` : `${currentUserName} liked your profile!`,
                timestamp: serverTimestamp(),
                type: isMatch ? "match" : "like",
                senderId: currentUserId,
                senderPhotoUrl: currentUserPhoto,
                senderName: currentUserName,
                read: false,
            })
        } catch (error) {
            console.error("Error creating notification:", error)
        }
    }

    const toggleInterest = (interest: string) => {
        const lowercaseInterest = interest.toLowerCase()
        if (selectedInterests.includes(lowercaseInterest)) {
            setSelectedInterests(selectedInterests.filter((i) => i !== lowercaseInterest))
        } else {
            setSelectedInterests([...selectedInterests, lowercaseInterest])
        }
    }

    const resetFilters = () => {
        setSearchTerm("")
        setAgeRange([21, 45])
        setDistance(25)
        setSelectedInterests([])
        setSelectedLocation("")
        setSortBy("newest")
        setViewMode("swipe")
        setRemovedUserIds([])
        setRelationshipStatus("")
    }

    const currentProfile = filteredUsers[currentIndex]
    const formatDistance = (km: number) => {
        const miles = km * 0.621371;
        if (miles < 0.1) return 'Less than 0.1 miles';
        if (miles < 1) return `${miles.toFixed(1)} miles`;
        return `${Math.round(miles)} miles`;
    };
    // @ts-ignore
    return (
        <div className="bg-gradient-to-b from-black to-gray-900 font-body min-h-screen">
            <NavbarPage />

            <div className="max-w-6xl mx-auto pt-4 pb-16 px-4">
                {/* Search Bar - Always at the top */}
                <div className="mb-6">
                    <div className="flex gap-3 items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search by name, bio, location..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fe3e00]"
                            />
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="p-2 rounded-lg bg-gray-800 text-white hover:bg-gray-700 flex items-center gap-1"
                        >
                            <Sliders size={18} />
                            <span className="hidden sm:inline">Filters</span>
                            <ChevronDown size={16} className={`transition-transform ${showFilters ? "rotate-180" : ""}`} />
                        </button>
                        <button
                            onClick={() => setViewMode(viewMode === "swipe" ? "grid" : "swipe")}
                            className={`p-2 rounded-lg flex items-center gap-1 ${
                                viewMode === "grid" ? "bg-[#fe3e00] text-white" : "bg-gray-800 text-white hover:bg-gray-700"
                            }`}
                        >
                            <Filter size={18} />
                            <span className="hidden sm:inline">{viewMode === "swipe" ? "Grid" : "Swipe"}</span>
                        </button>
                    </div>
                </div>

                {/* Filters Panel (Expandable) */}
                {showFilters && (
                    <div className="mb-6 bg-gray-800 rounded-xl p-4 animate-slideDown shadow-lg">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* Age Range */}
                            <div>
                                <div className="flex justify-between mb-1">
                                    <label className="text-white text-sm">Age Range</label>
                                    <span className="text-gray-300 text-sm">
                    {ageRange[0]} - {ageRange[1]}
                  </span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <input
                                        type="range"
                                        min="18"
                                        max="60"
                                        value={ageRange[0]}
                                        onChange={(e) => setAgeRange([Number.parseInt(e.target.value), ageRange[1]])}
                                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#fe3e00]"
                                    />
                                    <input
                                        type="range"
                                        min={ageRange[0]}
                                        max="60"
                                        value={ageRange[1]}
                                        onChange={(e) => setAgeRange([ageRange[0], Number.parseInt(e.target.value)])}
                                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#fe3e00]"
                                    />
                                </div>
                            </div>

                            {/* Distance */}
    {/*                        <div>*/}
    {/*                            <div className="flex justify-between mb-1">*/}
    {/*                                <label className="text-white text-sm">Distance</label>*/}
    {/*                                <span className="text-gray-300 text-sm">*/}
    {/*  {distance} miles {locationLoading && "(Calculating...)"}*/}
    {/*</span>*/}
    {/*                            </div>*/}
    {/*                            <input*/}
    {/*                                type="range"*/}
    {/*                                min="1"*/}
    {/*                                max="100"*/}
    {/*                                step="1"*/}
    {/*                                value={distance}*/}
    {/*                                onChange={(e) => setDistance(Number(e.target.value))}*/}
    {/*                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#fe3e00]"*/}
    {/*                            />*/}
    {/*                        </div>*/}

                            {/* In your filters section */}
                            <div className="mb-4">
                                <div className="flex justify-between items-center mb-1">
                                    <label className="text-white text-sm">
                                        Distance: {distance} mile{distance !== 1 ? 's' : ''}
                                    </label>
                                    {locationLoading && (
                                        <span className="text-xs text-gray-400">Filtering...</span>
                                    )}
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="10000"
                                    step="1"
                                    value={distance}
                                    onChange={(e) => setDistance(Number(e.target.value))}
                                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#fe3e00]"
                                />
                                <div className="flex justify-between text-xs text-gray-400 mt-1">
                                    <span>1 mi</span>
                                    <span>10000 mi</span>
                                </div>
                            </div>

                            {/* Location */}
                            <div>
                                <label className="text-white text-sm block mb-2">Location</label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 text-gray-400" size={16}/>
                                    <select
                                        value={selectedLocation}
                                        onChange={(e) => setSelectedLocation(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 bg-gray-700 text-white rounded-lg appearance-none cursor-pointer"
                                    >
                                        <option value="">Any location</option>
                                        {availableLocations.map((location, idx) => (
                                            <option key={idx} value={location}>
                                                {location}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Relationship Status */}
                            <div>
                                <label className="text-white text-sm block mb-2">Relationship Type</label>
                                <select
                                    value={relationshipStatus}
                                    onChange={(e) => {
                                        console.log("This is the new selection", e.target.value)
                                        setRelationshipStatus(e.target.value)
                                    }}
                                    className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg appearance-none cursor-pointer"
                                >
                                    <option value="">Any type</option>
                                    <option value="exclusive">Exclusive</option>
                                    <option value="non-exclusive">Non-exclusive</option>
                                </select>
                            </div>

                            {/* Sort By */}
                            <div>
                                <label className="text-white text-sm block mb-2">Sort By</label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg appearance-none cursor-pointer"
                                >
                                    <option value="newest">Recently Active</option>
                                    <option value="nameAsc">Name (A-Z)</option>
                                    <option value="nameDesc">Name (Z-A)</option>
                                    <option value="ageAsc">Age (Youngest First)</option>
                                    <option value="ageDesc">Age (Oldest First)</option>
                                </select>
                            </div>

                            {/* Reset Button */}
                            <div className="flex items-end">
                                <button
                                    onClick={resetFilters}
                                    className="px-4 py-2 bg-transparent border border-[#fe3e00] text-[#fe3e00] rounded-lg hover:bg-[#fe3e00] hover:text-white transition-colors text-sm w-full"
                                >
                                    Reset Filters
                                </button>
                            </div>

                            {/* Interests */}
                            <div className="md:col-span-2 lg:col-span-3">
                                <label className="text-white text-sm block mb-2">Interests</label>
                                <div className="flex flex-wrap gap-2">
                                    {interestOptions.map((interest, index) => (
                                        <button
                                            key={index}
                                            onClick={() => toggleInterest(interest.label)}
                                            className={`px-3 py-1.5 rounded-full text-sm flex items-center gap-1.5 ${
                                                selectedInterests.includes(interest.label.toLowerCase())
                                                    ? "bg-[#fe3e00] text-white"
                                                    : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                                            }`}
                                        >
                                            {interest.icon}
                                            {interest.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* No Results Message */}
                {filteredUsers.length === 0 && !isLoading && (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="text-gray-400 text-xl mb-4">No matches found</div>
                        <p className="text-gray-500 mb-6">Try adjusting your filters or search criteria</p>
                        <button
                            onClick={resetFilters}
                            className="px-6 py-2 bg-[#fe3e00] text-white rounded-full hover:bg-[#ff5722] transition-colors"
                        >
                            Reset Filters
                        </button>
                    </div>
                )}

                {isLoading ? (
                    <>
                        {/* Swipe View Loading State */}
                        {viewMode === "swipe" && (
                            <div className="mb-12">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-white text-2xl font-bold">
                                        Discover <span className="text-[#fe3e00]">Matches</span>
                                    </h2>
                                </div>
                                <div className="relative max-w-md mx-auto">
                                    <ProfileSkeleton />
                                </div>
                            </div>
                        )}

                        {/* Grid View Loading State */}
                        {viewMode === "grid" && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[...Array(6)].map((_, index) => (
                                    <ProfileGridSkeleton key={index} />
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        {/* Swipe Mode - Only shown when not loading and when there are filtered users available */}
                        {viewMode === "swipe" && filteredUsers.length > 0 && !isLoading && (
                            <div className="mb-12">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-white text-2xl font-bold">
                                        Discover <span className="text-[#fe3e00]">Matches</span>
                                    </h2>

                                    {/* Swipe Help Button */}
                                    <button
                                        onClick={() => setShowSwipeHelp(!showSwipeHelp)}
                                        className="flex items-center gap-1 text-gray-400 hover:text-white text-sm"
                                    >
                                        <Info size={16} />
                                        <span>How to swipe</span>
                                    </button>
                                </div>

                                {/* Swipe Instructions */}
                                {showSwipeHelp && (
                                    <div className="bg-gray-800/80 rounded-xl p-4 mb-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <ArrowRight className="text-[#fe3e00]" />
                                            <span className="text-white">
                        Swipe right to <span className="text-[#fe3e00] font-bold">LIKE</span>
                      </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <ArrowLeft className="text-gray-400" />
                                            <span className="text-white">
                        Swipe left to <span className="text-gray-400 font-bold">PASS</span>
                      </span>
                                        </div>
                                        <button
                                            onClick={() => setShowSwipeHelp(false)}
                                            className="text-gray-400 hover:text-white text-xs underline"
                                        >
                                            Got it
                                        </button>
                                    </div>
                                )}

                                <div className="relative h-[600px] max-w-md mx-auto">
                                    <motion.div
                                        className="absolute w-full"
                                        drag="x"
                                        dragConstraints={{ left: 0, right: 0 }}
                                        onDragEnd={(_, info) => handleSwipe(info)}
                                        animate={cardControls}
                                        whileDrag={{ scale: 1.02 }}
                                    >
                                        <div className="bg-gray-800 rounded-2xl overflow-hidden shadow-xl">
                                            {/* Profile Image */}
                                            <div className="relative h-96 w-full">
                                                <Image
                                                    src={
                                                        currentProfile?.photos?.[0] ||
                                                        currentProfile?.avatar ||
                                                        (currentProfile?.gender === "male"
                                                            ? "/placeholders/default-photo.png"
                                                            : currentProfile?.gender === "female"
                                                                ? "/placeholders/default-photo-female.png"
                                                                : "/placeholders/default-photo-shemale.png")
                                                    }
                                                    alt={`${currentProfile?.name}'s profile`}
                                                    className="object-cover"
                                                    fill
                                                    sizes="(max-width: 768px) 100vw, 500px"
                                                />

                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>

                                                {/* User Info Overlay */}
                                                <div className="absolute bottom-0 left-0 p-4 w-full">
                                                    <div className="flex items-end justify-between">
                                                        <div>
                                                            <h2 className="text-white text-2xl font-bold">
                                                                {currentProfile?.name}, {currentProfile?.age} {currentProfile.isHuman && (
                                                                <TooltipProvider>
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                <span className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#FE3E00] cursor-help">
                    <Check className="w-3 h-3 text-white" />
                </span>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>
                                                                            <p>Human Verified</p>
                                                                        </TooltipContent>
                                                                    </Tooltip>
                                                                </TooltipProvider>
                                                            )}
                                                            </h2>
                                                            <div className="flex items-center text-gray-300 text-sm mt-1">
                                                                <MapPin size={14} className="mr-1" />
                                                                {currentProfile?.location}
                                                            </div>
                                                            {(currentProfile.backgroundCheckVerified && new Date(currentProfile.backgroundCheckVerified.seconds * 1000) >= new Date()) && (
                                                                <div className="flex items-center gap-1 bg-green-600/90 text-white px-3 py-1 rounded-full text-xs font-semibold w-fit">
                                                                    <CheckBadgeIcon className="w-4 h-4"/>
                                                                    <span>Background Verified</span>
                                                                </div>
                                                            )}
                                                            {(currentProfile.stiTestShared && new Date(currentProfile.stiTestShared.seconds * 1000) >= new Date()) && (
                                                                <div className="flex items-center gap-1 bg-blue-600/90 text-white px-3 py-1 rounded-full text-xs font-semibold w-fit">
                                                                    <ShieldCheckIcon className="w-4 h-4"/>
                                                                    <span>STI/Drug Test Shared</span>
                                                                </div>
                                                            )}
                                                            <div className="text-gray-300 text-sm mt-1">{currentProfile?.occupation}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Bio and Interests */}
                                            <div className="p-4">
                                                <p className="text-gray-300 text-sm mb-4">{currentProfile?.bio}</p>

                                                {currentProfile?.interests && (
                                                    <div>
                                                        <div className="text-white text-sm font-medium mb-2">Interests</div>
                                                        <div className="flex flex-wrap gap-2">
                                                            {currentProfile.interests.map((interest, idx) => (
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
                                    </motion.div>

                                    {/* Action Buttons */}
                                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-6 px-4">
                                        <button
                                            onClick={() => {
                                                cardControls.start({
                                                    x: -500,
                                                    opacity: 0,
                                                    rotate: -30,
                                                    transition: { duration: 0.3 },
                                                })
                                                handlePass()
                                                if (currentProfile) {
                                                    handleRemoveUser(currentProfile.id)
                                                    // toast.info(`Passed on ${currentProfile.name}`)
                                                }
                                            }}
                                            className="w-14 h-14 flex items-center justify-center bg-white rounded-full shadow-lg hover:bg-gray-200 transition-colors"
                                            aria-label="Pass"
                                        >
                                            <X size={24} className="text-red-500" />
                                        </button>

                                        <button
                                            onClick={() => {
                                                if (currentProfile) {
                                                    router.push(`/chats/${currentProfile.id}`)
                                                }
                                            }}
                                            className="w-12 h-12 flex items-center justify-center bg-blue-500 rounded-full shadow-lg hover:bg-blue-600 transition-colors"
                                            aria-label="Message"
                                        >
                                            <MessageCircle size={20} className="text-white" />
                                        </button>

                                        <button
                                            onClick={() => {
                                                cardControls.start({
                                                    x: 500,
                                                    opacity: 0,
                                                    rotate: 30,
                                                    transition: { duration: 0.3 },
                                                })
                                                handleLike()
                                                if (currentProfile) {
                                                    // toast.success(`You liked ${currentProfile.name}!`)
                                                }
                                            }}
                                            className="w-14 h-14 flex items-center justify-center bg-white rounded-full shadow-lg hover:bg-gray-200 transition-colors"
                                            aria-label="Like"
                                        >
                                            <Heart size={24} className="text-[#fe3e00]" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Grid Mode - Always shown at the bottom or when search/filters applied */}
                        <div>
                            <h2 className="text-white text-2xl font-bold mb-6">
                                All <span className="text-[#fe3e00]">Profiles</span>
                            </h2>

                            {/* Results Count */}
                            <div className="mb-4 text-gray-400 text-sm">
                                Showing {filteredUsers.length} {filteredUsers.length === 1 ? "profile" : "profiles"}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredUsers.map((profile) => (
                                    <div
                                        key={profile.id}
                                        className="bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-[0_0_15px_rgba(254,62,0,0.3)] transition-all duration-300"
                                        onClick={() => router.push(`/users/${profile.id}`)}
                                    >
                                        <div className="relative h-64 w-full">
                                            <Image
                                                src={
                                                    profile?.photos?.[0] ||
                                                    profile.avatar ||
                                                    (profile.gender === "male"
                                                        ? "/placeholders/default-photo.png"
                                                        : profile.gender === "female"
                                                            ? "/placeholders/default-photo-female.png"
                                                            : "/placeholders/default-photo-shemale.png")
                                                }
                                                alt={`${profile.name}'s profile`}
                                                className="object-cover"
                                                fill
                                                sizes="(max-width: 768px) 100vw, 300px"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                                            <div className="absolute bottom-0 left-0 p-4 w-full">
                                                <h3 className="text-white text-xl font-bold mb-1">
                                                    {profile.name}, {profile.age} {profile.isHuman && (
                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                <span className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#FE3E00] cursor-help">
                    <Check className="w-3 h-3 text-white" />
                </span>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>Human Verified</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>
                                                )}

                                                </h3>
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

                                                <div className="flex items-center text-gray-300 text-sm mb-1">
                                                    <MapPin size={14} className="mr-1" />
                                                    {profile.location}
                                                </div>
                                                {(profile.backgroundCheckVerified && new Date(profile.backgroundCheckVerified.seconds * 1000) >= new Date()) && (
                                                    <div className="flex items-center gap-1 bg-green-600/90 text-white px-3 py-1 rounded-full text-xs font-semibold w-fit">
                                                        <CheckBadgeIcon className="w-4 h-4"/>
                                                        <span>Background Verified</span>
                                                    </div>
                                                )}
                                                {(profile.stiTestShared && new Date(profile.stiTestShared.seconds * 1000) >= new Date()) && (
                                                    <div className="flex items-center gap-1 bg-blue-600/90 text-white px-3 py-1 rounded-full text-xs font-semibold w-fit">
                                                        <ShieldCheckIcon className="w-4 h-4"/>
                                                        <span>STI/Drug Test Shared</span>
                                                    </div>
                                                )}
                                                <div className="text-gray-300 text-sm">{profile.occupation}</div>
                                            </div>
                                        </div>

                                        {profile.relationshipStatus === "exclusive" ? (
                                            <div className="flex items-center gap-1 bg-purple-600/90 text-white px-3 py-1 rounded-full text-xs font-semibold w-fit">
                                                <Check className="w-3 h-3" />
                                                <span>Exclusive</span>
                                            </div>
                                        ) : profile.relationshipStatus === "non-exclusive" ? (
                                            <div className="flex items-center gap-1 bg-yellow-600/90 text-white px-3 py-1 rounded-full text-xs font-semibold w-fit">
                                                <User className="w-3 h-3" />
                                                <span>Non-exclusive</span>
                                            </div>
                                        ) : profile.relationshipStatus ? (
                                            <div className="flex items-center gap-1 bg-gray-600/80 text-white px-3 py-1 rounded-full text-xs font-semibold w-fit">
                                                <User className="w-3 h-3" />
                                                <span>{profile.relationshipStatus}</span>
                                            </div>
                                        ) : null}


                                        <div className="p-4">
                                            <p className="text-gray-300 text-sm line-clamp-2 mb-3">{profile.bio}</p>


                                            {profile.interests && (
                                                <div className="flex flex-wrap gap-1.5 mb-4">
                                                    {profile.interests.slice(0, 3).map((interest, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full text-xs capitalize"
                                                        >
                              {interest}
                            </span>
                                                    ))}
                                                    {profile.interests.length > 3 && (
                                                        <span className="text-gray-400 text-xs">+{profile.interests.length - 3} more</span>
                                                    )}
                                                </div>
                                            )}

                                            <div className="flex justify-between">
                                                <button
                                                    className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center hover:bg-gray-600"
                                                    onClick={() => handleRemoveUser(profile.id)}
                                                >
                                                    <X size={16} className="text-red-500" />
                                                </button>

                                                <button
                                                    onClick={() => router.push(`/chats/${profile.id}`)}
                                                    className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center hover:bg-gray-600"
                                                >
                                                    <MessageCircle size={16} className="text-blue-500" />
                                                </button>

                                                <button
                                                    className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center hover:bg-gray-600"
                                                    onClick={() => {
                                                        if (currentUserId) {
                                                            const chatId = createChatId(profile.id)
                                                            if (chatId) {
                                                                const likeData: any = {
                                                                    [currentUserId]: true,
                                                                    [profile.id]: false,
                                                                    timestamp: serverTimestamp(),
                                                                }
                                                                setDoc(doc(db, "likes", chatId), likeData)
                                                                createNotification(profile.id, false)
                                                                // toast.success(`You liked ${profile.name}!`)
                                                            }
                                                        } else {
                                                            // toast.error("Please log in to like profiles")
                                                        }
                                                    }}
                                                >
                                                    <Heart size={16} className="text-[#fe3e00]" />
                                                </button>
                                            </div>

                                        </div>

                                        <div className="absolute bottom-4 left-4 flex flex-col gap-2 w-full max-w-[calc(100%-32px)]">


                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* CSS animations */}
            <style jsx global>{`
                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-slideDown {
                    animation: slideDown 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    )
}

export default ProfilesPage
