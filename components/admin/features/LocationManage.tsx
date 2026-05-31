"use client";

import { useState } from "react";
import { firestore } from "@/lib/firebaseConfig";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { Edit2, Trash2, X } from "lucide-react";
import { toast } from "sonner";

interface LocationData {
  id: string;
  userId: string;
  latitude: number;
  longitude: number;
  updatedAt: any;
  geohash?: string;
}

interface LocationManageProps {
  location: LocationData;
  onUpdate: () => void;
}

export default function LocationManage({ location, onUpdate }: LocationManageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    latitude: location.latitude,
    longitude: location.longitude
  });

  const handleUpdate = async () => {
    try {
      const locationRef = doc(firestore, "userLocations", location.id);
      await updateDoc(locationRef, {
        latitude: Number(editData.latitude),
        longitude: Number(editData.longitude),
        updatedAt: new Date()
      });
      toast.success("Location updated successfully");
      setIsEditing(false);
      onUpdate();
    } catch (error) {
      console.error("Error updating location:", error);
      toast.error("Failed to update location");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this location?")) return;
    
    try {
      const locationRef = doc(firestore, "userLocations", location.id);
      await deleteDoc(locationRef);
      toast.success("Location deleted successfully");
      onUpdate();
    } catch (error) {
      console.error("Error deleting location:", error);
      toast.error("Failed to delete location");
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-start gap-4 p-4 bg-white/5 rounded-lg">
        <div className="flex-1 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-1">Latitude</label>
              <input
                type="number"
                step="0.000001"
                value={editData.latitude}
                onChange={(e) => setEditData({ ...editData, latitude: parseFloat(e.target.value) })}
                className="w-full bg-white/5 text-white border border-white/10 rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1">Longitude</label>
              <input
                type="number"
                step="0.000001"
                value={editData.longitude}
                onChange={(e) => setEditData({ ...editData, longitude: parseFloat(e.target.value) })}
                className="w-full bg-white/5 text-white border border-white/10 rounded-md px-3 py-2"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="flex items-center gap-2 px-3 py-1 rounded-md hover:bg-white/10"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
            <button
              onClick={handleUpdate}
              className="px-3 py-1 rounded-md bg-[#fe3e00] hover:bg-[#fe3e00]/90"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-4 p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-all duration-200">
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <span className="text-white font-medium">User {location.userId.substring(0, 8)}...</span>
          <span className="text-white/40 text-sm">
            {new Date(location.updatedAt).toLocaleString()}
          </span>
        </div>
        <div className="text-white/60 text-sm mt-1">
          Lat: {location.latitude.toFixed(6)}, Long: {location.longitude.toFixed(6)}
        </div>
        <div className="text-white/40 text-sm">
          Geohash: {location.geohash || 'N/A'}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsEditing(true)}
          className="p-2 rounded-md hover:bg-white/10 text-white/60 hover:text-white transition-colors"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          onClick={handleDelete}
          className="p-2 rounded-md hover:bg-red-500/20 text-red-500 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
} 