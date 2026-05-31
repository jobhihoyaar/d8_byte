"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Settings,
  Shield,
  Bell,
  Mail,
  Users,
  Heart,
  Database,
  Save,
  AlertTriangle,
  Globe,
  Lock,
  Eye,
  EyeOff,
  Sliders,
  Palette,
  Zap,
  Calendar,
  MapPin,
  MessageSquare,
  Image,
  CreditCard,
  HelpCircle,
  Info,
  CheckCircle,
  XCircle,
  ChevronRight,
  RefreshCw,
  Trash2,
  Download,
  Upload,
  Camera,
  UserPlus,
  UserMinus,
  Ban,
  Flag,
  Star,
  Gift,
  Sparkles,
  Crown,
  Diamond,
  Sparkle,
  HeartCrack,
  HeartPulse,
  HeartHandshake,
  Clock,
  LucideIcon,
  Plus,
  X
} from "lucide-react"
import { collection, query, getDocs, addDoc, deleteDoc, doc, updateDoc, onSnapshot, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"

interface Setting {
  id: string
  key: string
  value: any
  type: 'string' | 'number' | 'boolean' | 'array'
  category: 'general' | 'security' | 'notifications' | 'chat' | 'user' | 'advanced'
  description: string
  updatedAt: Timestamp
}

const defaultSettings: Omit<Setting, 'id' | 'updatedAt'>[] = [
  // General Settings
  {
    key: "site_name",
    value: "d8byte",
    type: "string",
    category: "general",
    description: "The name of your platform"
  },
  {
    key: "site_description",
    value: "Find your perfect match with our advanced matching algorithm",
    type: "string",
    category: "general",
    description: "A brief description of your platform"
  },
  {
    key: "maintenance_mode",
    value: false,
    type: "boolean",
    category: "general",
    description: "Enable maintenance mode to restrict access to the application"
  },
  {
    key: "registration_enabled",
    value: true,
    type: "boolean",
    category: "general",
    description: "Allow new users to register on the platform"
  },
  {
    key: "max_file_size",
    value: 5,
    type: "number",
    category: "general",
    description: "Maximum file upload size in MB"
  },
  {
    key: "allowed_file_types",
    value: ["jpg", "jpeg", "png", "gif"],
    type: "array",
    category: "general",
    description: "Allowed file types for upload"
  },

  // Security Settings
  {
    key: "min_password_length",
    value: 8,
    type: "number",
    category: "security",
    description: "Minimum number of characters required for passwords"
  },
  {
    key: "login_attempts",
    value: 5,
    type: "number",
    category: "security",
    description: "Maximum number of failed login attempts before account lock"
  },
  {
    key: "session_timeout",
    value: 30,
    type: "number",
    category: "security",
    description: "Session timeout in minutes"
  },
  {
    key: "email_verification",
    value: true,
    type: "boolean",
    category: "security",
    description: "Require email verification for new accounts"
  },
  {
    key: "two_factor_auth",
    value: false,
    type: "boolean",
    category: "security",
    description: "Allow users to enable two-factor authentication"
  },

  // Notification Settings
  {
    key: "email_notifications",
    value: true,
    type: "boolean",
    category: "notifications",
    description: "Send email notifications to users"
  },
  {
    key: "push_notifications",
    value: true,
    type: "boolean",
    category: "notifications",
    description: "Send push notifications to users"
  },
  {
    key: "match_notifications",
    value: true,
    type: "boolean",
    category: "notifications",
    description: "Notify users when they get a new match"
  },
  {
    key: "message_notifications",
    value: true,
    type: "boolean",
    category: "notifications",
    description: "Notify users when they receive a new message"
  },

  // Chat Settings
  {
    key: "message_retention",
    value: 30,
    type: "number",
    category: "chat",
    description: "Number of days to retain chat messages"
  },
  {
    key: "max_message_length",
    value: 1000,
    type: "number",
    category: "chat",
    description: "Maximum length of chat messages"
  },
  {
    key: "auto_translate",
    value: false,
    type: "boolean",
    category: "chat",
    description: "Enable automatic message translation"
  },
  {
    key: "message_editing",
    value: true,
    type: "boolean",
    category: "chat",
    description: "Allow users to edit their messages"
  },

  // User Settings
  {
    key: "user_verification",
    value: true,
    type: "boolean",
    category: "user",
    description: "Allow users to verify their profiles"
  },
  {
    key: "auto_moderation",
    value: true,
    type: "boolean",
    category: "user",
    description: "Automatically moderate user content"
  },
  {
    key: "report_threshold",
    value: 5,
    type: "number",
    category: "user",
    description: "Number of reports before a user is flagged for review"
  },
  {
    key: "user_roles",
    value: ["user", "premium", "admin"],
    type: "array",
    category: "user",
    description: "Available user roles on the platform"
  },

  // Advanced Settings
  {
    key: "api_access",
    value: false,
    type: "boolean",
    category: "advanced",
    description: "Allow third-party applications to access the platform API"
  },
  {
    key: "debug_mode",
    value: false,
    type: "boolean",
    category: "advanced",
    description: "Enable debug mode for development"
  },
  {
    key: "backup_frequency",
    value: "daily",
    type: "string",
    category: "advanced",
    description: "How often to backup the database"
  },
  {
    key: "log_level",
    value: "info",
    type: "string",
    category: "advanced",
    description: "Level of detail in system logs"
  }
]

export default function SettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string>("general")
  const [formData, setFormData] = useState<Omit<Setting, 'id' | 'updatedAt'>>({
    key: "",
    value: "",
    type: "string",
    category: "general" as Setting['category'],
    description: ""
  })

  useEffect(() => {
    const settingsRef = collection(db, "settings")
    const unsubscribe = onSnapshot(settingsRef, (snapshot) => {
      const settingsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Setting[]
      setSettings(settingsData)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const handleSave = async () => {
    try {
      if (editingId) {
        await updateDoc(doc(db, "settings", editingId), {
          ...formData,
          updatedAt: Timestamp.fromDate(new Date())
        })
      } else {
        await addDoc(collection(db, "settings"), {
          ...formData,
          updatedAt: Timestamp.fromDate(new Date())
        })
      }
      setShowAddModal(false)
      setEditingId(null)
      setFormData({
        key: "",
        value: "",
        type: "string",
        category: "general" as Setting['category'],
        description: ""
      })
    } catch (error) {
      console.error("Error saving setting:", error)
    }
  }

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this setting?")) {
      try {
        await deleteDoc(doc(db, "settings", id))
      } catch (error) {
        console.error("Error deleting setting:", error)
      }
    }
  }

  const handleEdit = (setting: Setting) => {
    setFormData(setting)
    setEditingId(setting.id)
    setShowAddModal(true)
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'security':
        return <Shield className="w-4 h-4" />
      case 'notifications':
        return <Bell className="w-4 h-4" />
      case 'chat':
        return <MessageSquare className="w-4 h-4" />
      case 'user':
        return <Users className="w-4 h-4" />
      case 'advanced':
        return <Database className="w-4 h-4" />
      default:
        return <Settings className="w-4 h-4" />
    }
  }

  const categories = [
    { id: 'general', name: 'General', icon: Globe },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'chat', name: 'Chat', icon: MessageSquare },
    { id: 'user', name: 'User', icon: Users },
    { id: 'advanced', name: 'Advanced', icon: Database }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#fe3e00]"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          <p className="text-white/60">Manage application settings and configurations</p>
        </div>
        <button
          onClick={() => {
            setFormData({
              key: "",
              value: "",
              type: "string",
              category: "general" as Setting['category'],
              description: ""
            })
            setEditingId(null)
            setShowAddModal(true)
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#fe3e00] text-white hover:bg-[#fe3e00]/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Setting
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setActiveCategory(category.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeCategory === category.id
                ? "bg-[#fe3e00] text-white"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            }`}
          >
            <category.icon className="w-4 h-4" />
            <span>{category.name}</span>
          </button>
        ))}
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {settings
          .filter(setting => setting.category === activeCategory)
          .map((setting) => (
            <div
              key={setting.id}
              className="p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-[#fe3e00]/10">
                    {getCategoryIcon(setting.category)}
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-white">
                      {setting.key}
                    </h3>
                    <p className="text-sm text-white/60 mt-1">
                      {setting.description}
                    </p>
                    <div className="mt-4">
                      <p className="text-sm text-white/40">
                        Value: {typeof setting.value === 'object' ? JSON.stringify(setting.value) : setting.value}
                      </p>
                      <p className="text-xs text-white/40 mt-1">
                        Type: {setting.type} | Category: {setting.category}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(setting)}
                    className="p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(setting.id)}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}

        {settings.filter(setting => setting.category === activeCategory).length === 0 && (
          <div className="col-span-full text-center py-12 text-white/40">
            No settings configured for this category. Add some settings to get started.
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#1a1a1a] rounded-xl w-full max-w-2xl mx-4">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-lg font-medium text-white">
                {editingId ? 'Edit Setting' : 'New Setting'}
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm text-white/60 mb-2">Key</label>
                <input
                  type="text"
                  value={formData.key}
                  onChange={(e) => setFormData(prev => ({ ...prev, key: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#fe3e00]"
                  placeholder="Enter setting key"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">Value</label>
                <input
                  type="text"
                  value={formData.value}
                  onChange={(e) => setFormData(prev => ({ ...prev, value: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#fe3e00]"
                  placeholder="Enter setting value"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full px-4 py-2 rounded-lg bg-[#1a1a1a] text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#fe3e00]"
                >
                  <option value="string" className="bg-[#1a1a1a] text-white">String</option>
                  <option value="number" className="bg-[#1a1a1a] text-white">Number</option>
                  <option value="boolean" className="bg-[#1a1a1a] text-white">Boolean</option>
                  <option value="array" className="bg-[#1a1a1a] text-white">Array</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
                  className="w-full px-4 py-2 rounded-lg bg-[#1a1a1a] text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#fe3e00]"
                >
                  {categories.map(category => (
                    <option key={category.id} value={category.id} className="bg-[#1a1a1a] text-white">
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#fe3e00] min-h-[100px]"
                  placeholder="Enter setting description"
                  required
                />
              </div>
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-white/5 text-white hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 rounded-lg bg-[#fe3e00] text-white hover:bg-[#fe3e00]/90 transition-colors"
                >
                  {editingId ? 'Update' : 'Create'} Setting
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 