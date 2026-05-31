"use client";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import Link from "next/link";
import Image from "next/image";
import {
    MdAdd,
    MdCalendarToday,
    MdPublic,
    MdLock,
    MdPeople,
    MdLocationOn,
    MdEdit,
    MdDelete,
    MdShare,
    MdContentCopy,
    MdMoreVert,
    MdVisibility,
    MdEvent,
    MdSearch,
    MdFilterList,
    MdDrafts,
    MdEventAvailable,
    MdCancel,
    MdCheckCircle,
    MdClose,
    MdImage,
    MdQrCodeScanner,
    MdChevronRight
} from "react-icons/md";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Timestamp,
    serverTimestamp,
    collection,
    addDoc,
    getDoc,
    doc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    orderBy,
    where,
    increment,
    arrayUnion
} from "firebase/firestore";
import { auth, db } from "@/lib/firebaseConfig";
import { useRouter } from "next/navigation";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Event as MyEvent } from "@/types/events";
import type { FormData } from "@/types/formdata";
//@ts-ignore
import * as geohash from "ngeohash"; 
import {handleAddToCalendar} from '@/utils/events';
import NavbarPage from "@/components/NavbarPage"


export default function MyEventsPage() {
    // Core states
    const [userId, setUserId] = useState<string | null>(null);
    const [user, setUser] = useState<any>(null);
    const [events, setEvents] = useState<MyEvent[]>([]);
    const [filteredEvents, setFilteredEvents] = useState<MyEvent[]>([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("all");
    const [userGeo, setUserGeoHash] = useState<string | null>(null);
    // Modal states
    const [openCreate, setOpenCreate] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [openShare, setOpenShare] = useState(false);
    const [openQR, setOpenQR] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<MyEvent | null>(null);
    const [qrEvent, setQrEvent] = useState<MyEvent | null>(null);
    // Search and filter states
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [openDetail, setOpenDetail] = useState(false);
    const [currEvent, setCurrEvent] = useState<MyEvent | null>(null);
    const router = useRouter();

    // Form state
    const [formData, setFormData] = useState<FormData>({
    title: "",
    dateTime: "",
    dateTimeEnd: "",
    address: "",
    plan: "",
    about: "",
    visibility: "public",
    maxAttendees: 0,
    attendeeListVisibility: "show",
    whoCanSee: "anyone",
    });


    const [selectedImages, setSelectedImages] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState<any>({});

    // Fetch user's events
    const fetchMyEvents = async (uid: string) => {
        try {
            setLoading(true);
            const eventsRef = collection(db, "events", uid, "userEvents");
            const q = query(eventsRef, orderBy("createdAt", "desc"));
            const querySnapshot = await getDocs(q);

            const userEvents: MyEvent[] = [];
            querySnapshot.forEach((doc) => {
                userEvents.push({ id: doc.id, ...doc.data() } as MyEvent);
            });

            setEvents(userEvents);
            filterEvents(userEvents, activeTab, searchQuery);
        } catch (error) {
            console.error("Error fetching events:", error);
        } finally {
            setLoading(false);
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

    const handleShowQR = (event: MyEvent) => {
        setQrEvent(event);
        setOpenQR(true);
    };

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

    // Render photo upload section
    const renderPhotoUpload = () => (
        <div className="space-y-2">
            <Label className="text-sm opacity-70">Photos</Label>
            <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="aspect-video relative">
                        {selectedImages[i] ? (
                            <div className="relative w-full h-full">
                                <img
                                    src = {
                                        typeof selectedImages[i] === 'string'
                                        ? selectedImages[i]
                                        : URL.createObjectURL(selectedImages[i] as any)
                                    }
                                    alt={`Upload ${i + 1}`}
                                    className="w-full h-full object-cover rounded-md"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeImage(i)}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 text-xs"
                                >
                                    <MdClose className="w-3 h-3" />
                                </button>
                            </div>
                        ) : (
                            <label className="aspect-video bg-zinc-900 border border-dashed border-zinc-700 rounded-md flex items-center justify-center text-sm opacity-70 cursor-pointer hover:border-zinc-600">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                    multiple
                                />
                                <MdImage className="mr-2" /> Add
                            </label>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );

    // Render plan and visibility section
    const renderPlanVisibility = () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label className="text-sm opacity-70">Event Visibility</Label>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => handleButtonSelect("visibility", "private")}
                        className={`px-3 py-2 rounded-md border flex-1 flex items-center justify-center gap-2 ${formData.visibility === "private" ? "border-white bg-white/10" : "border-zinc-700 opacity-70"
                            }`}
                    >
                        <MdLock className="w-4 h-4" /> Private
                    </button>
                    <button
                        type="button"
                        onClick={() => handleButtonSelect("visibility", "public")}
                        disabled={formData.plan === "free"}
                        className={`px-3 py-2 rounded-md border flex-1 flex items-center justify-center gap-2 ${formData.visibility === "public" ? "border-white bg-white/10" : "border-zinc-700 opacity-70"
                            } disabled:opacity-30 disabled:cursor-not-allowed`}
                    >
                        <MdPublic className="w-4 h-4" /> Public
                    </button>
                </div>
                <p className="text-xs opacity-60">Open/Public available on paid plans.</p>
            </div>
        </div>
    );

    // Render attendee settings section
    const renderAttendeeSettings = () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label className="text-sm opacity-70">Max Attendees</Label>
                <Input
                    name="maxAttendees"
                    value={formData.maxAttendees}
                    onChange={handleInputChange}
                    placeholder="e.g., 20"
                    type="number"
                    min="1"
                    className={`bg-zinc-900 border-zinc-800 focus:border-zinc-600 ${formErrors.maxAttendees ? 'border-red-500' : ''
                        }`}
                />
                {formErrors.maxAttendees && <p className="text-red-500 text-xs">{formErrors.maxAttendees}</p>}
                <p className="text-xs opacity-60">Event auto-hides when full.</p>
            </div>
            <div className="space-y-2">
                <Label className="text-sm opacity-70">Attendee List Visibility</Label>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => handleButtonSelect("attendeeListVisibility", "show")}
                        className={`px-3 py-2 rounded-md border flex-1 ${formData.attendeeListVisibility === "show" ? "border-white bg-white/10" : "border-zinc-700 opacity-70"
                            }`}
                    >
                        Show
                    </button>
                    <button
                        type="button"
                        onClick={() => handleButtonSelect("attendeeListVisibility", "hide")}
                        className={`px-3 py-2 rounded-md border flex-1 ${formData.attendeeListVisibility === "hide" ? "border-white bg-white/10" : "border-zinc-700 opacity-70"
                            }`}
                    >
                        Hide
                    </button>
                </div>
                <p className="text-xs opacity-60">Visible to people marked "Going".</p>
            </div>
        </div>
    );

    // // Render who can see section
    // const renderWhoCanSee = () => (
    //     <div className="space-y-2">
    //         <Label className="text-sm opacity-70">Who can see you're going</Label>
    //         <div className="flex gap-2">
    //             <button
    //                 type="button"
    //                 onClick={() => handleButtonSelect("whoCanSee", "anyone")}
    //                 className={`px-3 py-2 rounded-md border flex-1 ${formData.whoCanSee === "anyone" ? "border-white bg-white/10" : "border-zinc-700 opacity-70"
    //                     }`}
    //             >
    //                 Anyone
    //             </button>
    //             <button
    //                 type="button"
    //                 onClick={() => handleButtonSelect("whoCanSee", "linked")}
    //                 className={`px-3 py-2 rounded-md border flex-1 ${formData.whoCanSee === "linked" ? "border-white bg-white/10" : "border-zinc-700 opacity-70"
    //                     }`}
    //             >
    //                 Linked
    //             </button>
    //         </div>
    //     </div>
    // );


    // Fetch user profile
    const fetchUser = async (uid: string) => {
        try {
            const userRef = doc(db, "users", uid);
            const userSnapshot = await getDoc(userRef);
            if (userSnapshot.exists()) {
                setUser(userSnapshot.data());
            }
        } catch (error) {
            console.error("Error fetching user:", error);
        }
    };

    // Filter events based on tab and search
    const filterEvents = (eventList: MyEvent[], tab: string, search: string) => {
        let filtered = eventList;

        // Filter by search query
        if (search.trim()) {
            filtered = filtered.filter(event =>
                event.title.toLowerCase().includes(search.toLowerCase()) ||
                event.address.toLowerCase().includes(search.toLowerCase()) ||
                event.about?.toLowerCase().includes(search.toLowerCase())
            );
        }

        setFilteredEvents(filtered);
    };

    // Handle search
    const handleSearch = (query: string) => {
        setSearchQuery(query);
        filterEvents(events, activeTab, query);
    };

    // Handle tab change
    const handleTabChange = (tab: string) => {
        setActiveTab(tab);
        filterEvents(events, tab, searchQuery);
    };


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement, MouseEvent>, isDraft = false) => {
        e.preventDefault();

        // if (!isDraft && !validateForm()) {
        //     return;
        // }

        setIsSubmitting(true);


        try {
            if (!userId) {
                throw new Error("User not authenticated");
            }
            const userLocationRef = doc(db, "userLocations", userId);
            const userLocationSnapshot = await getDoc(userLocationRef);


            let userLocationData = null;
            if (userLocationSnapshot.exists()) {
                userLocationData = userLocationSnapshot.data();
                console.log("User location data retrieved:", userLocationData);
            }

            console.log("User data:", user);

            const eventData: MyEvent = {
                // ...formData,
                plan: formData.plan || "free",
                visibility: formData.visibility,
                title: formData.title,
                maxAttendees: formData.maxAttendees,
                dateTime: formData.dateTime,
                attendeeListVisibility: formData.attendeeListVisibility,
                showAttendees: formData.attendeeListVisibility === "show",
                end: formData.dateTimeEnd,
                createdBy: userId!,
                about: formData.about,
                host: user?.displayName || "Unknown",
                going: 1, // Host is going by default
                attendees: [{
                    userId: userId!,
                    name: user?.displayName || "Unknown",
                    profilePic: user?.photos?.[0] || "",
                    joinedAt: new Date(),
                }],
                when: formData.dateTime,
                address: formData.address,
                max: formData.maxAttendees,
                type: formData.visibility === "public" ? "public" : "private",
                cover: selectedImages[0] || "",
                images: selectedImages,
                geohash: userLocationData ? userLocationData.geohash : null,
                latitude: userLocationData ? userLocationData.latitude : null,
                longitude: userLocationData ? userLocationData.longitude : null,
                updatedAt: serverTimestamp(),
                createdAt: serverTimestamp(),
            };

            console.log("Event data is going to be saved:", eventData);

            const userEventsRef = collection(db, "events", userId, "userEvents");
            const docRef = await addDoc(userEventsRef, eventData);
            await updateDoc(docRef, { id: docRef.id });
            await fetchMyEvents(userId);


            // Reset form and close modal
            resetForm();

            alert(isDraft ? "Draft saved successfully!" : "Event published successfully!");

        } catch (error) {
            console.error("Error creating event:", error);
            alert("Error creating event. Please try again.");
        } finally {
            setIsSubmitting(false);
            setOpenCreate(false);
        }
    };

    // Form handlers
    const handleInputChange = (e: any) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (formErrors[name]) {
            setFormErrors((prev: any) => ({
                ...prev,
                [name]: ""
            }));
        }
    };

    const handleButtonSelect = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        if (field === "plan" && value === "free") {
            setFormData(prev => ({ ...prev, visibility: "private" }));
        }
    };

    // Image upload handler
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;

        const files = Array.from(e.target.files);
        try {
            const uploadedUrls = await Promise.all(files.map((file) => uploadToImgBB(file)));
            setSelectedImages((prev) => {
                const newImages = [...prev];
                uploadedUrls.forEach((url, idx) => {
                    newImages[idx] = url;
                });
                return newImages;
            });
        } catch (error) {
            console.error("Error uploading images:", error);
            alert("Failed to upload images. Please try again.");
        }
    };

    const removeImage = (index: number) => {
        setSelectedImages(prev => prev.filter((_, i) => i !== index));
    };

    // Upload to ImgBB
    const uploadToImgBB = async (file: File): Promise<string> => {
        const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
        if (!apiKey) throw new Error("ImgBB API key is missing!");

        const formData = new FormData();
        formData.append("image", file);

        const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
            method: "POST",
            body: formData,
        });

        const data = await res.json();

        if (!data.success) {
            throw new Error(data.error?.message || "Upload failed");
        }

        return data.data.url;
    };

    // Form validation
    const validateForm = () => {
        const errors: any = {};

        if (!formData.title.trim()) {
            errors.title = "Title is required";
        }

        if (!formData.dateTime.trim()) {
            errors.dateTime = "Date & Time is required";
        }

        if (!formData.address.trim()) {
            errors.address = "Location is required";
        }

        if (!formData.about.trim()) {
            errors.about = "Event description is required";
        }

        if (!formData.maxAttendees) {
            errors.maxAttendees = "Max attendees is required";
        } else if (isNaN(Number(formData.maxAttendees)) || formData.maxAttendees <= 0) {
            errors.maxAttendees = "Max attendees must be a positive number";
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // CRUD Operations
    const handleCreateEvent = async (e: any, isDraft = false) => {
        e.preventDefault();

        if (!isDraft && !validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            const userLocationRef = doc(db, "userLocations", userId!);
            const userLocationSnapshot = await getDoc(userLocationRef);

            let userLocationData = null;
            if (userLocationSnapshot.exists()) {
                userLocationData = userLocationSnapshot.data();
            }

            const eventData: MyEvent = {
                ...formData,
                end: formData.dateTimeEnd,
                createdBy: userId!,
                host: user?.displayName || "Unknown",
                going: 1,
                attendees: [{
                    userId: userId!,
                    name: user?.displayName || "Unknown",
                    profilePic: user?.photos?.[0] || "",
                    joinedAt: new Date(),
                }],
                when: formData.dateTime,
                address: formData.address,
                max: formData.maxAttendees,
                type: formData.visibility === "public" ? "public" : "private",
                cover: selectedImages[0] || "",
                images: selectedImages,
                geohash: userLocationData ? userLocationData.geohash : null,
                latitude: userLocationData ? userLocationData.latitude : null,
                longitude: userLocationData ? userLocationData.longitude : null,
                showAttendees : formData.attendeeListVisibility === "show",
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            };

            const eventsRef = collection(db, "events", userId!, "userEvents");
            const docRef = await addDoc(eventsRef, eventData);
            await updateDoc(docRef, { id: docRef.id });

            resetForm();
            setOpenCreate(false);
            await fetchMyEvents(userId!);

            alert(isDraft ? "Draft saved successfully!" : "Event created successfully!");

        } catch (error) {
            console.error("Error creating event:", error);
            alert("Error creating event. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdateEvent = async (e: any) => {
        e.preventDefault();

        if (!validateForm() || !selectedEvent) {
            return;
        }

        setIsSubmitting(true);

        try {
            const eventRef = doc(db, "events", userId!, "userEvents", selectedEvent.id!);
            const updateData = {
                ...formData,
                plan: formData.plan || "free",
                when: Timestamp.fromDate(new Date(formData.dateTime)),
                address: formData.address,
                max: formData.maxAttendees,
                type: formData.visibility === "public" ? "public" : "private",
                cover: selectedImages[0] || selectedEvent.cover,
                images: selectedImages.length > 0 ? selectedImages : selectedEvent.images,
                updatedAt: serverTimestamp(),
            };

            console.log("Updating event with data:");
            console.log(updateData);
            await updateDoc(eventRef, updateData);

            resetForm();
            setOpenEdit(false);
            setSelectedEvent(null);
            await fetchMyEvents(userId!);

            alert("Event updated successfully!");

        } catch (error) {
            console.error("Error updating event:", error);
            alert("Error updating event. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteEvent = async () => {
        if (!selectedEvent) return;

        try {
            const eventRef = doc(db, "events", userId!, "userEvents", selectedEvent.id!);
            await deleteDoc(eventRef);

            setOpenDelete(false);
            setSelectedEvent(null);
            await fetchMyEvents(userId!);

            alert("Event deleted successfully!");
        } catch (error) {
            console.error("Error deleting event:", error);
            alert("Error deleting event. Please try again.");
        }
    };

    const handleStatusChange = async (event: MyEvent, newStatus: string) => {
        try {
            const eventRef = doc(db, "events", userId!, "userEvents", event.id!);
            await updateDoc(eventRef, {
                status: newStatus,
                updatedAt: serverTimestamp()
            });

            await fetchMyEvents(userId!);
            alert(`Event ${newStatus} successfully!`);
        } catch (error) {
            console.error("Error updating event status:", error);
            alert("Error updating event status. Please try again.");
        }
    };

    // Modal handlers
    const openEditModal = (event: MyEvent) => {
        setSelectedEvent(event);
        setFormData({
            title: event.title,
            dateTime: event.when,
            dateTimeEnd: event.end,
            address: event.address,
            about: event.about || "",
            visibility: event.type,
            maxAttendees: event.max,
            attendeeListVisibility: event.showAttendees ? "show" : "hide",
            plan: event.plan,
            whoCanSee: "anyone"
        });
        setSelectedImages(event.images);
        setOpenEdit(true);
    };

    const openDeleteModal = (event: MyEvent) => {
        setSelectedEvent(event);
        setOpenDelete(true);
    };

    const openShareModal = (event: MyEvent) => {
        setSelectedEvent(event);
        setOpenShare(true);
    };

    const openQRModal = (event: MyEvent) => {
        setSelectedEvent(event);
        setOpenQR(true);
    };

    const resetForm = () => {
        setFormData({
            title: "",
            dateTime: "",
            dateTimeEnd: "",
            address: "",
            about: "",
            plan: "free",
            visibility: "private",
            maxAttendees: 0,
            attendeeListVisibility: "show",
            whoCanSee: "anyone",
        });
        setSelectedImages([]);
        setFormErrors({});
        setIsSubmitting(false);
    };

    // Share handlers
    const copyEventLink = (event: MyEvent) => {
        const eventUrl = `${window.location.origin}/events?eventId=${event.id}&hostId=${event.createdBy}`;
        navigator.clipboard.writeText(eventUrl);
        alert("Event link copied to clipboard!");
    };

    const handleJoinEvent = async (event: MyEvent, userId: string | null, user: any) => {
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
        setEvents(prevEvents =>
            prevEvents.map(ev =>
                ev.id === event.id
                    ? {
                        ...ev,
                        going: (ev.going || 0) + 1,
                        attendees: [
                            ...(ev.attendees || []),
                            {
                                userId: userId!, // guaranteed string
                                name: user?.displayName || "Unknown",
                                profilePic: user?.photos?.[0] || "",
                                joinedAt: new Date(),
                            },
                        ],
                    }
                    : ev
            )
        );

        await fetchMyEvents(userId!);

        alert(`You joined "${event.title}" successfully!`);
    } catch (error) {
        console.error("Error joining event:", error);
        alert("Failed to join event. Please try again.");
    } finally {
        setOpenDetail(false);
    }
};


    const shareEvent = async (event: MyEvent) => {
        const eventUrl = `${window.location.origin}/events?eventId=${event.id}&hostId=${event.createdBy}`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: event.title,
                    text: `Join "${event.title}" event`,
                    url: eventUrl
                });
            } catch (error) {
                console.log("Share cancelled");
            }
        } else {
            copyEventLink(event);
        }
    };

    // Effects
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                router.push("/login");
                return;
            }

            setUserId(user.uid);
            await fetchUser(user.uid);
            await fetchMyEvents(user.uid);
            await fetchUserGeoHash(user.uid);
        });

        return () => unsubscribe();
    }, [router]);

    const getStatusColor = (status?: string) => {
        switch (status) {
            case "active":
                return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
            case "draft":
                return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
            case "cancelled":
                return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
            case "completed":
                return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
            default:
                return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
        }
    };

    return (
        <div className="text-white font-body min-h-screen w-screen bg-black p-4 md:p-4 md:pl-12 md:pr-12">
            {/* Top Navigation */}
            <NavbarPage />
            <nav className="flex flex-row justify-between items-center w-full mb-6">
                <Link href="/">
                    {/* <div className="flex flex-row justify-around items-center">
                        <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">d8</h6>
                        <h6 className="text-white text-2xl md:text-3xl">byte</h6>
                    </div> */}
                </Link>
                <div className="flex items-center gap-3">
                    <Link href="/events">
                        <Button variant="outline" className="border-[#fe3e00] text-[#fe3e00] hover:bg-[#fe3e00] hover:text-white">
                            <MdEvent className="w-4 h-4 mr-2" />
                            All Events
                        </Button>
                    </Link>
                    <Button
                        onClick={() => setOpenCreate(true)}
                        className="bg-[#fe3e00] hover:bg-[#fe3e00]/90 text-white"
                    >
                        <MdAdd className="w-4 h-4 mr-2" />
                        Create Event
                    </Button>
                </div>
            </nav>

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-heading font-bold leading-tight mb-4">
                    My <span className="text-[#fe3e00]">Events</span>
                </h1>
                <p className="text-lg opacity-70 max-w-2xl">
                    Manage all your events in one place. Create, edit, share, and track your events with ease.
                </p>
            </div>

            {/* Search and Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <MdSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                        type="text"
                        placeholder="Search events..."
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        className="pl-10 bg-zinc-900 border-zinc-800 focus:border-zinc-600"
                    />
                </div>
            </div>
            {/* Events Grid */}
            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#fe3e00] mx-auto mb-4"></div>
                        <p className="text-gray-400">Loading your events...</p>
                    </div>
                </div>
            ) : filteredEvents.length === 0 ? (
                <div className="text-center py-12">
                    <MdEvent className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-400 mb-2">
                        {searchQuery ? "No events found" : "No events yet"}
                    </h3>
                    <p className="text-gray-500 mb-6">
                        {searchQuery
                            ? "Try adjusting your search terms"
                            : "Create your first event to get started"
                        }
                    </p>
                    {!searchQuery && (
                        <Button
                            onClick={() => setOpenCreate(true)}
                            className="bg-[#fe3e00] hover:bg-[#fe3e00]/90 text-white"
                        >
                            <MdAdd className="w-4 h-4 mr-2" />
                            Create Your First Event
                        </Button>
                    )}
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredEvents.map((event) => (
                        <div key={event.id} className="relative bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition">
                            {/* Event Cover Image */}
                            <div className="relative h-44 w-full">
                                <Image
                                    src={event.cover || "/placeholder-event.jpg"}
                                    alt={event.title}
                                    fill
                                    className="object-cover"
                                />
                                <div className="absolute top-3 left-3 flex items-center gap-2">
                                    <Badge className={event.type === "public" ? "bg-[#fe3e00] text-white" : "bg-white text-black"}>
                                        {event.type === "public" ? <MdPublic className="w-3 h-3 mr-1" /> : <MdLock className="w-3 h-3 mr-1" />}
                                        {event.type === "public" ? "Public" : "Private"}
                                    </Badge>
                                </div>

                                {/* Actions Menu */}
                                <div className="absolute top-3 right-3">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="sm" className="bg-black/50 hover:bg-black/70 text-white">
                                                <MdMoreVert className="w-4 h-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800">
                                            <DropdownMenuItem onClick={() => openEditModal(event)}>
                                                <MdEdit className="w-4 h-4 mr-2" />
                                                Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => openShareModal(event)}>
                                                <MdShare className="w-4 h-4 mr-2" />
                                                Share
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => openQRModal(event)}>
                                                <MdQrCodeScanner className="w-4 h-4 mr-2" />
                                                QR Code
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                onClick={() => openDeleteModal(event)}
                                                className="text-red-400 focus:text-red-400"
                                            >
                                                <MdDelete className="w-4 h-4 mr-2" />
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>

                            {/* Event Info */}
                                <div className="p-4">
                                    <h3 className="text-lg font-semibold">{event.title}</h3>
                                    <p className="text-sm opacity-70">Hosted by {event.host}</p>
                                    <div className="mt-3 space-y-1 text-sm opacity-80">
                                        <p className="flex items-center gap-2">
                                            <MdLocationOn className="opacity-70" /> {event.address}
                                        </p>
                                        <p>{new Date(event.when).toLocaleString("en-GB", { 
                                            day: "numeric", month: "long", year: "numeric", 
                                            hour: "2-digit", minute: "2-digit", second: "2-digit", 
                                            hour12: false, timeZoneName: "short" 
                                        }).replace(",", " at")}</p>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-sm">
                                            <MdPeople />
                                            <span>{event.going}/{event.max}</span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => { setOpenDetail(true); setCurrEvent(event); }}
                                                className="text-[#fe3e00] hover:underline flex items-center gap-1"
                                            >
                                                View <MdChevronRight />
                                            </button>

                                            {/* QR Button */}
                                            <button
                                                onClick={() => handleShowQR(event)}
                                                className="text-white bg-zinc-800 hover:bg-zinc-700 px-2 py-1 rounded-md text-sm flex items-center gap-1"
                                            >
                                                <MdQrCodeScanner /> QR
                                            </button>
                                        </div>
                                    </div>
                                </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Event Dialog */}
            <Dialog open={openCreate} onOpenChange={setOpenCreate}>
                <DialogContent className="max-w-xl bg-zinc-950 border-zinc-800 text-white max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Create Event</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
                        {/* Basic Info */}
                        <div className="space-y-2">
                            <Label className="text-sm opacity-70">Title</Label>
                            <Input
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                placeholder="e.g., Rooftop Mixer"
                                className={`bg-zinc-900 border-zinc-800 focus:border-zinc-600 ${formErrors.title ? 'border-red-500' : ''
                                    }`}
                            />
                            {formErrors.title && <p className="text-red-500 text-xs">{formErrors.title}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Start Date & Time */}
                        <div className="space-y-4">
                            <Label className="text-sm opacity-70">Start Date & Time</Label>
                            <DatePicker
                            selected={formData.dateTime ? new Date(formData.dateTime) : null}
                            onChange={(date) => {
                                if (!date) return;

                                console.log("Start Date selected:", date);
                                const options: Intl.DateTimeFormatOptions = {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit",
                                hour12: false,
                                timeZoneName: "short",
                                };

                                const formatted = date.toLocaleString("en-GB", options);
                                const output = formatted.replace(",", " at");

                                console.log("Formatted Start Date:", output);
                                setFormData((prev) => ({ ...prev, dateTime: date.toISOString() }));
                            }}
                            showTimeSelect
                            dateFormat="Pp"
                            className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2 text-sm"
                            />
                        </div>

                        {/* End Date & Time */}
                        <div className="space-y-4">
                            <Label className="text-sm opacity-70">End Date & Time</Label>
                            <DatePicker
                            selected={formData.dateTimeEnd ? new Date(formData.dateTimeEnd) : null}
                            onChange={(date) => {
                                if (!date) return;

                                console.log("End Date selected:", date);
                                const options: Intl.DateTimeFormatOptions = {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit",
                                hour12: false,
                                timeZoneName: "short",
                                };

                                const formatted = date.toLocaleString("en-GB", options);
                                const output = formatted.replace(",", " at");

                                console.log("Formatted End Date:", output);
                                setFormData((prev) => ({ ...prev, dateTimeEnd: date.toISOString() }));
                            }}
                            showTimeSelect
                            dateFormat="Pp"
                            className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2 text-sm"
                            />
                        </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm opacity-70">Address</Label>
                            <Input
                                name="address"
                                value={formData.address}
                                onChange={handleInputChange}
                                placeholder="e.g., Rooftop Mixer"
                                className={`bg-zinc-900 border-zinc-800 focus:border-zinc-600 ${formErrors.address ? 'border-red-500' : ''
                                }`}
                            />
                            {formErrors.address && <p className="text-red-500 text-xs">{formErrors.address}</p>}
                        </div>


                        <div className="space-y-2">
                            <Label className="text-sm opacity-70">About</Label>
                            <Textarea
                                name="about"
                                value={formData.about}
                                onChange={handleInputChange}
                                placeholder="Describe your event..."
                                rows={4}
                                className={`bg-zinc-900 border-zinc-800 focus:border-zinc-600 resize-none ${formErrors.about ? 'border-red-500' : ''
                                    }`}
                            />
                            {formErrors.about && <p className="text-red-500 text-xs">{formErrors.about}</p>}
                        </div>

                        {/* Photo Upload */}
                        {renderPhotoUpload()}

                        {/* Plan and Visibility */}
                        {renderPlanVisibility()}

                        {/* Attendee Settings */}
                        {renderAttendeeSettings()}

                        {/* Who Can See */}
                        {/* {renderWhoCanSee()} */}

                        <DialogFooter className="gap-2">
                            {/* <Button
                                type="button"
                                onClick={(e) => handleSubmit(e, true)}
                                disabled={isSubmitting}
                                variant="outline"
                                className="text-[#fe3e00] border-[#fe3e00] hover:bg-[#fe3e00] hover:text-white"
                            >
                                {isSubmitting ? "Saving..." : "Save Draft"}
                            </Button> */}
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-[#fe3e00] hover:bg-[#fe3e00]/90 text-white"
                            >
                                <MdCheckCircle className="w-4 h-4 mr-2" />
                                {isSubmitting ? "Publishing..." : "Publish"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Event Dialog */}
            <Dialog open={openEdit} onOpenChange={setOpenEdit}>
                <DialogContent className="max-w-2xl bg-zinc-950 border-zinc-800 text-white max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Event</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleUpdateEvent} className="space-y-6">
                        {/* Same form fields as create */}
                        <div className="space-y-2">
                            <Label className="text-sm opacity-70">Title</Label>
                            <Input
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                placeholder="e.g., Rooftop Mixer"
                                className={`bg-zinc-900 border-zinc-800 focus:border-zinc-600 ${formErrors.title ? 'border-red-500' : ''
                                    }`}
                            />
                            {formErrors.title && <p className="text-red-500 text-xs">{formErrors.title}</p>}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Start Date & Time */}
                        <div className="space-y-2">
                            <Label className="text-sm opacity-70">Start Date & Time</Label>
                            <DatePicker
                                selected={formData.dateTime ? new Date(formData.dateTime) : null}
                                onChange={(date) => {
                                    if (!date) return;
                                    setFormData(prev => ({ ...prev, startDateTime: date.toISOString() }));
                                }}
                                showTimeSelect
                                dateFormat="Pp"
                                className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2 text-sm text-white"
                            />
                        </div>

                        {/* End Date & Time */}
                        <div className="space-y-2">
                            <Label className="text-sm opacity-70">End Date & Time</Label>
                            <DatePicker
                                selected={formData.dateTimeEnd ? new Date(formData.dateTimeEnd) : null}
                                onChange={(date) => {
                                    if (!date) return;
                                    setFormData(prev => ({ ...prev, endDateTime: date.toISOString() }));
                                }}
                                showTimeSelect
                                dateFormat="Pp"
                                className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2 text-sm text-white"
                            />
                        </div>


                            <div className="space-y-2">
                                <Label className="text-sm opacity-70">Address</Label>
                                <Input
                                    name="location"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    placeholder="Downtown Skyline, BLK 9"
                                    className={`bg-zinc-900 border-zinc-800 focus:border-zinc-600 ${formErrors.address ? 'border-red-500' : ''
                                        }`}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm opacity-70">About</Label>
                            <Textarea
                                name="about"
                                value={formData.about}
                                onChange={handleInputChange}
                                placeholder="Describe your event..."
                                rows={4}
                                className={`bg-zinc-900 border-zinc-800 focus:border-zinc-600 resize-none ${formErrors.about ? 'border-red-500' : ''
                                    }`}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm opacity-70">Max Attendees</Label>
                            <Input
                                name="maxAttendees"
                                value={formData.maxAttendees}
                                onChange={handleInputChange}
                                placeholder="e.g., 20"
                                type="number"
                                min="1"
                                className={`bg-zinc-900 border-zinc-800 focus:border-zinc-600 ${formErrors.maxAttendees ? 'border-red-500' : ''
                                    }`}
                            />
                        </div>

                        <DialogFooter className="gap-2">
                            <Button
                                type="button"
                                onClick={() => {
                                    setOpenEdit(false);
                                    resetForm();
                                }}
                                variant="outline"
                                className="border-zinc-600 text-zinc-400 hover:bg-zinc-800"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-[#fe3e00] hover:bg-[#fe3e00]/90 text-white"
                            >
                                {isSubmitting ? "Updating..." : "Update Event"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={openDelete} onOpenChange={setOpenDelete}>
                <DialogContent className="max-w-md bg-zinc-950 border-zinc-800 text-white">
                    <DialogHeader>
                        <DialogTitle>Delete Event</DialogTitle>
                    </DialogHeader>

                    {selectedEvent && (
                        <div className="space-y-4">
                            <p className="text-gray-300">
                                Are you sure you want to delete "{selectedEvent.title}"? This action cannot be undone.
                            </p>

                            {selectedEvent.going > 1 && (
                                <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-3">
                                    <p className="text-yellow-300 text-sm">
                                        ⚠️ This event has {selectedEvent.going - 1} other attendee(s).
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            onClick={() => setOpenDelete(false)}
                            variant="outline"
                            className="border-zinc-600 text-zinc-400 hover:bg-zinc-800"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDeleteEvent}
                            className="bg-red-600 hover:bg-red-700 text-white"
                        >
                            <MdDelete className="w-4 h-4 mr-2" />
                            Delete Event
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Share Event Dialog */}
            <Dialog open={openShare} onOpenChange={setOpenShare}>
                <DialogContent className="max-w-md bg-zinc-950 border-zinc-800 text-white">
                    <DialogHeader>
                        <DialogTitle>Share Event</DialogTitle>
                    </DialogHeader>

                    {selectedEvent && (
                        <div className="space-y-4">
                            <div className="bg-zinc-900 rounded-lg p-3 border border-zinc-800">
                                <h4 className="font-semibold">{selectedEvent.title}</h4>
                                <p className="text-sm text-gray-400">{selectedEvent.address}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {new Date(selectedEvent.when).toLocaleString()}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-sm">Event Link</Label>
                                <div className="flex gap-2">
                                    <Input
                                        value={`${typeof window !== 'undefined' ? window.location.origin : ''}/events?eventId=${selectedEvent.id}&hostId=${selectedEvent.createdBy}`}
                                        readOnly
                                        className="bg-zinc-900 border-zinc-800 text-xs"
                                    />
                                    <Button
                                        onClick={() => copyEventLink(selectedEvent)}
                                        variant="outline"
                                        size="sm"
                                        className="border-zinc-600"
                                    >
                                        <MdContentCopy className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    onClick={() => shareEvent(selectedEvent)}
                                    className="flex-1 bg-[#fe3e00] hover:bg-[#fe3e00]/90"
                                >
                                    <MdShare className="w-4 h-4 mr-2" />
                                    Share
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>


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
                    
                <MdLocationOn className="opacity-70" /> {currEvent.address} · {distanceBetweenGeohashes(userGeo || "", currEvent.geohash || "")} km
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

                {/* Attendees Grid */}
                {currEvent.attendees && currEvent.attendees.length > 0 ? (
                    <div className="space-y-3">
                        {/* Show first 6 attendees in a grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {currEvent.attendees.slice(0, 6).map((attendee) => (
                                <div 
                                    key={attendee.userId} 
                                    className="group flex items-center gap-3 bg-gradient-to-r from-zinc-800/50 to-zinc-800/30 
                                            hover:from-zinc-700/50 hover:to-zinc-700/30 px-3 py-2.5 rounded-lg 
                                            transition-all duration-200 border border-zinc-700/50 hover:border-zinc-600/50"
                                >
                                    {/* Profile Picture or Avatar */}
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
                                        {/* Online status indicator */}
                                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 
                                                    rounded-full border-2 border-zinc-950"></div>
                                    </div>
                                    
                                    {/* Name */}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-white truncate">
                                            {attendee.name || "Anonymous"}
                                        </p>
                                        <p className="text-xs text-zinc-400">
                                            Attending
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Show more attendees in compact list if there are more than 6 */}
                        {currEvent.attendees.length > 6 && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-xs text-zinc-400">
                                    <div className="flex-1 h-px bg-zinc-700"></div>
                                    <span>+{currEvent.attendees.length - 6} more</span>
                                    <div className="flex-1 h-px bg-zinc-700"></div>
                                </div>
                                
                                <div className="flex items-center gap-2 flex-wrap">
                                    {currEvent.attendees.slice(6).map((attendee) => (
                                        <div 
                                            key={attendee.userId}
                                            className="flex items-center gap-2 bg-zinc-800/30 hover:bg-zinc-700/30 
                                                    px-2 py-1 rounded-md transition-colors border border-zinc-700/30"
                                        >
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
                    /* Empty State */
                    <div className="text-center py-8 px-4 bg-zinc-800/20 rounded-lg border border-zinc-700/30 border-dashed">
                        <div className="w-12 h-12 mx-auto mb-3 bg-zinc-700/50 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                        <p className="text-sm text-zinc-400 mb-1">No attendees yet</p>
                        <p className="text-xs text-zinc-500">Be the first to join this event!</p>
                    </div>
                )}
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
                    ${userId === currEvent.createdBy
                    ? "bg-zinc-700 border-zinc-700 text-zinc-400 cursor-not-allowed"
                    : "bg-[#fe3e00] border-[#fe3e00] text-white hover:text-[#fe3e00] hover:border-white"
                    }`}
                onClick={() => handleJoinEvent(currEvent, userId, user)}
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
