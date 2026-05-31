"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { X, Camera, Shield, Check, AlertCircle, User as UserIcon, Ban, PauseCircle } from "lucide-react"
import { collection, addDoc, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"
import type { User } from "@/types/user"
import { uploadToCloudinary } from "@/services/cloudinaryService"

interface UserAddModalProps {
  onClose: () => void
  onAdd: (newUser: User) => void
}

export function UserAddModal({ onClose, onAdd }: UserAddModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user",
    status: "active" as User["status"],
    profileImage: ""
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [uploadingImage, setUploadingImage] = useState(false)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploadingImage(true)
      const imageUrl = await uploadToCloudinary(file)
      setFormData(prev => ({ ...prev, profileImage: imageUrl }))
    } catch (error) {
      console.error("Error uploading image:", error)
      setError("Failed to upload image. Please try again.")
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const now = Timestamp.now()
      const userRef = collection(db, "users")
      const docRef = await addDoc(userRef, {
        ...formData,
        createdAt: now,
        lastActive: now,
        updatedAt: now
      })

      onAdd({
        id: docRef.id,
        ...formData,
        createdAt: now,
        lastActive: now
      })
      onClose()
    } catch (error) {
      console.error("Error adding user:", error)
      setError("Failed to add user. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: User["status"]) => {
    switch (status) {
      case "active":
        return <UserIcon className="w-4 h-4" />
      case "suspended":
        return <PauseCircle className="w-4 h-4" />
      case "banned":
        return <Ban className="w-4 h-4" />
      default:
        return <UserIcon className="w-4 h-4" />
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-gray-900 rounded-lg p-6 w-full max-w-md mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Add New User</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-white/60" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-500">
            <AlertCircle className="w-4 h-4" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white/80 text-sm mb-2">Profile Picture</label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#fe3e00]/10 flex items-center justify-center">
                {formData.profileImage ? (
                  <img
                    src={formData.profileImage}
                    alt={formData.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <Camera className="w-6 h-6 text-[#fe3e00]" />
                )}
              </div>
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="profile-upload"
                />
                <label
                  htmlFor="profile-upload"
                  className="block px-3 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-white/60 text-sm transition-colors cursor-pointer text-center"
                >
                  {uploadingImage ? "Uploading..." : "Upload Photo"}
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-white/80 text-sm mb-2">Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] transition-colors"
              placeholder="Enter full name"
              required
            />
          </div>

          <div>
            <label className="block text-white/80 text-sm mb-2">Email Address</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] transition-colors"
              placeholder="Enter email address"
              required
            />
          </div>

          <div>
            <label className="block text-white/80 text-sm mb-2">Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-3 py-2 bg-[#1a1a1a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] transition-colors"
            >
              <option value="user" className="bg-[#1a1a1a] text-white">User</option>
              <option value="moderator" className="bg-[#1a1a1a] text-white">Moderator</option>
              <option value="admin" className="bg-[#1a1a1a] text-white">Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-white/80 text-sm mb-2">Status</label>
            <div className="grid grid-cols-3 gap-2">
              {["active", "suspended", "banned"].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`py-2 px-3 rounded-lg text-sm flex items-center justify-center gap-1 transition-colors ${
                    formData.status === status
                      ? "bg-[#fe3e00] text-white"
                      : "bg-white/5 text-white/60 hover:bg-white/10"
                  }`}
                  onClick={() => setFormData({ ...formData, status: status as User["status"] })}
                >
                  {getStatusIcon(status as User["status"])}
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-3 bg-white/5 hover:bg-white/10 rounded-lg text-white/60 text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 px-3 bg-[#fe3e00] hover:bg-[#fe3e00]/90 rounded-lg text-white text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
} 