"use client";
import { useState, useEffect, use, SetStateAction } from "react";
import {onAuthStateChanged, updateProfile} from "firebase/auth";
import Link from "next/link";
import Image from "next/image";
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
    MdQrCodeScanner,
    MdEventBusy
} from "react-icons/md";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { serverTimestamp, collection, addDoc, getDoc, doc, getDocs,collectionGroup , updateDoc ,arrayUnion, increment} from "firebase/firestore";
import { auth,db } from "@/lib/firebaseConfig";
import {useRouter} from "next/navigation";
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"
//@ts-ignore
import * as geohash from "ngeohash"; 
import { profile } from "console";
import { useSearchParams } from 'next/navigation'
import { Event } from "@/types/events";
import type { FormData } from "@/types/formdata";
import { handleAddToCalendar } from "@/utils/events";
import NavbarPage from "@/components/NavbarPage"

export default function EventsScreenshotPage() {
    const [openCreate, setOpenCreate] = useState(false);
    const [openDetail, setOpenDetail] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [user, setUser] = useState<any>(null);
    const [userGeo, setUserGeoHash] = useState<string | null>(null);
    const [currEvent, setCurrEvent] = useState<Event | null>(null);
    const [openQR, setOpenQR] = useState(false);
    const [qrEvent, setQrEvent] = useState<Event | null>(null);
    const searchParams = useSearchParams()
    const hostId = searchParams.get('hostId')
    const eventId = searchParams.get('eventId')
    const [loading, setLoading] = useState<boolean>(true);

    const [selectedImages, setSelectedImages] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState<any>({});
    const router = useRouter();
    const [events, setEvents] = useState<Event[]>([]);

    const fetchAllEvents = async () => {
        try {
            // This queries ALL subcollections named "userEvents" across all users
            setLoading(true);
            const userEventsQuery = collectionGroup(db, "userEvents");
            const querySnapshot = await getDocs(userEventsQuery);

            const events: any[] = [];
            querySnapshot.forEach((doc) => {
            events.push({ id: doc.id, ...doc.data() });
            });

            console.log("Fetched all events:", events);
            return events;
        } catch (error) {
            console.error("Error fetching all events:", error);
            return [];
        } finally {
            setLoading(false);
        }
    };

    const handleJoinEvent = async (event: Event, userId: string | null, user: any) => {
        try {
            // Example: add current user to event's attendee list
            // Replace with your Firestore logic
            console.log("Joining event:", event.id);

            const eventRef = doc(db, "events", event.createdBy!, "userEvents", event.id!);
            await updateDoc(eventRef, {
            going: increment(1),
            attendees: arrayUnion({
                userId: userId,
                name: user?.displayName || "Unknown",
                profilePic: user?.photos?.[0] || "",
                joinedAt: new Date(),
            })
            });
            await fetchAllEvents();
            setEvents(prevEvents =>
            prevEvents.map(ev =>
                ev.id === event.id
                    ? {
                        ...ev,
                        going: (ev.going || 0) + 1,
                        attendees: [
                            ...(ev.attendees || []),
                            {
                                userId: userId!,
                                name: user?.displayName || "Unknown",
                                profilePic: user?.photos?.[0] || "",
                                joinedAt: new Date(),
                            },
                        ],
                    }
                    : ev
            )
        );


            alert(`You joined "${event.title}" successfully!`);
        } catch (error) {
            console.error("Error joining event:", error);
            alert("Failed to join event. Please try again.");
        } finally {

            setOpenDetail(false);
        }
    };

    const fetchUserGeoHash = async (uid: string) => {
        try {
            const userLocationRef = doc(db, "userLocations", uid);
            const userLocationSnapshot = await getDoc(userLocationRef);
            if (userLocationSnapshot.exists()) {
                const data = userLocationSnapshot.data();
                console.log("User location data:", data);
                setUserGeoHash(data.geohash);
            }   else {      
                console.log("No user location data found.");
            }           
        } catch (error) {
            console.error("Error fetching user geohash:", error);
        }   
    };

    const fetchQREvent = async (hostId: string, eventId: string) => {
        try {
            const QREventRef = doc(db, "events", hostId, "userEvents", eventId);
            const QREventSnapshot = await getDoc(QREventRef);
            if (QREventSnapshot.exists()) {
                const data = QREventSnapshot.data();
                console.log("QR Event data:", data);
                setCurrEvent(data as Event);
                setOpenDetail(true);
            }   else {      
                console.log("No QR Event data found.");
            }           
        } catch (error) {
            console.error("Error fetching QR Event data:", error);
        }   
    };

    const fetchUser= async (uid: string) => {
        try {
            const usersRef = doc(db, "users", uid);
            const usersSnapshot = await getDoc(usersRef);
            if (usersSnapshot.exists()) {
                const data = usersSnapshot.data();
                console.log("User data:", data);
                setUser(data);
            }   else {      
                console.log("User data found.");
            }           
        } catch (error) {
            console.error("Error fetching user data:", error);
        }   
    };

    const handleShowQR = (event: Event) => {
        setQrEvent(event);
        setOpenQR(true);
    };



    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (!user) {
            router.push("/login");
            return;
        }
        setUserId(user.uid);
        await fetchUserGeoHash(user.uid);
        await fetchUser(user.uid);
        // setUser(user);
        if(hostId && eventId){
            await fetchQREvent(hostId!, eventId!);
        }
        const allEvents = await fetchAllEvents();
        setEvents(allEvents);
        
        });

        return () => unsubscribe();
    }, [router]);

    // Haversine formula
    function distanceBetweenGeohashes(hash1: string, hash2: string) {
        const { latitude: lat1, longitude: lng1 } = geohash.decode(hash1);
        const { latitude: lat2, longitude: lng2 } = geohash.decode(hash2);

        const R = 6371; // Earth radius in km
        const dLat = ((lat2 - lat1) * Math.PI) / 180;
        const dLng = ((lng2 - lng1) * Math.PI) / 180;

        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLng / 2) ** 2;

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        const distance = R * c;

        return Math.round(distance * 100) / 100;
    }

    if(loading){
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#fe3e00]"></div>
            </div>
        )
    }

    return (
        <div className="text-white font-body min-h-screen w-screen bg-black p-4 md:p-4 md:pl-12 md:pr-12">
            {/* Top Nav */}
            <NavbarPage />
            <nav className="flex flex-row justify-between items-center w-full">
                <Link href={"/"}>
                    {/* <div className="flex flex-row justify-around items-center">
                        <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">d8</h6>
                        <h6 className="text-white text-2xl md:text-3xl">byte</h6>
                    </div> */}
                </Link>
                <div className="flex items-center gap-3">
                    <button
                        className="relative py-2 px-4 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-white"
                        onClick={() => router.push("/events/my-events")}
                    >
                        <span className="relative z-10 flex items-center">
                            <MdAdd className="w-5 h-5 mr-2" /> Create Event
                        </span>
                        <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                    </button>

                    {/* <button
                        className="relative bg-[#fe3e00] py-2 px-4 font-medium text-white border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-[#fe3e00] hover:border-white"
                        onClick={() => handleAddToCalendar()}
                    >
                        <span className="relative z-10 flex items-center">
                            <MdCalendarToday className="w-5 h-5 mr-2" />
                            Add To Calendar
                        </span>
                        <span className="absolute inset-0 bg-white scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                    </button> */}
                </div>
            </nav>

            {/* Hero */}
            <div className="w-full mt-6 bg-[url('/bg.webp')] bg-cover bg-center bg-no-repeat relative overflow-hidden rounded-xl">
                <div className="absolute inset-0 bg-[url('/bg.webp')] bg-cover bg-center bg-no-repeat" style={{ filter: "blur(5px)" }}></div>
                <div className="relative z-10 p-8 md:p-12">
                    <h1 className="text-4xl md:text-5xl font-heading font-bold leading-tight">
                        Host Events. Find Your <span className="text-[#fe3e00]">Crew</span>.
                    </h1>
                    <p className="text-lg opacity-70 max-w-2xl mt-4">
                        Create private events for connections, or open them up on paid plans to reach people nearby. Set capacity and visibility your way.
                    </p>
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
                {events.length > 0 ? (
                    events.map((e) => {
                        const isFull = e.going >= e.max;
                        return (
                            <div key={e.id} className="relative bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition">
                                <div className="relative h-44 w-full">
                                    <Image src={e.cover} alt={e.title} fill className="object-cover" />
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
                                            <span className="px-2 py-1 text-xs rounded-md bg-zinc-900/80 border border-zinc-700">
                                                Full
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="p-4">
                                    <h3 className="text-lg font-semibold">{e.title}</h3>
                                    <p className="text-sm opacity-70">Hosted by {e.host}</p>
                                    <div className="mt-3 space-y-1 text-sm opacity-80">
                                        <p className="flex items-center gap-2">
                                            <MdLocationOn className="opacity-70" /> {e.address} · {distanceBetweenGeohashes(userGeo || "", e.geohash || "")} km
                                        </p>
                                        <p>{new Date(e.when).toLocaleString("en-GB", { 
                                            day: "numeric", month: "long", year: "numeric", 
                                            hour: "2-digit", minute: "2-digit", second: "2-digit", 
                                            hour12: false, timeZoneName: "short" 
                                        }).replace(",", " at")}</p>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-sm">
                                            <MdPeople />
                                            <span>{e.going}/{e.max}</span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => { setOpenDetail(true); setCurrEvent(e); }}
                                                className="text-[#fe3e00] hover:underline flex items-center gap-1"
                                            >
                                                View <MdChevronRight />
                                            </button>

                                            {/* QR Button */}
                                            <button
                                                onClick={() => handleShowQR(e)}
                                                className="text-white bg-zinc-800 hover:bg-zinc-700 px-2 py-1 rounded-md text-sm flex items-center gap-1"
                                            >
                                                <MdQrCodeScanner /> QR
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                        <div className="text-zinc-400 mb-2">
                            <MdEventBusy className="w-12 h-12 mx-auto" />
                        </div>
                        <h3 className="text-lg font-medium text-zinc-300 mb-1">No events found</h3>
                        <p className="text-sm text-zinc-500">There are currently no events available in your area.</p>
                    </div>
                )}
            </section>


            {/* QR Code Dialog - Complete Enhanced version with fixed overflow */}
            <Dialog open={openQR} onOpenChange={setOpenQR}>
                <DialogContent className="max-w-lg bg-zinc-950 border-zinc-800 text-white">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <MdQrCodeScanner className="w-5 h-5" />
                            Event QR Code
                        </DialogTitle>
                    </DialogHeader>
                    
                    {qrEvent && (
                        <div className="space-y-6 max-h-[80vh] overflow-y-auto">
                            {/* Event Preview */}
                            <div className="bg-zinc-900/50 rounded-lg p-4 border border-zinc-800">
                                <div className="flex items-start gap-3">
                                    <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                                        <Image
                                            src={qrEvent.cover}
                                            alt={qrEvent.title}
                                            width={48}
                                            height={48}
                                            className="object-cover w-full h-full"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-semibold text-white truncate">{qrEvent.title}</h4>
                                        <p className="text-sm text-zinc-400 truncate">{qrEvent.host}</p>
                                        <div className="flex items-center gap-2 text-xs text-zinc-500 mt-1">
                                            <MdLocationOn className="opacity-70 flex-shrink-0" />
                                            <span className="truncate">{qrEvent.address}</span>
                                            <span className="flex-shrink-0">
                                                · {distanceBetweenGeohashes(userGeo || "", qrEvent.geohash || "")} km
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* QR Code Section */}
                            <div className="text-center space-y-4">
                                {/* QR Code with dynamic URL */}
                                <div className="mx-auto w-56 h-56 bg-white rounded-lg p-4 flex items-center justify-center">
                                    <Image
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                                            `https://d8byte.com/events?eventId=${qrEvent.id}&hostId=${qrEvent.createdBy}`
                                        )}`}
                                        alt="QR Code"
                                        width={200}
                                        height={200}
                                        className="object-contain"
                                    />
                                </div>
                                
                                <div className="space-y-2">
                                    <p className="text-sm font-medium">Scan to join event</p>
                                    <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                                        Share this QR code with others so they can quickly join your event
                                    </p>
                                </div>
                            </div>

                            {/* Event Link Section - Fixed overflow */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-zinc-300">Event Link</p>
                                    <span className="text-xs text-zinc-500">Share or copy</span>
                                </div>
                                
                                <div className="bg-zinc-900/50 rounded-lg p-3 border border-zinc-800">
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 min-w-0 overflow-hidden">
                                            <p className="text-xs text-zinc-400 font-mono break-all overflow-wrap-anywhere">
                                                {`https://d8byte.com/events?eventId=${qrEvent.id}&hostId=${qrEvent.createdBy}`}
                                            </p>
                                        </div>
                                        <button
                                            className="flex-shrink-0 p-2 bg-zinc-800 hover:bg-zinc-700 rounded-md transition-colors"
                                            onClick={() => {
                                                const eventUrl = `https://d8byte.com/events?eventId=${qrEvent.id}&hostId=${qrEvent.createdBy}`;
                                                navigator.clipboard.writeText(eventUrl);
                                                // Replace alert with toast notification if available
                                                alert("Event link copied to clipboard!");
                                            }}
                                            title="Copy link"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-2">
                                <button
                                    className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-2.5 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                    onClick={() => {
                                        // Download QR code functionality
                                        const eventUrl = `https://d8byte.com/events?eventId=${qrEvent.id}&hostId=${qrEvent.createdBy}`;
                                        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(eventUrl)}`;
                                        
                                        // Create a temporary link to download the QR code
                                        const link = document.createElement('a');
                                        link.href = qrUrl;
                                        link.download = `${qrEvent.title.replace(/[^a-zA-Z0-9]/g, '_')}_QR.png`;
                                        document.body.appendChild(link);
                                        link.click();
                                        document.body.removeChild(link);
                                    }}
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    Download QR
                                </button>
                                <button
                                    className="flex-1 bg-[#fe3e00] hover:bg-[#fe3e00]/90 text-white py-2.5 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                    onClick={() => {
                                        const eventUrl = `https://d8byte.com/events?eventId=${qrEvent.id}&hostId=${qrEvent.createdBy}`;
                                        
                                        // Share QR code functionality with better error handling
                                        if (navigator.share && navigator.canShare && navigator.canShare({ url: eventUrl })) {
                                            navigator.share({
                                                title: qrEvent.title,
                                                text: `Join "${qrEvent.title}" event`,
                                                url: eventUrl
                                            }).catch((error) => {
                                                console.log('Error sharing:', error);
                                                // Fallback to clipboard
                                                navigator.clipboard.writeText(eventUrl);
                                                alert("Event link copied to clipboard!");
                                            });
                                        } else {
                                            // Fallback: copy to clipboard
                                            navigator.clipboard.writeText(eventUrl);
                                            alert("Event link copied to clipboard!");
                                        }
                                    }}
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                                    </svg>
                                    Share Event
                                </button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>


            {/* Event Detail Modal */}
            {openDetail && currEvent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
                {/* Overlay */}
                <div
                className="absolute inset-0 bg-black/70"
                onClick={() => setOpenDetail(false)}
                />

                {/* Modal */}
                <div
                className="relative w-full max-w-3xl bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden mx-4"
                onClick={(e) => e.stopPropagation()}
                >
                {/* Cover Image */}
                <div className="relative h-56 w-full">
                    <Image
                    src={currEvent.cover}
                    alt={currEvent.title}
                    fill
                    className="object-cover"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span
                        className={`px-2 py-1 text-xs rounded-md flex items-center gap-1 ${
                        currEvent.type === "public" ? "bg-[#fe3e00] text-white" : "bg-white text-black"
                        }`}
                    >
                        {currEvent.type === "public" ? <MdPublic /> : <MdLock />}
                        {currEvent.type === "public" ? "Open Event" : "Private Event"}
                    </span>
                    </div>
                    <button
                    className="absolute top-3 right-3 p-2 rounded-md bg-black/50 hover:bg-black/70"
                    onClick={() => setOpenDetail(false)}
                    >
                    <MdClose className="w-5 h-5" />
                    </button>
                </div>

                {/* Event Info */}
                <div className="p-6">
                    <h3 className="text-2xl font-bold">{currEvent.title}</h3>
                    <p className="opacity-70 mt-1">
                    Hosted by {currEvent.host}
                    </p>

                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm opacity-90">
                    <button
                        type="button"
                        onClick={() => {
                            console.log("🖱️ Calendar button clicked for event:", currEvent);
                            handleAddToCalendar(currEvent);
                        }}
                        className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition"
                    >
                    <MdCalendarToday /> Add to Calendar
                    </button>


                    <div className="flex items-center gap-2">
                        <MdLocationOn className="opacity-70" /> {currEvent.address}
                    </div>
                    <div className="flex items-center gap-2">
                        <MdPeople /> {currEvent.going}/{currEvent.max} Going
                    </div>
                    </div>

                    <p className="mt-4 opacity-90">{currEvent.about}</p>

                    {/* Event Images */}
                {currEvent.images && currEvent.images.length > 0 && (
                    <div className= 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'>
                        {currEvent.images.map((img, index) => (
                            <div key={index} className="aspect-video rounded-md overflow-hidden border border-zinc-800 relative">
                                <Image
                                    src={img}
                                    alt={`${currEvent.title} image ${index + 1}`}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        ))}
                    </div>
                )}

                {/* RSVP Section - Improved UI */}
<div className="mt-6 space-y-4">
    {/* Header with count and status indicator */}
    <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
            <h3 className="font-medium text-white">Attendees</h3>
            <span className="px-2 py-1 bg-zinc-800 text-zinc-300 rounded-full text-xs font-medium">
                {currEvent.attendees?.length || 0}
            </span>
        </div>
        {currEvent.attendees?.length > 0 && (
            <div className="flex items-center gap-1 text-green-400">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs">Active</span>
            </div>
        )}
    </div>

<div className="mt-6 space-y-4">

    {/* Attendees Grid – show only if showAttendees is true */}
    {currEvent.showAttendees ? (
        currEvent.attendees && currEvent.attendees.length > 0 ? (
            <div className="space-y-3">
                {/* First 6 attendees grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {currEvent.attendees.slice(0, 6).map((attendee) => (
                        <div key={attendee.userId} className="group flex items-center gap-3 bg-gradient-to-r from-zinc-800/50 to-zinc-800/30 
                                                            hover:from-zinc-700/50 hover:to-zinc-700/30 px-3 py-2.5 rounded-lg 
                                                            transition-all duration-200 border border-zinc-700/50 hover:border-zinc-600/50">
                            {/* Profile Pic / Avatar */}
                            <div className="relative">
                                {attendee.profilePic ? (
                                    <Image
                                        src={attendee.profilePic}
                                        alt={attendee.name || "Attendee"}
                                        width={32}
                                        height={32}
                                        className="rounded-full ring-2 ring-zinc-600 group-hover:ring-zinc-500 transition-all"
                                    />
                                ) : (
                                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full 
                                                    flex items-center justify-center text-sm font-semibold text-white
                                                    ring-2 ring-zinc-600 group-hover:ring-zinc-500 transition-all">
                                        {attendee.name ? attendee.name[0].toUpperCase() : "?"}
                                    </div>
                                )}
                                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 
                                                rounded-full border-2 border-zinc-950"></div>
                            </div>
                            {/* Name */}
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">
                                    {attendee.name || "Anonymous"}
                                </p>
                                <p className="text-xs text-zinc-400">Attending</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Additional attendees */}
                {currEvent.attendees.length > 6 && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <div className="flex-1 h-px bg-zinc-700"></div>
                            <span>+{currEvent.attendees.length - 6} more</span>
                            <div className="flex-1 h-px bg-zinc-700"></div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                            {currEvent.attendees.slice(6).map((attendee) => (
                                <div key={attendee.userId} className="flex items-center gap-2 bg-zinc-800/30 hover:bg-zinc-700/30 
                                                                      px-2 py-1 rounded-md transition-colors border border-zinc-700/30">
                                    {attendee.profilePic ? (
                                        <Image
                                            src={attendee.profilePic}
                                            alt={attendee.name || "Attendee"}
                                            width={20}
                                            height={20}
                                            className="rounded-full"
                                        />
                                    ) : (
                                        <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-purple-600 
                                                        rounded-full flex items-center justify-center text-xs text-white">
                                            {attendee.name ? attendee.name[0].toUpperCase() : "?"}
                                        </div>
                                    )}
                                    <span className="text-xs text-zinc-300">{attendee.name || "Anonymous"}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        ) : (
            /* Empty State when no attendees */
            <div className="text-center py-8 px-4 bg-zinc-800/20 rounded-lg border border-zinc-700/30 border-dashed">
                <p className="text-sm text-zinc-400 mb-1">No attendees yet</p>
                <p className="text-xs text-zinc-500">Be the first to join this event!</p>
            </div>
        )
    ) : (
        /* Show message when attendees are hidden */
        <div className="text-center py-4 px-4 bg-zinc-800/20 rounded-lg border border-zinc-700/30 border-dashed">
            <p className="text-sm text-zinc-400">Attendees are hidden</p>
        </div>
    )}
</div>

</div>




                    {/* Action Buttons */}
                    <div className="mt-6 flex items-center justify-between border-t border-zinc-800 pt-6">
                    <button
                    type="button"
                    onClick={() => {
                        console.log("🖱️ Add to Calendar clicked:", currEvent);
                        handleAddToCalendar(currEvent);
                    }}
                    className="relative py-2 px-4 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] overflow-hidden group hover:text-white"
                    >
                    <span className="relative z-10 flex items-center">
                        <MdCalendarToday className="w-5 h-5 mr-2" /> Add to Calendar
                    </span>
                    <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                    </button>

                    <button
                        className={`relative py-2 px-4 font-medium border-[2px] overflow-hidden group
                            ${(userId === currEvent.createdBy || currEvent.going >= currEvent.max || currEvent.attendees?.some(att => att.userId === userId))
                            ? "bg-zinc-700 border-zinc-700 text-zinc-400 cursor-not-allowed"
                            : "bg-[#fe3e00] border-[#fe3e00] text-white hover:text-[#fe3e00] hover:border-white"
                            }`}
                        onClick={() => {
                            if (
                                userId === currEvent.createdBy || 
                                currEvent.going >= currEvent.max || 
                                currEvent.attendees?.some(att => att.userId === userId)
                            ) {
                                return; // Prevent action if user is host, event is full, or already joined
                            }
                            handleJoinEvent(currEvent, userId, user);
                        }}
                        disabled={userId === currEvent.createdBy} // disables the button
                    >
                    <span className="relative z-10">
                        {userId === currEvent.createdBy ? "You are the host" : "Join Event"}
                    </span>
                    <span className={`absolute inset-0 ${userId !== currEvent.createdBy ? "bg-white scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100" : ""}`}></span>
                    </button>

                    </div>
                </div>
                </div>
            </div>
            )}
        </div>
    );
}
