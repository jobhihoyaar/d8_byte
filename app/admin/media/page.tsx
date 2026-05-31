"use client"

import React, { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Image,
  Video,
  File,
  Search,
  Filter,
  Grid,
  List,
  Download,
  Trash2,
  Eye,
  Upload,
  X,
  Check,
  AlertCircle,
  ImageIcon,
  VideoIcon,
  FileIcon,
  User,
  Calendar,
  Clock,
  MoreVertical,
  ChevronDown,
} from "lucide-react"

// Sample media data
const mediaData = [
  {
    id: 1,
    type: "image",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    thumbnail: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Profile Photo",
    user: {
      id: 101,
      name: "Emma Thompson",
      avatar: "https://i.pravatar.cc/150?img=3",
    },
    uploadDate: "2023-04-15T10:30:00Z",
    status: "active",
    size: "2.4 MB",
    dimensions: "1200 x 800",
    reported: false,
  },
  {
    id: 2,
    type: "video",
    url: "https://player.vimeo.com/external/434045526.sd.mp4?s=c27eecc69a27dbc4ff2b87d38afc35f1a9e7c02d&profile_id=139&oauth2_token_id=57447761",
    thumbnail: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Introduction Video",
    user: {
      id: 102,
      name: "James Wilson",
      avatar: "https://i.pravatar.cc/150?img=2",
    },
    uploadDate: "2023-04-10T14:20:00Z",
    status: "active",
    size: "15.7 MB",
    duration: "0:45",
    reported: false,
  },
  {
    id: 3,
    type: "image",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Profile Photo",
    user: {
      id: 103,
      name: "Michael Chen",
      avatar: "https://i.pravatar.cc/150?img=4",
    },
    uploadDate: "2023-04-05T09:15:00Z",
    status: "pending",
    size: "1.8 MB",
    dimensions: "800 x 600",
    reported: false,
  },
  {
    id: 4,
    type: "image",
    url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    thumbnail: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Profile Photo",
    user: {
      id: 104,
      name: "Olivia Martinez",
      avatar: "https://i.pravatar.cc/150?img=5",
    },
    uploadDate: "2023-04-01T16:45:00Z",
    status: "rejected",
    size: "3.2 MB",
    dimensions: "1500 x 1000",
    reported: true,
  },
  {
    id: 5,
    type: "video",
    url: "https://player.vimeo.com/external/434045526.sd.mp4?s=c27eecc69a27dbc4ff2b87d38afc35f1a9e7c02d&profile_id=139&oauth2_token_id=57447761",
    thumbnail: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Introduction Video",
    user: {
      id: 105,
      name: "David Kim",
      avatar: "https://i.pravatar.cc/150?img=6",
    },
    uploadDate: "2023-03-28T11:30:00Z",
    status: "active",
    size: "12.5 MB",
    duration: "1:15",
    reported: false,
  },
  {
    id: 6,
    type: "image",
    url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    thumbnail: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Profile Photo",
    user: {
      id: 106,
      name: "Sarah Johnson",
      avatar: "https://i.pravatar.cc/150?img=7",
    },
    uploadDate: "2023-03-25T13:20:00Z",
    status: "active",
    size: "2.1 MB",
    dimensions: "1000 x 750",
    reported: false,
  },
  {
    id: 7,
    type: "image",
    url: "https://images.unsplash.com/photo-1539571696357-5a69ca17c59d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    thumbnail: "https://images.unsplash.com/photo-1539571696357-5a69ca17c59d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Profile Photo",
    user: {
      id: 107,
      name: "Robert Taylor",
      avatar: "https://i.pravatar.cc/150?img=8",
    },
    uploadDate: "2023-03-20T15:10:00Z",
    status: "pending",
    size: "1.5 MB",
    dimensions: "900 x 600",
    reported: false,
  },
  {
    id: 8,
    type: "video",
    url: "https://player.vimeo.com/external/434045526.sd.mp4?s=c27eecc69a27dbc4ff2b87d38afc35f1a9e7c02d&profile_id=139&oauth2_token_id=57447761",
    thumbnail: "https://images.unsplash.com/photo-1539571696357-5a69ca17c59d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Introduction Video",
    user: {
      id: 108,
      name: "Lisa Wang",
      avatar: "https://i.pravatar.cc/150?img=9",
    },
    uploadDate: "2023-03-15T10:05:00Z",
    status: "rejected",
    size: "18.3 MB",
    duration: "2:00",
    reported: true,
  },
  {
    id: 9,
    type: "image",
    url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    thumbnail: "https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Profile Photo",
    user: {
      id: 109,
      name: "Sophie Anderson",
      avatar: "https://i.pravatar.cc/150?img=1",
    },
    uploadDate: "2023-03-10T14:30:00Z",
    status: "active",
    size: "2.7 MB",
    dimensions: "1100 x 800",
    reported: false,
  },
  {
    id: 10,
    type: "image",
    url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    thumbnail: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Profile Photo",
    user: {
      id: 110,
      name: "Alex Rivera",
      avatar: "https://i.pravatar.cc/150?img=10",
    },
    uploadDate: "2023-03-05T09:20:00Z",
    status: "active",
    size: "1.9 MB",
    dimensions: "950 x 700",
    reported: false,
  },
  {
    id: 11,
    type: "video",
    url: "https://player.vimeo.com/external/434045526.sd.mp4?s=c27eecc69a27dbc4ff2b87d38afc35f1a9e7c02d&profile_id=139&oauth2_token_id=57447761",
    thumbnail: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Introduction Video",
    user: {
      id: 111,
      name: "Chris Lee",
      avatar: "https://i.pravatar.cc/150?img=11",
    },
    uploadDate: "2023-03-01T16:40:00Z",
    status: "pending",
    size: "14.2 MB",
    duration: "1:30",
    reported: false,
  },
  {
    id: 12,
    type: "image",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    thumbnail: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    title: "Profile Photo",
    user: {
      id: 112,
      name: "Maria Garcia",
      avatar: "https://i.pravatar.cc/150?img=12",
    },
    uploadDate: "2023-02-25T11:15:00Z",
    status: "rejected",
    size: "3.5 MB",
    dimensions: "1300 x 900",
    reported: true,
  },
]

interface MediaItem {
  id: number
  type: "image" | "video" | "file"
  url: string
  thumbnail: string
  title: string
  user: {
    id: number
    name: string
    avatar: string
  }
  uploadDate: string
  status: "active" | "pending" | "rejected"
  size: string
  dimensions?: string
  duration?: string
  reported: boolean
}

export default function MediaPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedFilter, setSelectedFilter] = useState("all")
  const [selectedType, setSelectedType] = useState("all")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showFilterDropdown, setShowFilterDropdown] = useState(false)
  const [showTypeDropdown, setShowTypeDropdown] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const filterOptions = [
    { value: "all", label: "All Media", count: mediaData.length },
    { value: "profile", label: "Profile Photos", count: mediaData.filter(item => item.type === "image" && item.title === "Profile Photo").length },
    { value: "verification", label: "Verification", count: mediaData.filter(item => item.status === "pending").length },
    { value: "reported", label: "Reported", count: mediaData.filter(item => item.reported).length },
  ]

  const typeOptions = [
    { value: "all", label: "All Types", icon: <File className="w-4 h-4" /> },
    { value: "image", label: "Images", icon: <ImageIcon className="w-4 h-4" /> },
    { value: "video", label: "Videos", icon: <VideoIcon className="w-4 h-4" /> },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-green-500"
      case "pending":
        return "text-yellow-500"
      case "rejected":
        return "text-red-500"
      default:
        return "text-gray-400"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <Check className="w-4 h-4" />
      case "pending":
        return <Clock className="w-4 h-4" />
      case "rejected":
        return <X className="w-4 h-4" />
      default:
        return <AlertCircle className="w-4 h-4" />
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "image":
        return <ImageIcon className="w-4 h-4" />
      case "video":
        return <VideoIcon className="w-4 h-4" />
      default:
        return <FileIcon className="w-4 h-4" />
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  // Filter media based on search term, selected filter, and type
  const filteredMedia = mediaData.filter(media => {
    const matchesSearch = 
      media.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      media.user.name.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = 
      selectedFilter === "all" ||
      (selectedFilter === "profile" && media.type === "image" && media.title === "Profile Photo") ||
      (selectedFilter === "verification" && media.status === "pending") ||
      (selectedFilter === "reported" && media.reported)
    
    const matchesType = 
      selectedType === "all" ||
      media.type === selectedType
    
    return matchesSearch && matchesFilter && matchesType
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadedFiles(Array.from(e.target.files))
    }
  }

  const handleUpload = () => {
    if (uploadedFiles.length === 0) return

    setIsUploading(true)
    setUploadProgress(0)

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsUploading(false)
          setShowUploadModal(false)
          setUploadedFiles([])
          return 100
        }
        return prev + 10
      })
    }, 300)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setUploadedFiles(Array.from(e.dataTransfer.files))
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-white">Media Library</h1>
          <p className="text-white/60">Manage and organize your media content</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-4 py-2 bg-[#fe3e00] text-white rounded-lg flex items-center gap-2 hover:bg-[#ff6b44] transition-colors"
          onClick={() => setShowUploadModal(true)}
        >
          <Upload className="w-4 h-4" />
          Upload Media
        </motion.button>
      </motion.div>

      {/* Search and Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40 w-4 h-4" />
          <input
            type="text"
            placeholder="Search media..."
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:border-[#fe3e00] transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-2 bg-white/5 text-white rounded-lg flex items-center gap-1 hover:bg-white/10 transition-colors"
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            >
              <Filter className="w-4 h-4" />
              {filterOptions.find(option => option.value === selectedFilter)?.label || "Filter"}
              <ChevronDown className="w-4 h-4 ml-1" />
            </motion.button>
            <AnimatePresence>
              {showFilterDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 mt-2 w-56 bg-[#1a1a1a] rounded-lg shadow-lg overflow-hidden z-10"
                >
                  {filterOptions.map((option) => (
                    <button
                      key={option.value}
                      className={`w-full px-4 py-2 text-left flex items-center justify-between hover:bg-white/5 transition-colors ${
                        selectedFilter === option.value ? "bg-[#fe3e00]/20 text-[#fe3e00]" : "text-white/80"
                      }`}
                      onClick={() => {
                        setSelectedFilter(option.value)
                        setShowFilterDropdown(false)
                      }}
                    >
                      <span>{option.label}</span>
                      <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full">{option.count}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-2 bg-white/5 text-white rounded-lg flex items-center gap-1 hover:bg-white/10 transition-colors"
              onClick={() => setShowTypeDropdown(!showTypeDropdown)}
            >
              {typeOptions.find(option => option.value === selectedType)?.icon || <File className="w-4 h-4" />}
              {typeOptions.find(option => option.value === selectedType)?.label || "Type"}
              <ChevronDown className="w-4 h-4 ml-1" />
            </motion.button>
            <AnimatePresence>
              {showTypeDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 mt-2 w-48 bg-[#1a1a1a] rounded-lg shadow-lg overflow-hidden z-10"
                >
                  {typeOptions.map((option) => (
                    <button
                      key={option.value}
                      className={`w-full px-4 py-2 text-left flex items-center gap-2 hover:bg-white/5 transition-colors ${
                        selectedType === option.value ? "bg-[#fe3e00]/20 text-[#fe3e00]" : "text-white/80"
                      }`}
                      onClick={() => {
                        setSelectedType(option.value)
                        setShowTypeDropdown(false)
                      }}
                    >
                      {option.icon}
                      <span>{option.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="flex gap-1">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === "grid" ? "bg-[#fe3e00] text-white" : "bg-white/5 text-white/60 hover:bg-white/10"
              }`}
              onClick={() => setViewMode("grid")}
            >
              <Grid className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === "list" ? "bg-[#fe3e00] text-white" : "bg-white/5 text-white/60 hover:bg-white/10"
              }`}
              onClick={() => setViewMode("list")}
            >
              <List className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Media Grid/List */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMedia.map((media, index) => (
            <motion.div
              key={media.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white/5 rounded-xl overflow-hidden hover:bg-white/10 transition-all duration-200 group"
            >
              <div className="relative aspect-video overflow-hidden">
                {media.type === "image" ? (
                  <img
                    src={media.thumbnail}
                    alt={media.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full bg-black flex items-center justify-center">
                    <Video className="w-12 h-12 text-white/40" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-4">
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-2 bg-white/20 rounded-full text-white hover:bg-white/30 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-2 bg-white/20 rounded-full text-white hover:bg-white/30 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-2 bg-white/20 rounded-full text-red-500 hover:bg-white/30 transition-colors ml-auto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(media.status)} bg-black/50 flex items-center gap-1`}>
                    {getStatusIcon(media.status)}
                    {media.status}
                  </span>
                </div>
                {media.reported && (
                  <div className="absolute top-2 left-2">
                    <span className="px-2 py-1 rounded-full text-xs text-red-500 bg-black/50 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Reported
                    </span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <img
                    src={media.user.avatar}
                    alt={media.user.name}
                    className="w-6 h-6 rounded-full"
                  />
                  <span className="text-white/80 text-sm">{media.user.name}</span>
                </div>
                <h3 className="text-white font-medium mb-1">{media.title}</h3>
                <div className="flex items-center justify-between text-white/60 text-xs">
                  <span>{formatDate(media.uploadDate)}</span>
                  <span>{media.size}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMedia.map((media, index) => (
            <motion.div
              key={media.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white/5 rounded-xl overflow-hidden hover:bg-white/10 transition-all duration-200"
            >
              <div className="flex flex-col md:flex-row">
                <div className="relative w-full md:w-48 h-32 overflow-hidden">
                  {media.type === "image" ? (
                    <img
                      src={media.thumbnail}
                      alt={media.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-black flex items-center justify-center">
                      <Video className="w-12 h-12 text-white/40" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(media.status)} bg-black/50 flex items-center gap-1`}>
                      {getStatusIcon(media.status)}
                      {media.status}
                    </span>
                  </div>
                  {media.reported && (
                    <div className="absolute top-2 left-2">
                      <span className="px-2 py-1 rounded-full text-xs text-red-500 bg-black/50 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Reported
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-1 p-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <img
                        src={media.user.avatar}
                        alt={media.user.name}
                        className="w-6 h-6 rounded-full"
                      />
                      <span className="text-white/80 text-sm">{media.user.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-white/60 text-xs">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(media.uploadDate)}</span>
                      <span className="mx-1">•</span>
                      <span>{media.size}</span>
                      {media.dimensions && (
                        <>
                          <span className="mx-1">•</span>
                          <span>{media.dimensions}</span>
                        </>
                      )}
                      {media.duration && (
                        <>
                          <span className="mx-1">•</span>
                          <span>{media.duration}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <h3 className="text-white font-medium mb-2">{media.title}</h3>
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-white/60 text-sm flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-white/60 text-sm flex items-center gap-1 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-red-500 text-sm flex items-center gap-1 transition-colors ml-auto"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => setShowUploadModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#1a1a1a] rounded-xl p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">Upload Media</h2>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-white/60" />
                </button>
              </div>

              <div 
                className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center mb-4 cursor-pointer hover:border-[#fe3e00] transition-colors"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                />
                <Upload className="w-12 h-12 text-white/40 mx-auto mb-4" />
                <h3 className="text-white font-medium mb-1">Drag & drop files here</h3>
                <p className="text-white/60 text-sm mb-4">or click to browse</p>
                <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-white/80 text-sm transition-colors">
                  Select Files
                </button>
              </div>

              {uploadedFiles.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-white/80 text-sm mb-2">Selected Files ({uploadedFiles.length})</h3>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {uploadedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-white/5 p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          {file.type.startsWith('image/') ? (
                            <ImageIcon className="w-4 h-4 text-white/60" />
                          ) : file.type.startsWith('video/') ? (
                            <VideoIcon className="w-4 h-4 text-white/60" />
                          ) : (
                            <FileIcon className="w-4 h-4 text-white/60" />
                          )}
                          <span className="text-white/80 text-sm truncate max-w-[200px]">{file.name}</span>
                        </div>
                        <button
                          onClick={() => setUploadedFiles(files => files.filter((_, i) => i !== index))}
                          className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                        >
                          <X className="w-4 h-4 text-white/60" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {isUploading && (
                <div className="mb-4">
                  <div className="flex justify-between text-white/80 text-sm mb-1">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-[#fe3e00]"
                      initial={{ width: 0 }}
                      animate={{ width: `${uploadProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  className="flex-1 py-2 px-3 bg-white/5 hover:bg-white/10 rounded-lg text-white/60 text-sm transition-colors"
                  onClick={() => setShowUploadModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="flex-1 py-2 px-3 bg-[#fe3e00] hover:bg-[#ff6b44] rounded-lg text-white text-sm transition-colors"
                  onClick={handleUpload}
                  disabled={uploadedFiles.length === 0 || isUploading}
                >
                  {isUploading ? "Uploading..." : "Upload"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
} 