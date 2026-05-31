"use client"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  MdArrowBack,
  MdPeople,
  MdLocationOn,
  MdCalendarToday,
  MdMessage,
  MdMoreVert,
  MdBlock,
  MdFlag,
  MdCheckCircle,
  MdCancel,
  MdSearch,
  MdFilterList,
} from "react-icons/md"

export default function EventAttendeesPage() {
  const [activeTab, setActiveTab] = useState("going")
  const [showMenu, setShowMenu] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  const attendees = {
    going: [
      {
        id: "1",
        name: "Alex Chen",
        username: "@alexc",
        avatar:
          "https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA",
        joinedAt: "2 days ago",
        isConnected: true,
        mutualConnections: 5,
      },
      {
        id: "2",
        name: "Sarah Kim",
        username: "@sarahk",
        avatar:
          "https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA",
        joinedAt: "1 day ago",
        isConnected: false,
        mutualConnections: 2,
      },
      {
        id: "3",
        name: "Marcus Johnson",
        username: "@marcusj",
        avatar:
          "https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA",
        joinedAt: "3 hours ago",
        isConnected: true,
        mutualConnections: 8,
      },
    ],
    maybe: [
      {
        id: "4",
        name: "Emma Wilson",
        username: "@emmaw",
        avatar:
          "https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA",
        joinedAt: "5 hours ago",
        isConnected: false,
        mutualConnections: 1,
      },
      {
        id: "5",
        name: "David Park",
        username: "@davidp",
        avatar:
          "https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA",
        joinedAt: "1 day ago",
        isConnected: true,
        mutualConnections: 3,
      },
    ],
  }

  const currentAttendees = attendees[activeTab as keyof typeof attendees]

  return (
    <div className="text-white font-body min-h-screen w-screen bg-black p-4 md:p-4 md:pl-12 md:pr-12">
      {/* Top Nav */}
      <nav className="flex flex-row justify-between items-center w-full">
        <Link href="/events/my-events">
          <div className="flex flex-row justify-around items-center">
            <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">d8</h6>
            <h6 className="text-white text-2xl md:text-3xl">byte</h6>
          </div>
        </Link>
        <Link href="/events/my-events" className="flex items-center gap-2 text-sm opacity-70 hover:opacity-100">
          <MdArrowBack /> Back to My Events
        </Link>
      </nav>

      {/* Event Header */}
      <div className="mt-8 bg-zinc-900/60 border border-zinc-800 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="relative w-20 h-20 rounded-lg overflow-hidden">
            <Image
              src="https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA"
              alt="Rooftop Mixer"
              fill
              className="object-cover"
            />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Rooftop Mixer</h1>
            <div className="mt-2 flex items-center gap-4 text-sm opacity-80">
              <div className="flex items-center gap-1">
                <MdCalendarToday /> Fri, Sep 26 · 7:00 PM
              </div>
              <div className="flex items-center gap-1">
                <MdLocationOn /> Downtown Skyline, BLK 9
              </div>
              <div className="flex items-center gap-1">
                <MdPeople /> 22/40 capacity
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mt-6 flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <MdSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search attendees..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-md pl-10 pr-4 py-2 focus:outline-none focus:border-zinc-600"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-md hover:border-zinc-600">
          <MdFilterList className="w-4 h-4" />
          Filter
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-1 bg-zinc-900/50 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab("going")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition ${
            activeTab === "going" ? "bg-[#fe3e00] text-white" : "text-zinc-400 hover:text-white"
          }`}
        >
          Going ({attendees.going.length})
        </button>
        <button
          onClick={() => setActiveTab("maybe")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition ${
            activeTab === "maybe" ? "bg-[#fe3e00] text-white" : "text-zinc-400 hover:text-white"
          }`}
        >
          Maybe ({attendees.maybe.length})
        </button>
      </div>

      {/* Attendees List */}
      <div className="mt-6 space-y-4">
        {currentAttendees.map((attendee) => (
          <div
            key={attendee.id}
            className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative w-12 h-12 rounded-full overflow-hidden">
                  <Image
                    src={attendee.avatar || "/placeholder.svg"}
                    alt={attendee.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{attendee.name}</h3>
                    {attendee.isConnected && (
                      <span className="px-2 py-0.5 text-xs bg-[#fe3e00] text-white rounded-md">Connected</span>
                    )}
                  </div>
                  <p className="text-sm opacity-70">{attendee.username}</p>
                  <div className="flex items-center gap-4 text-xs opacity-60 mt-1">
                    <span>Joined {attendee.joinedAt}</span>
                    <span>{attendee.mutualConnections} mutual connections</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-md hover:bg-zinc-800 text-[#fe3e00]">
                  <MdMessage className="w-5 h-5" />
                </button>
                <div className="relative">
                  <button
                    onClick={() => setShowMenu(showMenu === attendee.id ? null : attendee.id)}
                    className="p-2 rounded-md hover:bg-zinc-800"
                  >
                    <MdMoreVert className="w-5 h-5" />
                  </button>
                  {showMenu === attendee.id && (
                    <div className="absolute right-0 top-10 bg-zinc-900 border border-zinc-700 rounded-md py-2 w-48 z-10">
                      <button className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-800 flex items-center gap-2">
                        <MdMessage className="w-4 h-4" /> Send Message
                      </button>
                      {!attendee.isConnected && (
                        <button className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-800 flex items-center gap-2">
                          <MdCheckCircle className="w-4 h-4" /> Send Connection
                        </button>
                      )}
                      <hr className="border-zinc-700 my-1" />
                      <button className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-800 flex items-center gap-2 text-yellow-400">
                        <MdFlag className="w-4 h-4" /> Report User
                      </button>
                      <button className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-800 flex items-center gap-2 text-red-400">
                        <MdBlock className="w-4 h-4" /> Block User
                      </button>
                      <button className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-800 flex items-center gap-2 text-red-400">
                        <MdCancel className="w-4 h-4" /> Remove from Event
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Stats Footer */}
      <div className="mt-8 bg-zinc-900/60 border border-zinc-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Event Stats</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-[#fe3e00]">{attendees.going.length}</div>
            <div className="text-sm opacity-70">Going</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-yellow-500">{attendees.maybe.length}</div>
            <div className="text-sm opacity-70">Maybe</div>
          </div>
          <div>
            <div className="text-2xl font-bold">156</div>
            <div className="text-sm opacity-70">Views</div>
          </div>
          <div>
            <div className="text-2xl font-bold">18</div>
            <div className="text-sm opacity-70">Spots Left</div>
          </div>
        </div>
      </div>
    </div>
  )
}
