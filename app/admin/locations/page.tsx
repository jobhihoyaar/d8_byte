"use client"

import { useState, useEffect } from "react";
import { firestore } from "@/lib/firebaseConfig";
import { collection, onSnapshot, query, orderBy, limit, addDoc, serverTimestamp } from "firebase/firestore";
import { MapPin, Users, Clock, Plus } from "lucide-react";
import LocationManage from "@/components/admin/features/LocationManage";
import { toast } from "sonner";
import * as geofire from 'geofire-common';

interface LocationData {
  id: string;
  userId: string;
  latitude: number;
  longitude: number;
  updatedAt: any;
  geohash?: string;
}

export default function LocationInsights() {
  const [locations, setLocations] = useState<LocationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLocation, setNewLocation] = useState({
    userId: "",
    latitude: 0,
    longitude: 0
  });

  useEffect(() => {
    // Subscribe to userLocations collection
    const locationsRef = collection(firestore, "userLocations");
    const q = query(locationsRef, orderBy("updatedAt", "desc"), limit(100));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const locationData: LocationData[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        locationData.push({
          id: doc.id,
          userId: data.userId,
          latitude: data.latitude,
          longitude: data.longitude,
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
          geohash: data.geohash
        });
      });
      setLocations(locationData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddLocation = async () => {
    try {
      const geohash = geofire.geohashForLocation([newLocation.latitude, newLocation.longitude]);
      
      await addDoc(collection(firestore, "userLocations"), {
        ...newLocation,
        geohash,
        updatedAt: serverTimestamp()
      });

      setShowAddForm(false);
      setNewLocation({ userId: "", latitude: 0, longitude: 0 });
      toast.success("Location added successfully");
    } catch (error) {
      console.error("Error adding location:", error);
      toast.error("Failed to add location");
    }
  };

  // Calculate stats
  const uniqueUsers = new Set(locations.map(loc => loc.userId)).size;
  const activeToday = locations.filter(loc => 
    new Date(loc.updatedAt).toDateString() === new Date().toDateString()
  ).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#fe3e00]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-black min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Location Insights</h1>
        {/*<button*/}
        {/*  onClick={() => setShowAddForm(true)}*/}
        {/*  className="flex items-center gap-2 px-4 py-2 bg-[#fe3e00] text-white rounded-lg hover:bg-[#fe3e00]/90 transition-colors"*/}
        {/*>*/}
        {/*  <Plus className="w-4 h-4" />*/}
        {/*  Add Location*/}
        {/*</button>*/}
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-[#1a1a1a] p-6 rounded-lg border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-5 h-5 text-[#fe3e00]" />
            <h3 className="text-white/60 text-sm">Total Locations</h3>
          </div>
          <p className="text-3xl font-bold text-white">{locations.length}</p>
        </div>
        
        <div className="bg-[#1a1a1a] p-6 rounded-lg border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-[#fe3e00]" />
            <h3 className="text-white/60 text-sm">Unique Users</h3>
          </div>
          <p className="text-3xl font-bold text-white">{uniqueUsers}</p>
        </div>
        
        <div className="bg-[#1a1a1a] p-6 rounded-lg border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-[#fe3e00]" />
            <h3 className="text-white/60 text-sm">Active Today</h3>
          </div>
          <p className="text-3xl font-bold text-white">{activeToday}</p>
        </div>
      </div>

      {/* Add Location Form */}
      {showAddForm && (
        <div className="mb-8 bg-[#1a1a1a] p-6 rounded-lg border border-white/10">
          <h2 className="text-lg font-semibold text-white mb-4">Add New Location</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-1">User ID</label>
              <input
                type="text"
                value={newLocation.userId}
                onChange={(e) => setNewLocation({ ...newLocation, userId: e.target.value })}
                className="w-full bg-white/5 text-white border border-white/10 rounded-md px-3 py-2"
                placeholder="Enter user ID"
              />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1">Latitude</label>
              <input
                type="number"
                step="0.000001"
                value={newLocation.latitude}
                onChange={(e) => setNewLocation({ ...newLocation, latitude: parseFloat(e.target.value) })}
                className="w-full bg-white/5 text-white border border-white/10 rounded-md px-3 py-2"
                placeholder="Enter latitude"
              />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1">Longitude</label>
              <input
                type="number"
                step="0.000001"
                value={newLocation.longitude}
                onChange={(e) => setNewLocation({ ...newLocation, longitude: parseFloat(e.target.value) })}
                className="w-full bg-white/5 text-white border border-white/10 rounded-md px-3 py-2"
                placeholder="Enter longitude"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-white/60 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddLocation}
              className="px-4 py-2 bg-[#fe3e00] text-white rounded-md hover:bg-[#fe3e00]/90 transition-colors"
            >
              Add Location
            </button>
          </div>
        </div>
      )}

      {/* Locations List */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white mb-4">Location Entries</h2>
        {locations.map((location) => (
          <LocationManage
            key={location.id}
            location={location}
            onUpdate={() => {}} // Updates automatically through onSnapshot
          />
        ))}
      </div>
    </div>
  );
} 