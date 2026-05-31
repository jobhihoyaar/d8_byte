"use client"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  MdAdd,
  MdCalendarToday,
  MdPublic,
  MdLock,
  MdPeople,
  MdLocationOn,
  MdChevronRight,
  MdClose,
  MdImage,
  MdCheckCircle,
} from "react-icons/md"

export default function EventsScreenshotPage() {
  const [openCreate, setOpenCreate] = useState(false)
  const [openDetail, setOpenDetail] = useState(false)

  // Static sample cards
  const events = [
    {
      id: "1",
      title: "Rooftop Mixer",
      host: "Casey",
      type: "public" as const,
      max: 40,
      going: 22,
      distanceKm: 3.2,
      when: "Fri, Sep 26 · 7:00 PM",
      where: "Downtown Skyline, BLK 9",
      cover:
        "https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA",
      showAttendees: true,
    },
    {
      id: "2",
      title: "Board Games Night",
      host: "Devon",
      type: "private" as const,
      max: 10,
      going: 9,
      distanceKm: 1.1,
      when: "Sat, Sep 27 · 5:00 PM",
      where: "Maple Cafe, 2F",
      cover:
        "https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA",
      showAttendees: false,
    },
    {
      id: "3",
      title: "Sunrise Hike",
      host: "Aria",
      type: "public" as const,
      max: 15,
      going: 15,
      distanceKm: 8.6,
      when: "Sun, Sep 28 · 5:30 AM",
      where: "Ridge Trailhead",
      cover:
        "https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA",
      showAttendees: true,
    },
    {
      id: "4",
      title: "Tech Talk",
      host: "John",
      type: "public" as const,
      max: 50,
      going: 30,
      distanceKm: 2.5,
      when: "Mon, Sep 29 · 2:00 PM",
      where: "Tech Hub, 3F",
      cover:
        "https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA",
      showAttendees: true,
    },
    {
      id: "5",
      title: "Art Exhibition",
      host: "Emily",
      type: "private" as const,
      max: 20,
      going: 18,
      distanceKm: 4.0,
      when: "Tue, Sep 30 · 6:00 PM",
      where: "Gallery Space, 1F",
      cover:
        "https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA",
      showAttendees: false,
    },
    {
      id: "6",
      title: "Cooking Class",
      host: "Sarah",
      type: "public" as const,
      max: 30,
      going: 25,
      distanceKm: 5.5,
      when: "Wed, Oct 1 · 10:00 AM",
      where: "Community Kitchen, 2F",
      cover:
        "https://d2u4q3iydaupsp.cloudfront.net/OYyIb6NmcmPzGQfk0lWos3Lhz20azWexJdrPWn01xWhzSXIZDi3WRbi6EgclSIjgdyY3AD1lqHMYnvdIF53rpPTqBGo58HPyflR3jrRYPyuyY6t1MoNjxGwcczIzdMVA",
      showAttendees: true,
    },
  ]

  return (
    <div className="text-white font-body min-h-screen w-screen bg-black p-4 md:p-4 md:pl-12 md:pr-12">
      {/* Top Nav (matches your home) */}
      <nav className="flex flex-row justify-between items-center w-full">
        <Link href={"/"}>
          <div className="flex flex-row justify-around items-center">
            <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">d8</h6>
            <h6 className="text-white text-2xl md:text-3xl">byte</h6>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <button
            className="relative py-2 px-4 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-white"
            onClick={() => setOpenCreate(true)}
          >
            <span className="relative z-10 flex items-center">
              <MdAdd className="w-5 h-5 mr-2" /> Create Event
            </span>
            <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
          </button>

          <button
            className="relative bg-[#fe3e00] py-2 px-4 font-medium text-white border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-[#fe3e00] hover:border-white"
            onClick={() => {}}
          >
            <span className="relative z-10 flex items-center">
              <MdCalendarToday className="w-5 h-5 mr-2" />
              Connect Google Calendar
            </span>
            <span className="absolute inset-0 bg-white scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div className="w-full mt-6 bg-[url('/bg.webp')] bg-cover bg-center bg-no-repeat relative overflow-hidden rounded-xl">
        <div
          className="absolute inset-0 bg-[url('/bg.webp')] bg-cover bg-center bg-no-repeat"
          style={{ filter: "blur(5px)" }}
        ></div>
        <div className="relative z-10 p-8 md:p-12">
          <h1 className="text-4xl md:text-5xl font-heading font-bold leading-tight">
            Host Events. Find Your <span className="text-[#fe3e00]">Crew</span>.
          </h1>
          <p className="text-lg opacity-70 max-w-2xl mt-4">
            Create private events for connections, or open them up on paid plans to reach people nearby. Set capacity
            and visibility your way.
          </p>
          <div className="mt-6 flex gap-4">
            <button
              className="relative py-3 px-6 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-white"
              onClick={() => setOpenCreate(true)}
            >
              <span className="relative z-10">Create Event</span>
              <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
            </button>
            <button
              className="relative bg-[#fe3e00] py-3 px-6 font-medium text-white border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-[#fe3e00] hover:border-white"
              onClick={() => setOpenDetail(true)}
            >
              <span className="relative z-10">Preview Event</span>
              <span className="absolute inset-0 bg-white scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 mt-6 text-sm opacity-80">
        <div className="flex items-center gap-2">
          <span className="inline-flex w-2.5 h-2.5 rounded-full bg-[#fe3e00]" />
          <span>Open/Public (Paid)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex w-2.5 h-2.5 rounded-full bg-white" />
          <span>Private (Free)</span>
        </div>
      </div>

      {/* Grid */}
      <section className="grid gap-6 mt-6 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((e) => {
          const isFull = e.going >= e.max
          return (
            <div
              key={e.id}
              className="relative bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition"
            >
              <div className="relative h-44 w-full">
                <Image src={e.cover || "/placeholder.svg"} alt={e.title} fill className="object-cover" />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span
                    className={`px-2 py-1 text-xs rounded-md flex items-center gap-1 ${
                      e.type === "public" ? "bg-[#fe3e00] text-white" : "bg-white text-black"
                    }`}
                  >
                    {e.type === "public" ? <MdPublic /> : <MdLock />}
                    {e.type === "public" ? "Open Event" : "Private Event"}
                  </span>
                  {isFull && (
                    <span className="px-2 py-1 text-xs rounded-md bg-zinc-900/80 border border-zinc-700">Full</span>
                  )}
                </div>
              </div>

              <div className="p-4">
                <h3 className="text-lg font-semibold">{e.title}</h3>
                <p className="text-sm opacity-70">Hosted by {e.host}</p>
                <div className="mt-3 space-y-1 text-sm opacity-80">
                  <p className="flex items-center gap-2">
                    <MdLocationOn className="opacity-70" /> {e.where} · {e.distanceKm} km
                  </p>
                  <p>{e.when}</p>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <MdPeople />
                    <span>
                      {e.going}/{e.max}
                    </span>
                  </div>
                  <button
                    onClick={() => setOpenDetail(true)}
                    className="text-[#fe3e00] hover:underline flex items-center gap-1"
                  >
                    View <MdChevronRight />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </section>

      {/* Create Event Sheet (static) */}
      {openCreate && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpenCreate(false)} />
          <div className="ml-auto h-full w-full max-w-xl bg-zinc-950 border-l border-zinc-800 p-6 overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Create Event</h2>
              <button className="p-2 rounded-md hover:bg-zinc-900" onClick={() => setOpenCreate(false)}>
                <MdClose className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <label className="text-sm opacity-70">Title</label>
                <input
                  placeholder="e.g., Rooftop Mixer"
                  className="mt-2 w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 focus:outline-none focus:border-zinc-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm opacity-70">Date & Time</label>
                  <input
                    placeholder="Fri, Sep 26 · 7:00 PM"
                    className="mt-2 w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="text-sm opacity-70">Location</label>
                  <input
                    placeholder="Downtown Skyline, BLK 9"
                    className="mt-2 w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm opacity-70">About</label>
                <textarea
                  placeholder="Describe your event..."
                  rows={4}
                  className="mt-2 w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm opacity-70">Photos</label>
                <div className="mt-2 grid grid-cols-3 gap-3">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="aspect-video bg-zinc-900 border border-dashed border-zinc-700 rounded-md flex items-center justify-center text-sm opacity-70"
                    >
                      <MdImage className="mr-2" /> Add
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm opacity-70">Plan</label>
                  <div className="mt-2 flex gap-2">
                    <button className="px-3 py-2 rounded-md border border-white">Free</button>
                    <button className="px-3 py-2 rounded-md border border-zinc-700 opacity-70">Paid</button>
                  </div>
                  <p className="mt-2 text-xs opacity-60">Free plan creates Private events for connections only.</p>
                </div>
                <div>
                  <label className="text-sm opacity-70">Event Visibility</label>
                  <div className="mt-2 flex gap-2">
                    <button className="px-3 py-2 rounded-md border border-zinc-700 opacity-70 flex items-center gap-2">
                      <MdLock /> Private
                    </button>
                    <button className="px-3 py-2 rounded-md border border-white flex items-center gap-2">
                      <MdPublic /> Open/Public
                    </button>
                  </div>
                  <p className="mt-2 text-xs opacity-60">
                    Open/Public available on paid plans; shown by location range.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm opacity-70">Max Attendees</label>
                  <input
                    placeholder="e.g., 20"
                    className="mt-2 w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2"
                  />
                  <p className="mt-2 text-xs opacity-60">Event auto-hides when full.</p>
                </div>
                <div>
                  <label className="text-sm opacity-70">Attendee List Visibility</label>
                  <div className="mt-2 flex gap-2">
                    <button className="px-3 py-2 rounded-md border border-white">Show</button>
                    <button className="px-3 py-2 rounded-md border border-zinc-700 opacity-70">Hide</button>
                  </div>
                  <p className="mt-2 text-xs opacity-60">Optionally only visible to people marked “Going”.</p>
                </div>
              </div>

              <div>
                <label className="text-sm opacity-70">Who can see you’re going</label>
                <div className="mt-2 flex gap-2">
                  <button className="px-3 py-2 rounded-md border border-white">Anyone</button>
                  <button className="px-3 py-2 rounded-md border border-zinc-700 opacity-70">Linked</button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-800 pt-6">
                <button className="relative py-2 px-4 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] overflow-hidden group hover:text-white">
                  <span className="relative z-10">Save Draft</span>
                  <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                </button>
                <button className="relative bg-[#fe3e00] py-2 px-4 font-medium text-white border-[#fe3e00] border-[2px] overflow-hidden group hover:text-[#fe3e00] hover:border-white">
                  <span className="relative z-10 flex items-center">
                    <MdCheckCircle className="w-5 h-5 mr-2" /> Publish
                  </span>
                  <span className="absolute inset-0 bg-white scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event Detail Modal (static) */}
      {openDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpenDetail(false)} />
          <div className="relative w-full max-w-3xl bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="relative h-56 w-full">
              <Image src="/event1.webp" alt="Rooftop Mixer" fill className="object-cover" />
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="px-2 py-1 text-xs rounded-md flex items-center gap-1 bg-[#fe3e00] text-white">
                  <MdPublic /> Open Event
                </span>
              </div>
              <button
                className="absolute top-3 right-3 p-2 rounded-md bg-black/50 hover:bg-black/70"
                onClick={() => setOpenDetail(false)}
              >
                <MdClose className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-bold">Rooftop Mixer</h3>
              <p className="opacity-70 mt-1">Hosted by Casey (they/them)</p>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm opacity-90">
                <div className="flex items-center gap-2">
                  <MdCalendarToday /> Fri, Sep 26 · 7:00 PM — 10:00 PM
                </div>
                <div className="flex items-center gap-2">
                  <MdLocationOn /> Downtown Skyline, BLK 9
                </div>
                <div className="flex items-center gap-2">
                  <MdPeople /> 22/40 Going
                </div>
              </div>

              <p className="mt-4 opacity-90">
                Come hang out for a chill rooftop mixer. Music, mocktails, and good conversations. Bring a friend.
              </p>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="aspect-video bg-zinc-900 rounded-md border border-zinc-800"></div>
                <div className="aspect-video bg-zinc-900 rounded-md border border-zinc-800"></div>
                <div className="aspect-video bg-zinc-900 rounded-md border border-zinc-800"></div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center gap-3 text-sm">
                  <button className="px-3 py-2 rounded-md border border-white">Going</button>
                  <button className="px-3 py-2 rounded-md border border-zinc-700 opacity-70">Maybe</button>
                </div>
                <div className="text-xs opacity-70">Attendee list visible to going users.</div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-zinc-800 pt-6">
                <button className="relative py-2 px-4 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] overflow-hidden group hover:text-white">
                  <span className="relative z-10 flex items-center">
                    <MdCalendarToday className="w-5 h-5 mr-2" />
                    Add to Calendar
                  </span>
                  <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                </button>
                <button className="relative bg-[#fe3e00] py-2 px-4 font-medium text-white border-[#fe3e00] border-[2px] overflow-hidden group hover:text-[#fe3e00] hover:border-white">
                  <span className="relative z-10">Message Host</span>
                  <span className="absolute inset-0 bg-white scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
