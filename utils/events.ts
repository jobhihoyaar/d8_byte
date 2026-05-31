import { Event as MyEvent } from "@/types/events";
import { serverTimestamp, collection, addDoc, getDoc, doc, getDocs,collectionGroup , updateDoc ,arrayUnion, increment} from "firebase/firestore";
import { auth,db } from "@/lib/firebaseConfig";

export const handleAddToCalendar = (event: MyEvent) => {
    console.log("🟢 handleAddToCalendar called with event:", event);

    const startDate = new Date(event.when);
    console.log("📅 Start Date:", startDate);

    const endDate = new Date(event.end);
    console.log("⏰ End Date:", endDate);

    const formatDate = (date: Date) => {
        const formatted = date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
        console.log("🔧 Formatted Date:", formatted);
        return formatted;
    };

    const googleCalendarUrl = `https://calendar.google.com/calendar/u/0/r/eventedit?text=${encodeURIComponent(event.title)}&dates=${formatDate(startDate)}/${formatDate(endDate)}&details=${encodeURIComponent(event.about || '')}&location=${encodeURIComponent(event.address)}&ctz=Asia/Kolkata`;

    console.log("🔗 Google Calendar URL:", googleCalendarUrl);

    // Open calendar in new window
    window.open(googleCalendarUrl, '_blank');
    console.log("🚀 Opened Google Calendar in new tab");
};

export const handleJoinEvent = async (event: MyEvent, userId: string | null, user: any) => {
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

        alert(`You joined "${event.title}" successfully!`);
    } catch (error) {
        console.error("Error joining event:", error);
        alert("Failed to join event. Please try again.");
    } finally {
        
    }
};
