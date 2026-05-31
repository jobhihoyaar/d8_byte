"use client";
import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { uploadToCloudinary } from "@/services/cloudinaryService";

interface DpChangeProps {
    setProfilePic: (imageUrl: string) => void;
}

export default function DpChange({ setProfilePic }: DpChangeProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setIsUploading(true);
            try {
                // Upload to Cloudinary and get the URL
                const uploadedImageUrl = await uploadToCloudinary(file);

                // Set the profile picture with the Cloudinary URL
                setProfilePic(uploadedImageUrl);
            } catch (error) {
                console.error("Profile picture upload failed:", error);
                alert("Failed to upload profile picture. Please try again.");
            } finally {
                setIsUploading(false);
            }
        }
    };

    return (
        <div className="relative">
            <button
                className="absolute bottom-4 right-4 p-3 bg-white rounded-full shadow-lg"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Change Profile Picture"
                disabled={isUploading}
            >
                {isUploading ? (
                    <Loader2 className="w-6 h-6 text-gray-900 animate-spin" />
                ) : (
                    <Camera className="w-6 h-6 text-gray-900" />
                )}
            </button>
            <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileChange}
                disabled={isUploading}
            />
        </div>
    );
}
