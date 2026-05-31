"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { auth } from "@/lib/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebaseConfig";
import { trackUserPresence } from "@/utils/userPresence";
import {onAuthStateChanged} from "firebase/auth";

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [isProfileComplete, setIsProfileComplete] = useState<boolean | null>(null);
    const [loading, setLoading] = useState(true);

    const excludedPaths = ["/login", "/signup", "/profile", "/", "/admin", "/forgot-password", "/terms", "/privacy", "/safety", "/community"];
    // useEffect(() => {
    //     const unsubscribe = onAuthStateChanged(auth, async (user) => {
    //         console.log("user", user);
    //         if (!user) {
    //             router.push("/login"); // Redirect if not logged in
    //             return;
    //         }
    //
    //         // @ts-ignore
    //         setUserId(user.uid);
    //         await fetchProfile(user.uid);
    //     });
    //
    //     return () => unsubscribe();
    // }, [router]);
    useEffect(() => {
        // Skip checks for admin routes
        if (pathname.startsWith("/admin")) {
            setLoading(false);
            return;
        }

        trackUserPresence();
        console.log("Checking profile completion...");

        const checkProfileCompletion = async () => {
            try {
                // Wait for auth state change to ensure we get the current user
                const unsubscribe = onAuthStateChanged(auth, async (user) => {
                    console.log("Auth state changed:", user);

                    if (!user) {
                        console.log("No user logged in. Skipping profile check.");
                        setIsProfileComplete(null);
                        setLoading(false);
                        unsubscribe(); // Cleanup listener
                        return;
                    }

                    try {
                        const userDocRef = doc(db, "users", user.uid);
                        const userDoc = await getDoc(userDocRef);
                        console.log("Fetched user document:", userDoc.exists() ? userDoc.data() : "No document found");

                        const profileComplete = userDoc.exists() ? userDoc.data().isProfileComplete : false;
                        console.log("Profile Complete Status:", profileComplete);
                        sessionStorage.setItem("userData", JSON.stringify(userDoc.data(), null, 2));

                        sessionStorage.setItem("userUid", user.uid);
                        setIsProfileComplete(profileComplete);
                    } catch (error) {
                        console.error("Error checking profile status:", error);
                        setIsProfileComplete(false);
                    }

                    setLoading(false);
                    unsubscribe(); // Cleanup listener after fetching data
                });
            } catch (error) {
                console.error("Error in checkProfileCompletion:", error);
                setLoading(false);
            }
        };

        checkProfileCompletion();
    }, [pathname]);


    if (loading) {
        return <div className="flex justify-center items-center h-screen text-white">Loading...</div>;
    }

    // Skip wrapper for excluded paths and admin routes
    if (excludedPaths.includes(pathname) || pathname.startsWith("/admin")) {
        return <>{children}</>;
    }

    return (
        <div className="relative min-h-screen">
            {/* Block the app if the profile is incomplete */}
            {!isProfileComplete && (
                <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-90 text-white z-50 p-6">
                    <div className="bg-gray-900 p-6 rounded-lg shadow-lg text-center max-w-sm w-full">
                        <h2 className="text-xl font-bold">Complete Your Profile</h2>
                        <p className="mt-2 text-sm">You must complete your profile before using the app.</p>
                        <button
                            onClick={() => router.push("/profile")}
                            className="mt-4 bg-[#fe3e00] text-white px-6 py-2 rounded-lg"
                        >
                            Go to Profile
                        </button>
                    </div>
                </div>
            )}

            {/* Completely disable the app if the profile is incomplete */}
            <div className={!isProfileComplete ? "hidden" : "block"}>
                {children}
            </div>
        </div>
    );
}
