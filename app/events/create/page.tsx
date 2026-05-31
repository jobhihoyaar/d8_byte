"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowLeft, MapPin, Calendar, Users, Camera, Lock, Globe, Eye, EyeOff, X } from "lucide-react"

export default function CreateEventPage() {
  const [eventType, setEventType] = useState("private")
  const [showAttendees, setShowAttendees] = useState(true)
  const [attendeeVisibility, setAttendeeVisibility] = useState("going-only")
  const [profileEventVisibility, setProfileEventVisibility] = useState("linked")
  const [photos, setPhotos] = useState([])

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      {/* Navigation */}
      <nav className="flex flex-row justify-between items-center w-full p-4 md:p-4 md:pl-12 md:pr-12 border-b border-gray-800">
        <Link href="/events">
          <Button variant="ghost" className="text-white hover:bg-gray-800">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Events
          </Button>
        </Link>
        <Link href="/">
          <div className="flex flex-row justify-around items-center">
            <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">d8</h6>
            <h6 className="text-white text-2xl md:text-3xl">byte</h6>
          </div>
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto px-4 md:px-12 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Create <span className="text-[#fe3e00]">Event</span>
          </h1>
          <p className="text-lg opacity-60">Bring your community together with a memorable event.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card className="bg-gray-900 border-gray-700 p-6">
              <h2 className="text-xl font-semibold mb-4">Event Details</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Event Title</label>
                  <input
                    type="text"
                    placeholder="Give your event a catchy title..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-[#fe3e00] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    rows={4}
                    placeholder="Tell people what your event is about..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-[#fe3e00] focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Date</label>
                    <input
                      type="date"
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-[#fe3e00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Time</label>
                    <input
                      type="time"
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-[#fe3e00] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Where will your event take place?"
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:border-[#fe3e00] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Maximum Attendees</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="number"
                      placeholder="How many people can attend?"
                      min="1"
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:border-[#fe3e00] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Photos */}
            <Card className="bg-gray-900 border-gray-700 p-6">
              <h2 className="text-xl font-semibold mb-4">Event Photos</h2>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                {photos.map((photo, index) => (
                  <div key={index} className="relative aspect-square bg-gray-800 rounded-lg overflow-hidden">
                    <img
                      src={photo || "/placeholder.svg"}
                      alt={`Event photo ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                <button className="aspect-square bg-gray-800 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center hover:border-[#fe3e00] transition-colors">
                  <Camera className="w-6 h-6 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-400">Add Photo</span>
                </button>
              </div>

              <p className="text-sm text-gray-400">
                Add photos to make your event more appealing. First photo will be the cover image.
              </p>
            </Card>

            {/* Google Calendar Integration */}
            <Card className="bg-gray-900 border-gray-700 p-6">
              <h2 className="text-xl font-semibold mb-4">Calendar Integration</h2>

              <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium">Google Calendar</p>
                    <p className="text-sm text-gray-400">Sync with your Google Calendar</p>
                  </div>
                </div>
                <Button className="bg-[#fe3e00] hover:bg-[#fe3e00]/80 text-white">Connect</Button>
              </div>
            </Card>
          </div>

          {/* Settings Sidebar */}
          <div className="space-y-6">
            {/* Event Type */}
            <Card className="bg-gray-900 border-gray-700 p-6">
              <h2 className="text-xl font-semibold mb-4">Event Type</h2>

              <div className="space-y-3">
                <div
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                    eventType === "private"
                      ? "border-[#fe3e00] bg-[#fe3e00]/10"
                      : "border-gray-700 hover:border-gray-600"
                  }`}
                  onClick={() => setEventType("private")}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Lock className="w-5 h-5 text-blue-400" />
                    <span className="font-medium">Private Event</span>
                    <Badge className="bg-blue-600 text-white text-xs">Free</Badge>
                  </div>
                  <p className="text-sm text-gray-400">Only people you invite can see and join this event.</p>
                </div>

                <div
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                    eventType === "public"
                      ? "border-[#fe3e00] bg-[#fe3e00]/10"
                      : "border-gray-700 hover:border-gray-600"
                  }`}
                  onClick={() => setEventType("public")}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Globe className="w-5 h-5 text-green-400" />
                    <span className="font-medium">Public Event</span>
                    <Badge className="bg-[#fe3e00] text-white text-xs">Premium</Badge>
                  </div>
                  <p className="text-sm text-gray-400">Anyone in your area can discover and join this event.</p>
                </div>
              </div>
            </Card>

            {/* Privacy Settings */}
            <Card className="bg-gray-900 border-gray-700 p-6">
              <h2 className="text-xl font-semibold mb-4">Privacy Settings</h2>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium">Show Attendee List</label>
                    <button
                      onClick={() => setShowAttendees(!showAttendees)}
                      className={`p-1 rounded ${showAttendees ? "text-[#fe3e00]" : "text-gray-400"}`}
                    >
                      {showAttendees ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mb-3">Allow people to see who else is attending</p>

                  {showAttendees && (
                    <select
                      value={attendeeVisibility}
                      onChange={(e) => setAttendeeVisibility(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                    >
                      <option value="everyone">Everyone can see attendees</option>
                      <option value="going-only">Only people going can see attendees</option>
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Who can see you're attending events</label>
                  <select
                    value={profileEventVisibility}
                    onChange={(e) => setProfileEventVisibility(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    <option value="anyone">Anyone</option>
                    <option value="linked">Connected people only</option>
                  </select>
                  <p className="text-xs text-gray-400 mt-1">This affects your profile's event visibility</p>
                </div>
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button className="w-full bg-[#fe3e00] hover:bg-[#fe3e00]/80 text-white py-3">Create Event</Button>
              <Button variant="outline" className="w-full border-gray-700 text-white hover:bg-gray-800 bg-transparent">
                Save as Draft
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
