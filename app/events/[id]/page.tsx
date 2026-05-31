"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Users,
  Share2,
  Lock,
  Globe,
  Star,
  MessageCircle,
  MoreHorizontal,
  ExternalLink,
} from "lucide-react"

export default function EventDetailPage() {
  const [isGoing, setIsGoing] = useState(false)
  const [showAllAttendees, setShowAllAttendees] = useState(false)

  const mockEvent = {
    id: 1,
    title: "Coffee & Code Meetup",
    description:
      "Join fellow developers for an afternoon of coffee, coding, and great conversations. Whether you're a seasoned developer or just starting out, this is a perfect opportunity to connect with like-minded individuals in a relaxed setting.\n\nWe'll have:\n• Great coffee and snacks\n• Casual coding sessions\n• Tech discussions\n• Networking opportunities\n\nBring your laptop and your favorite project to work on!",
    location: "Downtown Coffee House",
    address: "123 Main Street, Downtown",
    date: "December 15, 2024",
    time: "2:00 PM - 5:00 PM",
    attendees: 12,
    maxAttendees: 20,
    isPublic: true,
    host: {
      name: "Sarah Chen",
      avatar: "/woman-developer.png",
      bio: "Full-stack developer & coffee enthusiast",
    },
    images: ["/placeholder-8z215.png", "/developers-working-laptops.jpg", "/coffee-and-code-setup.jpg"],
  }

  const mockAttendees = [
    { name: "Alex Johnson", avatar: "/developer-man.png", going: true },
    { name: "Maria Garcia", avatar: "/developer-woman.png", going: true },
    { name: "David Kim", avatar: "/developer-asian-man.jpg", going: true },
    { name: "Emma Wilson", avatar: "/developer-woman-blonde.jpg", going: true },
    { name: "James Brown", avatar: "/developer-black-man.jpg", going: true },
    { name: "Lisa Zhang", avatar: "/developer-asian-woman.jpg", going: true },
    { name: "Mike Rodriguez", avatar: "/developer-latino-man.jpg", going: true },
    { name: "Sophie Taylor", avatar: "/developer-woman-red-hair.jpg", going: true },
  ]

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

      <div className="max-w-6xl mx-auto px-4 md:px-12 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero Image */}
            <div className="relative aspect-video rounded-xl overflow-hidden">
              <img
                src={mockEvent.images[0] || "/placeholder.svg"}
                alt={mockEvent.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                {mockEvent.isPublic ? (
                  <Badge className="bg-green-600 text-white">
                    <Globe className="w-3 h-3 mr-1" />
                    Public Event
                  </Badge>
                ) : (
                  <Badge className="bg-blue-600 text-white">
                    <Lock className="w-3 h-3 mr-1" />
                    Private Event
                  </Badge>
                )}
              </div>
              <div className="absolute top-4 right-4 flex gap-2">
                <Button size="sm" variant="secondary" className="bg-black/50 text-white border-0 hover:bg-black/70">
                  <Share2 className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="secondary" className="bg-black/50 text-white border-0 hover:bg-black/70">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Event Info */}
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-4">{mockEvent.title}</h1>

              <div className="flex flex-wrap gap-4 mb-6 text-gray-300">
                <div className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2 text-[#fe3e00]" />
                  <span>{mockEvent.date}</span>
                </div>
                <div className="flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-[#fe3e00]" />
                  <span>{mockEvent.location}</span>
                </div>
                <div className="flex items-center">
                  <Users className="w-5 h-5 mr-2 text-[#fe3e00]" />
                  <span>
                    {mockEvent.attendees}/{mockEvent.maxAttendees} attending
                  </span>
                </div>
              </div>

              {/* Host Info */}
              <Card className="bg-gray-900 border-gray-700 p-4 mb-6">
                <div className="flex items-center gap-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={mockEvent.host.avatar || "/placeholder.svg"} />
                    <AvatarFallback>SC</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-semibold">Hosted by {mockEvent.host.name}</h3>
                    <p className="text-sm text-gray-400">{mockEvent.host.bio}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-gray-700 text-white hover:bg-gray-800 bg-transparent"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message
                  </Button>
                </div>
              </Card>

              {/* Description */}
              <div className="prose prose-invert max-w-none">
                <h2 className="text-xl font-semibold mb-3">About this event</h2>
                <div className="text-gray-300 whitespace-pre-line leading-relaxed">{mockEvent.description}</div>
              </div>

              {/* Additional Photos */}
              {mockEvent.images.length > 1 && (
                <div className="mt-8">
                  <h2 className="text-xl font-semibold mb-4">Event Photos</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {mockEvent.images.slice(1).map((image, index) => (
                      <div key={index} className="aspect-video rounded-lg overflow-hidden">
                        <img
                          src={image || "/placeholder.svg"}
                          alt={`Event photo ${index + 2}`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Action Card */}
            <Card className="bg-gray-900 border-gray-700 p-6 sticky top-4">
              <div className="text-center mb-6">
                <div className="text-2xl font-bold mb-1">{mockEvent.time}</div>
                <div className="text-gray-400">{mockEvent.date}</div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center text-sm">
                  <MapPin className="w-4 h-4 mr-2 text-[#fe3e00]" />
                  <div>
                    <div className="font-medium">{mockEvent.location}</div>
                    <div className="text-gray-400">{mockEvent.address}</div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full border-gray-700 text-white hover:bg-gray-800 bg-transparent"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View on Map
                </Button>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={() => setIsGoing(!isGoing)}
                  className={`w-full py-3 ${
                    isGoing
                      ? "bg-gray-700 text-white hover:bg-gray-600"
                      : "bg-[#fe3e00] hover:bg-[#fe3e00]/80 text-white"
                  }`}
                >
                  {isGoing ? (
                    <>
                      <Star className="w-4 h-4 mr-2" />
                      You're Going!
                    </>
                  ) : (
                    "Join Event"
                  )}
                </Button>

                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  <Calendar className="w-4 h-4 mr-2" />
                  Add to Calendar
                </Button>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-700">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">{mockEvent.attendees} people going</span>
                  <span className="text-xs text-gray-400">
                    {mockEvent.maxAttendees - mockEvent.attendees} spots left
                  </span>
                </div>

                <div className="w-full bg-gray-700 rounded-full h-2 mb-4">
                  <div
                    className="bg-[#fe3e00] h-2 rounded-full transition-all"
                    style={{ width: `${(mockEvent.attendees / mockEvent.maxAttendees) * 100}%` }}
                  ></div>
                </div>

                <div className="space-y-3">
                  <div className="flex -space-x-2">
                    {mockAttendees.slice(0, showAllAttendees ? mockAttendees.length : 6).map((attendee, index) => (
                      <Avatar key={index} className="w-8 h-8 border-2 border-gray-900">
                        <AvatarImage src={attendee.avatar || "/placeholder.svg"} />
                        <AvatarFallback>
                          {attendee.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {!showAllAttendees && mockAttendees.length > 6 && (
                      <div className="w-8 h-8 bg-gray-700 rounded-full border-2 border-gray-900 flex items-center justify-center text-xs">
                        +{mockAttendees.length - 6}
                      </div>
                    )}
                  </div>

                  {mockAttendees.length > 6 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAllAttendees(!showAllAttendees)}
                      className="text-[#fe3e00] hover:bg-gray-800 p-0 h-auto"
                    >
                      {showAllAttendees ? "Show less" : `See all ${mockAttendees.length} attendees`}
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
