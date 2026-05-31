"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebaseConfig";

export default function ProfileGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [isProfileComplete, setIsProfileComplete] = useState<boolean | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkProfileCompletion = async () => {
            const user = auth.currentUser;
            if (!user) {
                router.push("/login");
                return;
            }

            try {
                const userDoc = await getDoc(doc(db, "users", user.uid));
                const profileComplete = userDoc.exists() ? userDoc.data().isProfileComplete : false;

                setIsProfileComplete(profileComplete);
                if (!profileComplete && pathname !== "/profile") {
                    router.push("/profile"); // Redirect to profile completion
                }
            } catch (error) {
                console.error("Error checking profile status:", error);
                setIsProfileComplete(false);
            }

            setLoading(false);
        };

        checkProfileCompletion();
    }, [router, pathname]);

    if (loading) {
        return <div className="flex justify-center items-center h-screen text-white">Loading...</div>;
    }

    return (
        <div className="relative min-h-screen">
            {/* Show overlay if profile is NOT complete and NOT on the profile page */}
            {!isProfileComplete && pathname !== "/profile" && (
                <div className="absolute inset-0 flex flex-col justify-center items-center bg-black bg-opacity-80 text-white text-center p-6 z-50">
                    <h2 className="text-2xl font-bold">Complete Your Profile</h2>
                    <p className="mt-2">You need to complete your profile to continue.</p>
                    <button
                        onClick={() => router.push("/profile")}
                        className="mt-4 bg-[#fe3e00] text-white px-6 py-2 rounded-lg"
                    >
                        Complete Now
                    </button>
                </div>
            )}

            {/* Show the page content */}
            <div className={isProfileComplete ? "opacity-100" : "opacity-50 pointer-events-none"}>
                {children}
            </div>
        </div>
    );
}
