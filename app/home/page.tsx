"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import NavbarPage from "@/components/NavbarPage"
import ProfileCard from "@/components/ProfileCard"
import ProfileCardUsers from "@/components/ProfileCardUsers"
import { Plus, X } from "lucide-react"
import { AiBots } from "@/lib/aiBots"
import { onAuthStateChanged } from "firebase/auth"
import { auth, db } from "@/lib/firebaseConfig"
import { collection, getDocs, doc, getDoc } from "firebase/firestore"
import Link from "next/link";

interface Profile {
  id: string
  name: string
  image: string
  avatar: string
  bio: string
}

const Page: React.FC = () => {
  const router = useRouter()
  const [users, setUsers] = useState<Profile[]>([])
  const [expandedBox, setExpandedBox] = useState<number | null>(null)
  const [shortcuts, setShortcuts] = useState<number[]>([])
  const [boxes, setBoxes] = useState([
    { id: 0, title: "AI Bots", description: "Chat with our AI companions", content: "bots", expanded: false },
    { id: 1, title: "Real Users", description: "Connect with real people", content: "users", expanded: false },
    { id: 2, title: "Your Profile", description: "Manage your profile settings", content: "profile", expanded: false },
    { id: 3, title: "Coming Soon", description: "Exciting new features on the way", content: "features", expanded: false },
    { id: 4, title: "FAQs", description: "Get answers to common questions", content: "faqs", expanded: false },
    { id: 5, title: "Announcements", description: "Latest updates and news", content: "announcements", expanded: false },
    { id: 6, title: "Review Profiles", description: "Give feedback on community member profiles", content: "community-profile-feedback", expanded: false },
    { id: 7, title: "Events", description: "Create and join events, meet new people", content: "events", expanded: false }
  ])


  useEffect(() => {
    const fetchUsers = async () => {
      try {
        onAuthStateChanged(auth, async (currentUser) => {
          if (!currentUser) return

          const currentUserDoc = await getDoc(doc(db, "users", currentUser.uid))
          const currentUserData = currentUserDoc.data()

          const querySnapshot = await getDocs(collection(db, "users"))
          const allUsers = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Profile[]

          const filteredUsers = allUsers.filter((user) => {
            if (user.id === currentUser.uid) return false
            const blocked = currentUserData?.blocked || {}
            const blockedBy = currentUserData?.blockedBy || {}
            return !blocked[user.id] && !blockedBy[user.id]
          })

          setUsers(filteredUsers)
        })
      } catch (error) {
        console.error("Error fetching users:", error)
      }
    }

    fetchUsers()
    const storedShortcuts = localStorage.getItem("shortcuts")
    if (storedShortcuts) setShortcuts(JSON.parse(storedShortcuts))
  }, [])

  const toggleBox = (id: number) => {
    setBoxes(boxes.map((box) => (box.id === id ? { ...box, expanded: !box.expanded } : { ...box, expanded: false })))
    setExpandedBox((prev) => (prev === id ? null : id))
  }

  const navigateTo = (path: string) => {
    router.push(path)
  }

  const toggleShortcut = (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    let updated
    if (shortcuts.includes(id)) {
      updated = shortcuts.filter((i) => i !== id)
    } else {
      updated = [...shortcuts, id]
    }
    setShortcuts(updated)
    localStorage.setItem("shortcuts", JSON.stringify(updated))
  }

  const faqs = [
    {
      question: "How do I start chatting with AI bots?",
      answer: "Simply click on any AI bot profile to start a conversation.",
    },
    {
      question: "Can I block other users?",
      answer: "Yes, you can block users from their profile options.",
    },
    {
      question: "How do I update my profile?",
      answer: "Go to your profile section to edit your information.",
    },
  ]

  return (
      <div className="bg-gradient-to-br from-black via-gray-900 to-black font-body min-h-screen text-white relative overflow-hidden">
        {/* Background glassmorphism elements */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#fe3e00]/10 via-transparent to-[#ff6b00]/10"></div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-[#fe3e00]/20 to-[#ff6b00]/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-l from-[#ff6b00]/15 to-[#fe3e00]/15 rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <NavbarPage />

          <div className="p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 min-h-[calc(100vh-120px)]">
            {boxes.map((box) => (
                <div
                    key={box.id}
                    className={`group relative backdrop-blur-xl bg-gradient-to-br from-white/10 via-white/5 to-transparent border border-white/20 rounded-2xl p-8 cursor-pointer transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-[#fe3e00]/20 min-h-[200px] ${box.expanded ? "md:col-span-2 xl:col-span-3" : ""}`}
                    onClick={() => toggleBox(box.id)}
                    style={{
                      background:
                          "linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 50%, rgba(254, 62, 0, 0.1) 100%)",
                      backdropFilter: "blur(20px)",
                      WebkitBackdropFilter: "blur(20px)",
                    }}
                >
                  {/* Mirror effect overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>

                  {/* Reflection effect */}
                  <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/5 to-white/10 rounded-2xl"></div>

                  <div className="relative z-10 flex justify-between items-center">
                    <div>
                      <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                        {box.title}
                      </h3>
                      <p className="text-sm opacity-80 text-gray-300 mt-1">{box.description}</p>
                    </div>
                    <button
                        className="p-2 rounded-full backdrop-blur-sm bg-white/10 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-110"
                        onClick={(e) => toggleShortcut(box.id, e)}
                        title={shortcuts.includes(box.id) ? "Remove from shortcuts" : "Add to shortcuts"}
                    >
                      {shortcuts.includes(box.id) ? (
                          <X size={20} className="text-[#fe3e00]" />
                      ) : (
                          <Plus size={20} className="text-white" />
                      )}
                    </button>
                  </div>

                  {box.expanded && (
                      <div className="mt-6 relative z-10">
                        {box.content === "bots" && (
                            <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
                              {AiBots.map((bot, index) => (
                                  <div key={index} className="flex-shrink-0 w-[300px]">
                                    <ProfileCard profile={bot} />
                                  </div>
                              ))}
                            </div>
                        )}
                        {box.content === "users" && (
                            <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
                              {users.map((user) => (
                                  <div key={user.id} className="flex-shrink-0 w-[300px]">
                                    <ProfileCardUsers profile={user} />
                                  </div>
                              ))}
                            </div>
                        )}
                        {box.content === "profile" && (
                            <div className="p-6 backdrop-blur-sm bg-black/20 border border-white/10 rounded-xl">
                              <h4 className="text-xl font-semibold mb-6 bg-gradient-to-r from-[#fe3e00] to-[#ff6b00] bg-clip-text text-transparent">
                                Profile Management
                              </h4>
                              <button
                                  onClick={() => navigateTo("/profile")}
                                  className="bg-gradient-to-r from-[#fe3e00] to-[#ff6b00] text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg hover:shadow-[#fe3e00]/30 transition-all duration-300 hover:scale-105"
                              >
                                Go to Profile Settings
                              </button>
                              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="backdrop-blur-sm bg-white/5 border border-white/10 p-4 rounded-xl">
                                  <h5 className="font-medium text-white">Account Status</h5>
                                  <p className="text-sm opacity-80 text-gray-300">Basic Member</p>
                                </div>
                                <div className="backdrop-blur-sm bg-white/5 border border-white/10 p-4 rounded-xl">
                                  <h5 className="font-medium text-white">Upgrade Options</h5>
                                  <p className="text-sm opacity-80 text-gray-300">View premium features</p>
                                </div>
                              </div>
                            </div>
                        )}
                        {box.content === "features" && (
                            <div className="p-6 backdrop-blur-sm bg-black/20 border border-white/10 rounded-xl">
                              <h4 className="text-xl font-semibold mb-6 bg-gradient-to-r from-[#fe3e00] to-[#ff6b00] bg-clip-text text-transparent">
                                Coming Soon
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="backdrop-blur-sm bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-all duration-300">
                                  <h5 className="font-medium text-white">Video Chat</h5>
                                  <p className="text-sm opacity-80 text-gray-300">Coming next month</p>
                                </div>
                                <div className="backdrop-blur-sm bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-all duration-300">
                                  <h5 className="font-medium text-white">Group Chats</h5>
                                  <p className="text-sm opacity-80 text-gray-300">In development</p>
                                </div>
                                <div className="backdrop-blur-sm bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-all duration-300">
                                  <h5 className="font-medium text-white">AI Personality Customization</h5>
                                  <p className="text-sm opacity-80 text-gray-300">Coming soon</p>
                                </div>
                                <div className="backdrop-blur-sm bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-all duration-300">
                                  <h5 className="font-medium text-white">Virtual Gifts</h5>
                                  <p className="text-sm opacity-80 text-gray-300">Planned for Q3</p>
                                </div>
                              </div>
                            </div>
                        )}
                        {box.content === "faqs" && (
                            <div className="p-6 backdrop-blur-sm bg-black/20 border border-white/10 rounded-xl">
                              <h4 className="text-xl font-semibold mb-6 bg-gradient-to-r from-[#fe3e00] to-[#ff6b00] bg-clip-text text-transparent">
                                Frequently Asked Questions
                              </h4>
                              <div className="space-y-4">
                                {faqs.map((faq, index) => (
                                    <div
                                        key={index}
                                        className="backdrop-blur-sm bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-all duration-300"
                                    >
                                      <h5 className="font-medium text-white">{faq.question}</h5>
                                      <p className="text-sm opacity-80 text-gray-300 mt-2">{faq.answer}</p>
                                    </div>
                                ))}
                              </div>
                            </div>
                        )}
                        {box.content === "announcements" && (
                            <div className="p-6 backdrop-blur-sm bg-black/20 border border-white/10 rounded-xl">
                              <h4 className="text-xl font-semibold mb-6 bg-gradient-to-r from-[#fe3e00] to-[#ff6b00] bg-clip-text text-transparent">
                                Latest Announcements
                              </h4>
                              <div className="space-y-4">
                                <div className="backdrop-blur-sm bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-all duration-300">
                                  <div className="flex justify-between items-start mb-2">
                                    <h5 className="font-medium text-white">New AI Bot Released!</h5>
                                    <span className="text-xs text-[#fe3e00] bg-[#fe3e00]/20 px-2 py-1 rounded-full">New</span>
                                  </div>
                                  <p className="text-sm opacity-80 text-gray-300">
                                    Meet our latest AI companion with enhanced conversation abilities.
                                  </p>
                                  <p className="text-xs text-gray-400 mt-2">2 hours ago</p>
                                </div>
                                <div className="backdrop-blur-sm bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-all duration-300">
                                  <div className="flex justify-between items-start mb-2">
                                    <h5 className="font-medium text-white">Platform Maintenance</h5>
                                    <span className="text-xs text-yellow-500 bg-yellow-500/20 px-2 py-1 rounded-full">
                              Info
                            </span>
                                  </div>
                                  <p className="text-sm opacity-80 text-gray-300">
                                    Scheduled maintenance on Sunday 2 AM - 4 AM EST.
                                  </p>
                                  <p className="text-xs text-gray-400 mt-2">1 day ago</p>
                                </div>
                                <div className="backdrop-blur-sm bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-all duration-300">
                                  <div className="flex justify-between items-start mb-2">
                                    <h5 className="font-medium text-white">Premium Features Update</h5>
                                    <span className="text-xs text-green-500 bg-green-500/20 px-2 py-1 rounded-full">
                              Update
                            </span>
                                  </div>
                                  <p className="text-sm opacity-80 text-gray-300">
                                    New premium features now available for subscribers.
                                  </p>
                                  <p className="text-xs text-gray-400 mt-2">3 days ago</p>
                                </div>
                              </div>
                            </div>
                        )}
                        {box.content === "community-profile-feedback" && (
                            <Link href="/community-profile-feedback">
                              <div className="p-6 backdrop-blur-sm bg-black/20 border border-white/10 rounded-xl cursor-pointer hover:bg-black/30 transition-all">
                                <h4 className="text-xl font-semibold mb-6 bg-gradient-to-r from-[#fe3e00] to-[#ff6b00] bg-clip-text text-transparent">
                                  Review Community Profiles
                                </h4>
                                <p className="text-gray-300 opacity-80">
                                  Give feedback on member profiles and help improve our community.
                                </p>
                              </div>
                            </Link>
                        )}

                        {box.content === "events" && (
                          <Link href="/events">
                            <div className="p-6 backdrop-blur-sm bg-black/20 border border-white/10 rounded-xl cursor-pointer hover:bg-black/30 transition-all">
                              <h4 className="text-xl font-semibold mb-6 bg-gradient-to-r from-[#00b4ff] to-[#00ff99] bg-clip-text text-transparent">
                                Events
                              </h4>
                              <p className="text-gray-300 opacity-80">
                                Create and join events, meet new people, and connect with the community.
                              </p>
                            </div>
                          </Link>
                        )}


                      </div>
                  )}
                </div>
            ))}
          </div>

          {/* Enhanced Shortcuts Bar with Glassmorphism */}
          {shortcuts.length > 0 && (
              <div className="fixed bottom-0 left-0 right-0 backdrop-blur-2xl bg-black/30 border-t border-white/20 p-4">
                <div className="container mx-auto flex justify-center items-center gap-6 overflow-x-auto scrollbar-hide">
                  <button
                      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                      className="flex-shrink-0 backdrop-blur-sm bg-gradient-to-r from-[#fe3e00] to-[#ff6b00] px-8 py-3 rounded-2xl font-semibold text-lg text-white border border-white/20 hover:shadow-lg hover:shadow-[#fe3e00]/30 transition-all duration-300 hover:scale-105 relative overflow-hidden group"
                  >
                    {/* Mirror effect for Home button */}
                    <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <span className="relative z-10">Home</span>
                  </button>
                  {shortcuts.map((id) => {
                    const box = boxes.find((b) => b.id === id)
                    if (!box) return null
                    return (
                        <button
                            key={id}
                            onClick={() => toggleBox(id)}
                            className={`flex-shrink-0 backdrop-blur-sm px-8 py-3 rounded-2xl font-semibold text-lg border border-white/20 transition-all duration-300 hover:scale-105 relative overflow-hidden group ${
                                box.title === "Real Users"
                                    ? "bg-gradient-to-r from-[#fe3e00] to-[#ff6b00] text-white hover:shadow-lg hover:shadow-[#fe3e00]/30"
                                    : "bg-white/10 text-white hover:bg-white/20"
                            }`}
                        >
                          {/* Mirror effect */}
                          <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          <span className="relative z-10">{box.title === "Real Users" ? "Users" : box.title}</span>
                        </button>
                    )
                  })}
                </div>
              </div>
          )}
        </div>
      </div>
  )
}

export default Page
