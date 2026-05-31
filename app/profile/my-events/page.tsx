"use client";

// Firebase imports
import { useState, useEffect, useRef } from "react";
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
    MdEdit,
    MdDelete,
    MdVisibility,
    MdVisibilityOff,
    MdEvent,
} from "react-icons/md";

// Firebase imports - using centralized config
import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp,
    Timestamp
} from "firebase/firestore";
import { onAuthStateChanged, User } from "firebase/auth";

// Import Firebase instances from centralized config
import { auth, db } from "@/lib/firebaseConfig";

// Types
interface Event {
    id: string;
    title: string;
    description: string;
    dateTime: string;
    location: string;
    maxAttendees: number;
    currentAttendees: number;
    isPublic: boolean;
    showAttendeeList: boolean;
    coverImage: string;
    photos: string[];
    hostId: string;
    hostName: string;
    createdAt: Timestamp;
    status: 'draft' | 'published';
    attendees: string[];
}

interface CreateEventForm {
    title: string;
    description: string;
    dateTime: string;
    location: string;
    maxAttendees: number;
    isPublic: boolean;
    showAttendeeList: boolean;
    coverImage: string;
    photos: string[];
    status: 'draft' | 'published';
}

const initialForm: CreateEventForm = {
    title: "",
    description: "",
    dateTime: "",
    location: "",
    maxAttendees: 20,
    isPublic: false,
    showAttendeeList: true,
    coverImage: "",
    photos: [],
    status: 'draft'
};

export default function MyEventsPage() {
    const [user, setUser] = useState<User | null>(null);
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [openCreate, setOpenCreate] = useState(false);
    const [openDetail, setOpenDetail] = useState(false);
    const [editingEvent, setEditingEvent] = useState<Event | null>(null);
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
    const [form, setForm] = useState<CreateEventForm>(initialForm);
    const [uploadingImages, setUploadingImages] = useState(false);
    const [filter, setFilter] = useState<'all' | 'draft' | 'published'>('all');

    const fileInputRef = useRef<HTMLInputElement>(null);
    const photoInputRef = useRef<HTMLInputElement>(null);
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Load user's events
    useEffect(() => {
        if (user) {
            loadEvents();
        }
    }, [user]);

    const loadEvents = async () => {
        if (!user) return;

        setLoading(true);
        try {
            const q = query(
                collection(db, "events"),
                where("hostId", "==", user.uid),
                orderBy("createdAt", "desc")
            );

            const querySnapshot = await getDocs(q);
            const eventsData = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Event));

            setEvents(eventsData);
        } catch (error) {
            console.error("Error loading events:", error);
        } finally {
            setLoading(false);
        }
    };

    // Image upload to ImgBB
    const uploadImageToImgBB = async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('key', process.env.NEXT_PUBLIC_IMGBB_API_KEY || '');

        const response = await fetch('https://api.imgbb.com/1/upload', {
            method: 'POST',
            body: formData,
        });

        const data = await response.json();
        if (data.success) {
            return data.data.url;
        } else {
            throw new Error('Failed to upload image');
        }
    };

    const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingImages(true);
        try {
            const imageUrl = await uploadImageToImgBB(file);
            setForm(prev => ({ ...prev, coverImage: imageUrl }));
        } catch (error) {
            console.error("Error uploading cover image:", error);
            alert("Failed to upload image. Please try again.");
        } finally {
            setUploadingImages(false);
        }
    };

    const handlePhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        setUploadingImages(true);
        try {
            const uploadPromises = files.map(file => uploadImageToImgBB(file));
            const imageUrls = await Promise.all(uploadPromises);
            setForm(prev => ({
                ...prev,
                photos: [...prev.photos, ...imageUrls]
            }));
        } catch (error) {
            console.error("Error uploading photos:", error);
            alert("Failed to upload some images. Please try again.");
        } finally {
            setUploadingImages(false);
        }
    };

    const removePhoto = (index: number) => {
        setForm(prev => ({
            ...prev,
            photos: prev.photos.filter((_, i) => i !== index)
        }));
    };

    const handleSaveEvent = async (status: 'draft' | 'published') => {
        if (!user) return;

        const eventData = {
            ...form,
            status,
            hostId: user.uid,
            hostName: user.displayName || user.email || 'Anonymous',
            currentAttendees: 0,
            attendees: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };

        try {
            if (editingEvent) {
                await updateDoc(doc(db, "events", editingEvent.id), {
                    ...eventData,
                    createdAt: editingEvent.createdAt,
                    updatedAt: serverTimestamp()
                });
            } else {
                await addDoc(collection(db, "events"), eventData);
            }

            setForm(initialForm);
            setOpenCreate(false);
            setEditingEvent(null);
            loadEvents();
        } catch (error) {
            console.error("Error saving event:", error);
            alert("Failed to save event. Please try again.");
        }
    };

    const handleDeleteEvent = async (eventId: string) => {
        if (!confirm("Are you sure you want to delete this event?")) return;

        try {
            await deleteDoc(doc(db, "events", eventId));
            loadEvents();
        } catch (error) {
            console.error("Error deleting event:", error);
            alert("Failed to delete event. Please try again.");
        }
    };

    const handleEditEvent = (event: Event) => {
        setEditingEvent(event);
        setForm({
            title: event.title,
            description: event.description,
            dateTime: event.dateTime,
            location: event.location,
            maxAttendees: event.maxAttendees,
            isPublic: event.isPublic,
            showAttendeeList: event.showAttendeeList,
            coverImage: event.coverImage,
            photos: event.photos,
            status: event.status
        });
        setOpenCreate(true);
    };

    const handleViewEvent = (event: Event) => {
        setSelectedEvent(event);
        setOpenDetail(true);
    };

    const filteredEvents = events.filter(event => {
        if (filter === 'all') return true;
        return event.status === filter;
    });

    if (!user) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-4">Please sign in to manage your events</h1>
                    <Link href="/auth" className="text-[#fe3e00] hover:underline">
                        Go to Sign In
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="text-white font-body min-h-screen w-screen bg-black p-4 md:p-4 md:pl-12 md:pr-12">
            {/* Top Nav */}
            <nav className="flex flex-row justify-between items-center w-full mb-8">
                <Link href="/">
                    <div className="flex flex-row justify-around items-center">
                        <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">d8</h6>
                        <h6 className="text-white text-2xl md:text-3xl">byte</h6>
                    </div>
                </Link>
                <div className="flex items-center gap-3">
                    <button
                        className="relative py-2 px-4 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-white"
                        onClick={() => {
                            setForm(initialForm);
                            setEditingEvent(null);
                            setOpenCreate(true);
                        }}
                    >
                        <span className="relative z-10 flex items-center">
                            <MdAdd className="w-5 h-5 mr-2" /> Create Event
                        </span>
                        <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                    </button>
                </div>
            </nav>

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-heading font-bold">
                    My <span className="text-[#fe3e00]">Events</span>
                </h1>
                <p className="text-lg opacity-70 mt-2">
                    Manage your events, track attendance, and engage with your community.
                </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-4 mb-6">
                {[
                    { key: 'all', label: 'All Events', count: events.length },
                    { key: 'draft', label: 'Drafts', count: events.filter(e => e.status === 'draft').length },
                    { key: 'published', label: 'Published', count: events.filter(e => e.status === 'published').length }
                ].map(({ key, label, count }) => (
                    <button
                        key={key}
                        onClick={() => setFilter(key as typeof filter)}
                        className={`px-4 py-2 rounded-lg border transition-all ${
                            filter === key
                                ? 'border-[#fe3e00] bg-[#fe3e00]/10 text-[#fe3e00]'
                                : 'border-zinc-700 hover:border-zinc-600'
                        }`}
                    >
                        {label} ({count})
                    </button>
                ))}
            </div>

            {/* Events Grid */}
            {loading ? (
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-lg opacity-70">Loading your events...</div>
                </div>
            ) : filteredEvents.length === 0 ? (
                <div className="text-center py-16">
                    <MdEvent className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-semibold mb-2">No events found</h3>
                    <p className="opacity-70 mb-4">
                        {filter === 'all'
                            ? "You haven't created any events yet."
                            : `No ${filter} events found.`
                        }
                    </p>
                    <button
                        onClick={() => {
                            setForm(initialForm);
                            setEditingEvent(null);
                            setOpenCreate(true);
                        }}
                        className="relative py-3 px-6 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-white"
                    >
                        <span className="relative z-10">Create Your First Event</span>
                        <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                    </button>
                </div>
            ) : (
                <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredEvents.map((event) => {
                        const isFull = event.currentAttendees >= event.maxAttendees;
                        return (
                            <div key={event.id} className="relative bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition group">
                                <div className="relative h-44 w-full">
                                    {event.coverImage ? (
                                        <Image src={event.coverImage} alt={event.title} fill className="object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                                            <MdImage className="w-8 h-8 opacity-50" />
                                        </div>
                                    )}
                                    <div className="absolute top-3 left-3 flex items-center gap-2">
                                        <span className={`px-2 py-1 text-xs rounded-md flex items-center gap-1 ${
                                            event.isPublic ? "bg-[#fe3e00] text-white" : "bg-white text-black"
                                        }`}>
                                            {event.isPublic ? <MdPublic /> : <MdLock />}
                                            {event.isPublic ? "Public Event" : "Private Event"}
                                        </span>
                                        <span className={`px-2 py-1 text-xs rounded-md ${
                                            event.status === 'published'
                                                ? 'bg-green-600/80 text-white'
                                                : 'bg-yellow-600/80 text-white'
                                        }`}>
                                            {event.status === 'published' ? 'Published' : 'Draft'}
                                        </span>
                                        {isFull && (
                                            <span className="px-2 py-1 text-xs rounded-md bg-zinc-900/80 border border-zinc-700">
                                                Full
                                            </span>
                                        )}
                                    </div>

                                    {/* Action buttons overlay */}
                                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                        <button
                                            onClick={() => handleEditEvent(event)}
                                            className="p-2 bg-black/70 hover:bg-black/90 rounded-md transition"
                                        >
                                            <MdEdit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteEvent(event.id)}
                                            className="p-2 bg-red-600/70 hover:bg-red-600/90 rounded-md transition"
                                        >
                                            <MdDelete className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="p-4">
                                    <h3 className="text-lg font-semibold">{event.title}</h3>
                                    <p className="text-sm opacity-70">Hosted by you</p>
                                    <div className="mt-3 space-y-1 text-sm opacity-80">
                                        <p className="flex items-center gap-2">
                                            <MdLocationOn className="opacity-70" /> {event.location}
                                        </p>
                                        <p>{new Date(event.dateTime).toLocaleString()}</p>
                                    </div>
                                    <div className="mt-3 flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-sm">
                                            <MdPeople />
                                            <span>{event.currentAttendees}/{event.maxAttendees}</span>
                                        </div>
                                        <button
                                            onClick={() => handleViewEvent(event)}
                                            className="text-[#fe3e00] hover:underline flex items-center gap-1"
                                        >
                                            View <MdChevronRight />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </section>
            )}

            {/* Create/Edit Event Modal */}
            {openCreate && (
                <div className="fixed inset-0 z-50 flex">
                    <div className="absolute inset-0 bg-black/70" onClick={() => setOpenCreate(false)} />
                    <div className="ml-auto h-full w-full max-w-xl bg-zinc-950 border-l border-zinc-800 p-6 overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold">
                                {editingEvent ? 'Edit Event' : 'Create Event'}
                            </h2>
                            <button
                                className="p-2 rounded-md hover:bg-zinc-900"
                                onClick={() => setOpenCreate(false)}
                            >
                                <MdClose className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="text-sm opacity-70 block mb-2">Title</label>
                                <input
                                    value={form.title}
                                    onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
                                    placeholder="e.g., Rooftop Mixer"
                                    className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 focus:outline-none focus:border-zinc-600"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm opacity-70 block mb-2">Date & Time</label>
                                    <input
                                        type="datetime-local"
                                        value={form.dateTime}
                                        onChange={(e) => setForm(prev => ({ ...prev, dateTime: e.target.value }))}
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 focus:outline-none focus:border-zinc-600"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm opacity-70 block mb-2">Location</label>
                                    <input
                                        value={form.location}
                                        onChange={(e) => setForm(prev => ({ ...prev, location: e.target.value }))}
                                        placeholder="Downtown Skyline, BLK 9"
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 focus:outline-none focus:border-zinc-600"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-sm opacity-70 block mb-2">Description</label>
                                <textarea
                                    value={form.description}
                                    onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                                    placeholder="Describe your event..."
                                    rows={4}
                                    className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 focus:outline-none focus:border-zinc-600"
                                />
                            </div>

                            <div>
                                <label className="text-sm opacity-70 block mb-2">Cover Image</label>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleCoverImageUpload}
                                    className="hidden"
                                />
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={uploadingImages}
                                        className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-md hover:bg-zinc-700 transition flex items-center gap-2"
                                    >
                                        <MdImage /> {uploadingImages ? 'Uploading...' : 'Upload Cover'}
                                    </button>
                                    {form.coverImage && (
                                        <div className="relative w-20 h-20">
                                            <Image src={form.coverImage} alt="Cover" fill className="object-cover rounded-md" />
                                            <button
                                                onClick={() => setForm(prev => ({ ...prev, coverImage: '' }))}
                                                className="absolute -top-2 -right-2 p-1 bg-red-600 rounded-full hover:bg-red-700"
                                            >
                                                <MdClose className="w-3 h-3" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="text-sm opacity-70 block mb-2">Additional Photos</label>
                                <input
                                    ref={photoInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handlePhotosUpload}
                                    className="hidden"
                                />
                                <button
                                    onClick={() => photoInputRef.current?.click()}
                                    disabled={uploadingImages}
                                    className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-md hover:bg-zinc-700 transition flex items-center gap-2 mb-3"
                                >
                                    <MdImage /> {uploadingImages ? 'Uploading...' : 'Add Photos'}
                                </button>

                                {form.photos.length > 0 && (
                                    <div className="grid grid-cols-4 gap-2">
                                        {form.photos.map((photo, index) => (
                                            <div key={index} className="relative aspect-square">
                                                <Image src={photo} alt={`Photo ${index + 1}`} fill className="object-cover rounded-md" />
                                                <button
                                                    onClick={() => removePhoto(index)}
                                                    className="absolute -top-2 -right-2 p-1 bg-red-600 rounded-full hover:bg-red-700"
                                                >
                                                    <MdClose className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm opacity-70 block mb-2">Event Visibility</label>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setForm(prev => ({ ...prev, isPublic: false }))}
                                            className={`px-3 py-2 rounded-md border flex items-center gap-2 ${
                                                !form.isPublic ? 'border-white' : 'border-zinc-700 opacity-70'
                                            }`}
                                        >
                                            <MdLock /> Private
                                        </button>
                                        <button
                                            onClick={() => setForm(prev => ({ ...prev, isPublic: true }))}
                                            className={`px-3 py-2 rounded-md border flex items-center gap-2 ${
                                                form.isPublic ? 'border-white' : 'border-zinc-700 opacity-70'
                                            }`}
                                        >
                                            <MdPublic /> Public
                                        </button>
                                    </div>
                                    <p className="mt-2 text-xs opacity-60">
                                        Private events are only visible to invited users.
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm opacity-70 block mb-2">Max Attendees</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="1000"
                                        value={form.maxAttendees}
                                        onChange={(e) => setForm(prev => ({ ...prev, maxAttendees: parseInt(e.target.value) || 20 }))}
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 focus:outline-none focus:border-zinc-600"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-sm opacity-70 block mb-2">Attendee List Visibility</label>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setForm(prev => ({ ...prev, showAttendeeList: true }))}
                                        className={`px-3 py-2 rounded-md border flex items-center gap-2 ${
                                            form.showAttendeeList ? 'border-white' : 'border-zinc-700 opacity-70'
                                        }`}
                                    >
                                        <MdVisibility /> Show
                                    </button>
                                    <button
                                        onClick={() => setForm(prev => ({ ...prev, showAttendeeList: false }))}
                                        className={`px-3 py-2 rounded-md border flex items-center gap-2 ${
                                            !form.showAttendeeList ? 'border-white' : 'border-zinc-700 opacity-70'
                                        }`}
                                    >
                                        <MdVisibilityOff /> Hide
                                    </button>
                                </div>
                                <p className="mt-2 text-xs opacity-60">
                                    Control whether attendees can see who else is going.
                                </p>
                            </div>

                            <div className="flex items-center justify-between border-t border-zinc-800 pt-6">
                                <button
                                    onClick={() => handleSaveEvent('draft')}
                                    disabled={!form.title || uploadingImages}
                                    className="relative py-2 px-4 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] overflow-hidden group hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span className="relative z-10">Save Draft</span>
                                    <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                                </button>
                                <button
                                    onClick={() => handleSaveEvent('published')}
                                    disabled={!form.title || !form.dateTime || !form.location || uploadingImages}
                                    className="relative bg-[#fe3e00] py-2 px-4 font-medium text-white border-[#fe3e00] border-[2px] overflow-hidden group hover:text-[#fe3e00] hover:border-white disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span className="relative z-10 flex items-center">
                                        <MdCheckCircle className="w-5 h-5 mr-2" /> Publish Event
                                    </span>
                                    <span className="absolute inset-0 bg-white scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Event Detail Modal */}
            {openDetail && selectedEvent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/70" onClick={() => setOpenDetail(false)} />
                    <div className="relative w-full max-w-3xl bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden max-h-[90vh] overflow-y-auto">
                        <div className="relative h-56 w-full">
                            {selectedEvent.coverImage ? (
                                <Image src={selectedEvent.coverImage} alt={selectedEvent.title} fill className="object-cover" />
                            ) : (
                                <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                                    <MdImage className="w-12 h-12 opacity-50" />
                                </div>
                            )}
                            <div className="absolute top-3 left-3 flex items-center gap-2">
                                <span className={`px-2 py-1 text-xs rounded-md flex items-center gap-1 ${
                                    selectedEvent.isPublic ? "bg-[#fe3e00] text-white" : "bg-white text-black"
                                }`}>
                                    {selectedEvent.isPublic ? <MdPublic /> : <MdLock />}
                                    {selectedEvent.isPublic ? "Public Event" : "Private Event"}
                                </span>
                                <span className={`px-2 py-1 text-xs rounded-md ${
                                    selectedEvent.status === 'published'
                                        ? 'bg-green-600/80 text-white'
                                        : 'bg-yellow-600/80 text-white'
                                }`}>
                                    {selectedEvent.status === 'published' ? 'Published' : 'Draft'}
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
                            <h3 className="text-2xl font-bold">{selectedEvent.title}</h3>
                            <p className="opacity-70 mt-1">Hosted by you</p>

                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm opacity-90">
                                <div className="flex items-center gap-2">
                                    <MdCalendarToday /> {new Date(selectedEvent.dateTime).toLocaleString()}
                                </div>
                                <div className="flex items-center gap-2">
                                    <MdLocationOn /> {selectedEvent.location}
                                </div>
                                <div className="flex items-center gap-2">
                                    <MdPeople /> {selectedEvent.currentAttendees}/{selectedEvent.maxAttendees} Going
                                </div>
                            </div>

                            {selectedEvent.description && (
                                <p className="mt-4 opacity-90">{selectedEvent.description}</p>
                            )}

                            {selectedEvent.photos.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="text-lg font-semibold mb-2">Photos</h4>
                                    <div className="grid grid-cols-3 gap-3">
                                        {selectedEvent.photos.map((photo, index) => (
                                            <div key={index} className="aspect-video relative">
                                                <Image src={photo} alt={`Photo ${index + 1}`} fill className="object-cover rounded-md" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="mt-6 flex items-center justify-between border-t border-zinc-800 pt-6">
                                <button
                                    onClick={() => handleEditEvent(selectedEvent)}
                                    className="relative py-2 px-4 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] overflow-hidden group hover:text-white"
                                >
                                    <span className="relative z-10 flex items-center">
                                        <MdEdit className="w-5 h-5 mr-2" />
                                        Edit Event
                                    </span>
                                    <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
                                </button>

                                <div className="text-xs opacity-70">
                                    {selectedEvent.showAttendeeList ? 'Attendee list visible' : 'Attendee list hidden'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
