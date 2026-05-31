// utils/geoUtils.ts
import { doc, setDoc, serverTimestamp, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebaseConfig";
import * as geofire from "geofire-common";

export interface GeoPoint {
    latitude: number;
    longitude: number;
    geohash: string;
}

export const getCurrentLocation = async (): Promise<GeoPoint | null> => {
    try {
        // Try browser geolocation first (more accurate)
        if (navigator.geolocation) {
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject);
            });

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            const geohash = geofire.geohashForLocation([latitude, longitude]);

            return { latitude, longitude, geohash };
        }

        // Fallback to IP-based location
        const ipResponse = await fetch('https://ipapi.co/json/');
        const locationData = await ipResponse.json();

        if (locationData.latitude && locationData.longitude) {
            const latitude = parseFloat(locationData.latitude);
            const longitude = parseFloat(locationData.longitude);
            const geohash = geofire.geohashForLocation([latitude, longitude]);

            return { latitude, longitude, geohash };
        }

        return null;
    } catch (error) {
        console.error("Error getting location:", error);
        return null;
    }
};

export const saveUserLocation = async (userId: string, location: GeoPoint) => {
    try {
        const locationDocRef = doc(db, "userLocations", userId);
        await setDoc(locationDocRef, {
            latitude: location.latitude,
            longitude: location.longitude,
            geohash: location.geohash,
            updatedAt: serverTimestamp(), // Use Firestore server timestamp
            userId: userId,
        });
    } catch (error) {
        console.error("Error saving location:", error);
    }
};

export const findUsersWithinRadius = async (
    center: [number, number],
    radiusInMeters: number
): Promise<string[]> => {
    // Calculate the bounding box coordinates
    const bounds = geofire.geohashQueryBounds(center, radiusInMeters);
    const promises = bounds.map((b) => {
        const q = query(
            collection(db, "userLocations"),
            where("geohash", ">=", b[0]),
            where("geohash", "<=", b[1])
        );
        return getDocs(q);
    });

    // Collect all query results
    const snapshots = await Promise.all(promises);
    const matchingUserIds: string[] = [];

    snapshots.forEach((snapshot) => {
        snapshot.forEach((doc) => {
            const location = doc.data();
            // Ensure the document has the expected fields
            if (location.latitude === undefined || location.longitude === undefined) {
                return;
            }

            const distanceInKm = geofire.distanceBetween(
                [location.latitude, location.longitude],
                center
            );
            const distanceInMeters = distanceInKm * 1000;

            if (distanceInMeters <= radiusInMeters) {
                matchingUserIds.push(doc.id);
            }
        });
    });

    return matchingUserIds;
};
