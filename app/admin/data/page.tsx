"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Database, 
  Table, 
  Search, 
  Filter,
  Plus,
  Edit,
  Trash2,
  X,
  Check,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Download,
  AlertCircle
} from "lucide-react"
import { collection, getDocs, doc, deleteDoc, query, orderBy, limit, startAfter } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"

interface CollectionData {
  id: string
  name: string
  documentCount: number
  lastUpdated: string
  size: string
}

export default function DataManagementPage() {
  const [collections, setCollections] = useState<CollectionData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null)
  const [collectionData, setCollectionData] = useState<any[]>([])
  const [sortConfig, setSortConfig] = useState({ field: "", direction: "asc" })
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchCollections()
  }, [])

  const fetchCollections = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Get all collections from Firestore
      const collections = await getDocs(collection(db, "users"))
      const collectionsList: CollectionData[] = []

      // Add each collection's metadata
      collectionsList.push({
        id: "users",
        name: "Users",
        documentCount: collections.size,
        lastUpdated: new Date().toLocaleString(),
        size: `${collections.size} documents`
      })

      const messages = await getDocs(collection(db, "messages"))
      collectionsList.push({
        id: "messages",
        name: "Messages",
        documentCount: messages.size,
        lastUpdated: new Date().toLocaleString(),
        size: `${messages.size} documents`
      })

      const announcements = await getDocs(collection(db, "announcements"))
      collectionsList.push({
        id: "announcements",
        name: "Announcements",
        documentCount: announcements.size,
        lastUpdated: new Date().toLocaleString(),
        size: `${announcements.size} documents`
      })

      const reports = await getDocs(collection(db, "reports"))
      collectionsList.push({
        id: "reports",
        name: "Reports",
        documentCount: reports.size,
        lastUpdated: new Date().toLocaleString(),
        size: `${reports.size} documents`
      })

      setCollections(collectionsList)
    } catch (error) {
      console.error("Error fetching collections:", error)
      setError("Failed to fetch collections. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const fetchCollectionData = async (collectionId: string) => {
    try {
      setLoading(true)
      setError(null)
      
      const q = query(
        collection(db, collectionId),
        orderBy("createdAt", "desc"),
        limit(10)
      )
      
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      
      setCollectionData(data)
      setHasMore(snapshot.docs.length === 10)
      setPage(1)
    } catch (error) {
      console.error("Error fetching collection data:", error)
      setError("Failed to fetch collection data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const loadMore = async () => {
    if (!selectedCollection || !hasMore) return

    try {
      const lastDoc = collectionData[collectionData.length - 1]
      const q = query(
        collection(db, selectedCollection),
        orderBy("createdAt", "desc"),
        startAfter(lastDoc.createdAt),
        limit(10)
      )
      
      const snapshot = await getDocs(q)
      const newData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      
      setCollectionData(prev => [...prev, ...newData])
      setHasMore(snapshot.docs.length === 10)
      setPage(prev => prev + 1)
    } catch (error) {
      console.error("Error loading more data:", error)
      setError("Failed to load more data. Please try again.")
    }
  }

  const handleRefresh = async () => {
    if (!selectedCollection) return
    
    setRefreshing(true)
    await fetchCollectionData(selectedCollection)
    setRefreshing(false)
  }

  const handleDelete = async (collectionId: string, documentId: string) => {
    if (!window.confirm("Are you sure you want to delete this document? This action cannot be undone.")) {
      return
    }

    try {
      await deleteDoc(doc(db, collectionId, documentId))
      setCollectionData(prev => prev.filter(item => item.id !== documentId))
    } catch (error) {
      console.error("Error deleting document:", error)
      setError("Failed to delete document. Please try again.")
    }
  }

  const handleExport = (data: any) => {
    const jsonString = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonString], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${selectedCollection}_export.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const filteredCollections = collections.filter(collection =>
    collection.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Database Management</h1>
          <p className="text-white/60">Manage your Firebase collections and documents</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-500">
          <AlertCircle className="w-5 h-5" />
          <p>{error}</p>
        </div>
      )}

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40 w-4 h-4" />
          <input
            type="text"
            placeholder="Search collections..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:border-[#fe3e00] transition-colors"
          />
        </div>
      </div>

      {/* Collections Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCollections.map((collection) => (
          <motion.div
            key={collection.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-xl transition-all duration-200 cursor-pointer ${
              selectedCollection === collection.id
                ? "bg-[#fe3e00] text-white"
                : "bg-white/5 hover:bg-white/10 text-white"
            }`}
            onClick={() => {
              setSelectedCollection(collection.id)
              fetchCollectionData(collection.id)
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${
                  selectedCollection === collection.id
                    ? "bg-white/10"
                    : "bg-[#fe3e00]/10"
                }`}>
                  <Database className={`w-5 h-5 ${
                    selectedCollection === collection.id
                      ? "text-white"
                      : "text-[#fe3e00]"
                  }`} />
                </div>
                <div>
                  <h3 className="font-medium">{collection.name}</h3>
                  <p className={`text-sm ${
                    selectedCollection === collection.id
                      ? "text-white/60"
                      : "text-white/40"
                  }`}>
                    {collection.documentCount} documents
                  </p>
                </div>
              </div>
            </div>
            <div className={`mt-4 text-sm ${
              selectedCollection === collection.id
                ? "text-white/60"
                : "text-white/40"
            }`}>
              Last updated: {collection.lastUpdated}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Collection Data */}
      {selectedCollection && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 bg-white/5 rounded-xl overflow-hidden"
        >
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <h3 className="text-lg font-medium text-white">
              {collections.find(c => c.id === selectedCollection)?.name} Data
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRefresh}
                className={`p-2 rounded-lg hover:bg-white/10 transition-colors ${
                  refreshing ? "animate-spin" : ""
                }`}
              >
                <RefreshCw className="w-4 h-4 text-white/60" />
              </button>
              <button
                onClick={() => handleExport(collectionData)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <Download className="w-4 h-4 text-white/60" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-white/40">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#fe3e00] border-t-transparent mx-auto mb-4"></div>
                Loading data...
              </div>
            ) : collectionData.length === 0 ? (
              <div className="p-8 text-center text-white/40">
                No documents found in this collection.
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="px-4 py-3 text-left text-sm font-medium text-white/60">ID</th>
                    {Object.keys(collectionData[0])
                      .filter(key => key !== "id")
                      .map(key => (
                        <th key={key} className="px-4 py-3 text-left text-sm font-medium text-white/60">
                          {key.charAt(0).toUpperCase() + key.slice(1)}
                        </th>
                      ))
                    }
                    <th className="px-4 py-3 text-right text-sm font-medium text-white/60">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {collectionData.map((doc, index) => (
                    <tr
                      key={doc.id}
                      className={`border-b border-white/10 ${
                        index % 2 === 0 ? "bg-white/5" : ""
                      }`}
                    >
                      <td className="px-4 py-3 text-sm text-white/80">{doc.id}</td>
                      {Object.entries(doc)
                        .filter(([key]) => key !== "id")
                        .map(([key, value]) => (
                          <td key={key} className="px-4 py-3 text-sm text-white/80">
                            {typeof value === "object" ? JSON.stringify(value) : String(value)}
                          </td>
                        ))
                      }
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleDelete(selectedCollection, doc.id)}
                          className="p-1 hover:bg-red-500/10 rounded text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {hasMore && (
            <div className="p-4 border-t border-white/10 text-center">
              <button
                onClick={loadMore}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-white/60 text-sm transition-colors"
              >
                Load More
              </button>
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
} 