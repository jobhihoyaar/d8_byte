"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
  Users as UsersIcon,
  Search,
  Filter,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Shield,
  Ban,
  CheckCircle,
  XCircle,
  Download,
  FileSpreadsheet,
  Loader2
} from "lucide-react"
import { 
  collection, 
  query, 
  orderBy, 
  startAfter, 
  limit, 
  getDocs,
  doc,
  deleteDoc,
  updateDoc,
  where,
  addDoc,
  Timestamp,
  QueryDocumentSnapshot,
  DocumentData
} from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"
import { UserEditModal } from "@/components/layout/UserEditModal"
import { UserAddModal } from "@/components/layout/UserAddModal"
import { User } from "@/types/user"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface UserData {
  name: string
  email: string
  role: string
  status: "active" | "suspended" | "banned"
  profileImage?: string
  createdAt: Timestamp
  lastActive: Timestamp
}

const mapDocToUser = (doc: QueryDocumentSnapshot<DocumentData>): User => {
  const data = doc.data() as UserData
  return {
    id: doc.id,
    name: data.name,
    email: data.email,
    role: data.role,
    status: data.status,
    profileImage: data.profileImage,
    createdAt: data.createdAt,
    lastActive: data.lastActive
  }
}

export default function UsersManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const usersPerPage = 10

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const usersRef = collection(db, "users")
      const q = query(usersRef, orderBy("createdAt", "desc"))
      const querySnapshot = await getDocs(q)
      const usersData = querySnapshot.docs.map(mapDocToUser)
      setUsers(usersData)
    } catch (error) {
      console.error("Error fetching users:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleEditUser = (user: User) => {
    setSelectedUser(user)
    setShowEditModal(true)
  }

  const handleAddUser = (newUser: User) => {
    setUsers(prev => [newUser, ...prev])
    setShowAddModal(false)
  }

  const handleDelete = async (userId: string) => {
    try {
      await deleteDoc(doc(db, "users", userId))
      setUsers(users.filter(user => user.id !== userId))
      setShowDeleteModal(false)
    } catch (error) {
      console.error("Error deleting user:", error)
    }
  }

  const handleStatusChange = async (userId: string, newStatus: User["status"]) => {
    try {
      await updateDoc(doc(db, "users", userId), {
        status: newStatus,
        updatedAt: Timestamp.now()
      })
      setUsers(users.map(user => 
        user.id === userId ? { ...user, status: newStatus } : user
      ))
    } catch (error) {
      console.error("Error updating user status:", error)
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesStatus = statusFilter === "all" || user.status === statusFilter
    const matchesRole = roleFilter === "all" || user.role === roleFilter
    return matchesStatus && matchesRole
  })

  const handleExport = async () => {
    try {
      const usersRef = collection(db, "users")
      const querySnapshot = await getDocs(usersRef)
      const usersData = querySnapshot.docs.map(mapDocToUser)

      // Convert to CSV
      const headers = ["ID", "Name", "Email", "Role", "Status", "Created At"]
      const csvContent = [
        headers.join(","),
        ...usersData.map(user => [
          user.id,
          user.name,
          user.email,
          user.role,
          user.status,
          user.createdAt.toDate().toISOString()
        ].join(","))
      ].join("\n")

      // Create and download file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
      const link = document.createElement("a")
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", `users_${new Date().toISOString()}.csv`)
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error("Error exporting users:", error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <UsersIcon className="w-6 h-6 text-[#fe3e00]" />
            Users Management
          </h1>
          <p className="text-white/60">Manage and monitor user accounts</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#fe3e00] text-white rounded-lg hover:bg-[#fe3e00]/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-white/5 border border-white/10 focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] text-white placeholder-white/40"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 px-4 rounded-lg bg-white/5 border border-white/10 focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] text-white"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="banned">Banned</option>
        </select>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-10 px-4 rounded-lg bg-white/5 border border-white/10 focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] text-white"
        >
          <option value="all">All Roles</option>
          <option value="user">User</option>
          <option value="moderator">Moderator</option>
          <option value="admin">Admin</option>
        </select>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#fe3e00] text-white hover:bg-[#fe3e00]/90 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Users
          </button>
          <button
            onClick={() => {/* TODO: Show advanced filters */}}
            className="flex items-center gap-2 px-4 h-10 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white/5 rounded-lg border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-white/60 uppercase tracking-wider">Last Active</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-white/60 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#fe3e00]/10 flex items-center justify-center">
                        {user.profileImage ? (
                          <img src={user.profileImage} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                        ) : (
                          <UsersIcon className="w-4 h-4 text-[#fe3e00]" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-white">{user.name}</div>
                        <div className="text-sm text-white/60">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/10 text-white">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      user.status === "active" ? "bg-green-500/10 text-green-500" :
                      user.status === "suspended" ? "bg-yellow-500/10 text-yellow-500" :
                      "bg-red-500/10 text-red-500"
                    }`}>
                      {user.status === "active" ? <CheckCircle className="w-3 h-3" /> :
                       user.status === "suspended" ? <Ban className="w-3 h-3" /> :
                       <XCircle className="w-3 h-3" />}
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white/60">
                    {user.createdAt?.toDate?.()?.toLocaleDateString() || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white/60">
                    {user.lastActive?.toDate?.()?.toLocaleDateString() || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setSelectedUser(user)
                          setShowEditModal(true)
                        }}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white/60 hover:text-white"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedUser(user)
                          setShowDeleteModal(true)
                        }}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white/60 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white/60 hover:text-white">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 text-[#fe3e00] animate-spin" />
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredUsers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            <UsersIcon className="w-12 h-12 text-white/10" />
            <h3 className="mt-4 text-lg font-medium text-white">No users found</h3>
            <p className="mt-1 text-white/60">Try adjusting your search or filters</p>
          </div>
        )}

        {/* Load More */}
        {hasMore && !loading && (
          <div className="px-6 py-4 border-t border-white/10">
            <button
              onClick={() => fetchUsers()}
              className="w-full py-2 text-white/60 hover:text-white transition-colors"
            >
              Load more users
            </button>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <UserAddModal
          onClose={() => setShowAddModal(false)}
          onAdd={(newUser: User) => {
            setUsers((prevUsers: User[]) => [newUser, ...prevUsers])
            setShowAddModal(false)
          }}
        />
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <UserEditModal
          user={selectedUser}
          onClose={() => setShowEditModal(false)}
          onUpdate={(updatedUser: User) => {
            setUsers((prevUsers: User[]) => 
              prevUsers.map(user => user.id === updatedUser.id ? updatedUser : user)
            )
            setShowEditModal(false)
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-white mb-4">Delete User</h3>
            <p className="text-white/60 mb-6">
              Are you sure you want to delete {selectedUser.name}? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-white/60 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(selectedUser.id)}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}