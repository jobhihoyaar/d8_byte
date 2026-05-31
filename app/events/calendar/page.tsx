"use client"
import { useState } from "react"
import Link from "next/link"
import {
  MdChevronLeft,
  MdChevronRight,
  MdToday,
  MdViewModule,
  MdViewWeek,
  MdViewDay,
  MdAdd,
  MdPublic,
  MdLock,
  MdLocationOn,
  MdPeople,
} from "react-icons/md"

export default function EventsCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 8, 26)) // September 26, 2025
  const [viewMode, setViewMode] = useState<"month" | "week" | "day">("month")

  const events = [
    {
      id: "1",
      title: "Rooftop Mixer",
      date: new Date(2025, 8, 26),
      time: "7:00 PM",
      type: "public" as const,
      location: "Downtown Skyline",
      attendees: 22,
      isHosting: true,
    },
    {
      id: "2",
      title: "Board Games Night",
      date: new Date(2025, 8, 27),
      time: "5:00 PM",
      type: "private" as const,
      location: "Maple Cafe",
      attendees: 9,
      isHosting: true,
    },
    {
      id: "3",
      title: "Sunrise Hike",
      date: new Date(2025, 8, 28),
      time: "5:30 AM",
      type: "public" as const,
      location: "Ridge Trailhead",
      attendees: 15,
      isHosting: false,
    },
    {
      id: "4",
      title: "Coffee & Code",
      date: new Date(2025, 8, 30),
      time: "2:00 PM",
      type: "public" as const,
      location: "Tech Hub",
      attendees: 8,
      isHosting: false,
    },
    {
      id: "5",
      title: "Art Gallery Opening",
      date: new Date(2025, 9, 3),
      time: "6:00 PM",
      type: "private" as const,
      location: "Gallery District",
      attendees: 18,
      isHosting: false,
    },
  ]

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }

    return days
  }

  const getEventsForDate = (date: Date | null) => {
    if (!date) return []
    return events.filter((event) => event.date.toDateString() === date.toDateString())
  }

  const navigateMonth = (direction: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1))
  }

  const isToday = (date: Date | null) => {
    if (!date) return false
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const days = getDaysInMonth(currentDate)

  return (
    <div className="text-white font-body min-h-screen w-screen bg-black p-4 md:p-4 md:pl-12 md:pr-12">
      {/* Top Nav */}
      <nav className="flex flex-row justify-between items-center w-full">
        <Link href="/events">
          <div className="flex flex-row justify-around items-center">
            <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">d8</h6>
            <h6 className="text-white text-2xl md:text-3xl">byte</h6>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/events" className="text-sm opacity-70 hover:opacity-100">
            ← Back to Events
          </Link>
          <button className="relative py-2 px-4 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-white">
            <span className="relative z-10 flex items-center">
              <MdAdd className="w-5 h-5 mr-2" /> Create Event
            </span>
            <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
          </button>
        </div>
      </nav>

      {/* Header */}
      <div className="mt-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">Events Calendar</h1>
          <p className="text-lg opacity-70 mt-2">View your events in calendar format</p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex gap-1 bg-zinc-900/50 p-1 rounded-lg">
          <button
            onClick={() => setViewMode("month")}
            className={`p-2 rounded-md transition ${
              viewMode === "month" ? "bg-[#fe3e00] text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            <MdViewModule className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode("week")}
            className={`p-2 rounded-md transition ${
              viewMode === "week" ? "bg-[#fe3e00] text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            <MdViewWeek className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode("day")}
            className={`p-2 rounded-md transition ${
              viewMode === "day" ? "bg-[#fe3e00] text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            <MdViewDay className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Calendar Controls */}
      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigateMonth(-1)} className="p-2 rounded-md hover:bg-zinc-800">
            <MdChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-2xl font-semibold">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <button onClick={() => navigateMonth(1)} className="p-2 rounded-md hover:bg-zinc-800">
            <MdChevronRight className="w-6 h-6" />
          </button>
        </div>

        <button
          onClick={() => setCurrentDate(new Date())}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-md hover:border-zinc-600"
        >
          <MdToday className="w-4 h-4" />
          Today
        </button>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-6 text-sm opacity-80">
        <div className="flex items-center gap-2">
          <span className="inline-flex w-3 h-3 rounded-full bg-[#fe3e00]" />
          <span>Hosting</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex w-3 h-3 rounded-full bg-blue-500" />
          <span>Attending</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex w-2.5 h-2.5 rounded-full bg-white border border-zinc-600" />
          <span>Public Event</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex w-2.5 h-2.5 rounded-full bg-zinc-600" />
          <span>Private Event</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="mt-6 bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 border-b border-zinc-800">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="p-4 text-center text-sm font-medium opacity-70 border-r border-zinc-800 last:border-r-0"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7">
          {days.map((date, index) => {
            const dayEvents = getEventsForDate(date)
            const isCurrentDay = isToday(date)

            return (
              <div
                key={index}
                className={`min-h-[120px] p-2 border-r border-b border-zinc-800 last:border-r-0 ${
                  date ? "hover:bg-zinc-800/50" : ""
                } ${isCurrentDay ? "bg-[#fe3e00]/10" : ""}`}
              >
                {date && (
                  <>
                    <div className={`text-sm font-medium mb-2 ${isCurrentDay ? "text-[#fe3e00]" : ""}`}>
                      {date.getDate()}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 3).map((event) => (
                        <div
                          key={event.id}
                          className={`text-xs p-1 rounded text-white truncate ${
                            event.isHosting ? "bg-[#fe3e00]" : "bg-blue-600"
                          }`}
                          title={`${event.title} - ${event.time} at ${event.location}`}
                        >
                          <div className="flex items-center gap-1">
                            {event.type === "public" ? (
                              <MdPublic className="w-3 h-3" />
                            ) : (
                              <MdLock className="w-3 h-3" />
                            )}
                            <span className="truncate">{event.title}</span>
                          </div>
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-xs opacity-70 text-center">+{dayEvents.length - 3} more</div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Upcoming Events Sidebar */}
      <div className="mt-8 bg-zinc-900/60 border border-zinc-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Upcoming Events</h3>
        <div className="space-y-4">
          {events.slice(0, 4).map((event) => (
            <div key={event.id} className="flex items-center gap-3 p-3 bg-zinc-800/50 rounded-lg">
              <div className={`w-3 h-3 rounded-full ${event.isHosting ? "bg-[#fe3e00]" : "bg-blue-500"}`} />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium">{event.title}</h4>
                  {event.type === "public" ? (
                    <MdPublic className="w-4 h-4 opacity-70" />
                  ) : (
                    <MdLock className="w-4 h-4 opacity-70" />
                  )}
                </div>
                <div className="text-sm opacity-70 flex items-center gap-4 mt-1">
                  <span>
                    {event.date.toLocaleDateString()} · {event.time}
                  </span>
                  <span className="flex items-center gap-1">
                    <MdLocationOn className="w-3 h-3" />
                    {event.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <MdPeople className="w-3 h-3" />
                    {event.attendees}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
