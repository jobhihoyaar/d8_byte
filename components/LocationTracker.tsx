"use client";

import { useEffect } from 'react';
import { getCurrentLocation, saveUserLocation } from '@/utils/locationUtils';
import { auth } from '@/lib/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

export default function LocationTracker() {
  useEffect(() => {
    const handleLocationTracking = async () => {
      try {
        // Get current location
        const location = await getCurrentLocation();
        
        if (!location) {
          console.log("Could not determine location");
          return;
        }
        
        // Set up auth state listener to save location when user is logged in
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
          if (user) {
            console.log("Saving user location...");
            await saveUserLocation(user.uid, location);
            console.log("Location saved successfully");
          }
        });
        
        // Clean up auth listener on unmount
        return () => unsubscribe();
      } catch (error) {
        console.error("Error in location tracking:", error);
      }
    };

    handleLocationTracking();
  }, []);

  // This component doesn't render anything
  return null;
}
