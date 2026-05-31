// src/utils/ChatHelper.ts
import { doc, getDoc, collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { auth, firestore } from '@/lib/firebaseConfig';
import { ChatUser } from '@/types/chat';

// Format time for chat list (e.g., "Now", "5m", "2h", "3d")
export const formatTimeForChatList = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;

    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;

    if (diff < minute) return "Now";
    if (diff < hour) return `${Math.floor(diff / minute)}m`;
    if (diff < day) return `${Math.floor(diff / hour)}h`;
    return `${Math.floor(diff / day)}d`;
};

// Format message timestamp (e.g., "10:30 AM")
export const formatMessageTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// Check if a message is from today
export const isMessageFromToday = (timestamp: number): boolean => {
    const today = new Date();
    const messageDate = new Date(timestamp);
    return today.toDateString() === messageDate.toDateString();
};

// Format date for message groups (e.g., "Today", "Yesterday", "Monday, Jan 1")
export const formatMessageDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
    }
};

// Group messages by date
export const groupMessagesByDate = (messages: any[]) => {
    const groups: { [key: string]: any[] } = {};

    messages.forEach(message => {
        const date = new Date(message.timestamp).toDateString();
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(message);
    });

    return Object.entries(groups).map(([date, messages]) => ({
        date,
        timestamp: new Date(date).getTime(),
        messages
    }));
};

// Fetch user details from Firestore
export const fetchUserDetails = async (userId: string) => {
    try {
        const userDoc = await getDoc(doc(firestore, 'users', userId));
        if (userDoc.exists()) {
            return userDoc.data();
        } else {
            console.log(userId);
            return null;
        }
    } catch (error) {
        console.error('Error fetching user details:', error);
        throw error;
    }
};

// Fetch all chats for the sidebar
export const fetchAllChatsForSidebar = (setChats: (chats: ChatUser[]) => void) => {
    if (!auth.currentUser) return;

    const messagesRef = collection(firestore, "messages");
    const q = query(messagesRef, orderBy("timestamp", "desc"), limit(200));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
        const chatUsers: { [key: string]: ChatUser } = {};

        for (const messageDoc of snapshot.docs) {
            const message = messageDoc.data();

            let otherUserId = null;
            let isCurrentUserSender = message.senderId === auth.currentUser?.uid;
            let isCurrentUserReceiver = message.receiverId === auth.currentUser?.uid;

            if (isCurrentUserSender) {
                otherUserId = message.receiverId;
            } else if (isCurrentUserReceiver) {
                otherUserId = message.senderId;
            } else {
                continue;
            }

            if (chatUsers[otherUserId]) continue;

            try {
                const userDocRef = doc(firestore, "users", otherUserId);
                const userDoc = await getDoc(userDocRef);

                if (!userDoc.exists()) continue;

                const userData = userDoc.data();

                const unreadQuery = query(
                    messagesRef,
                    where("senderId", "==", otherUserId),
                    where("receiverId", "==", auth.currentUser?.uid),
                    where("seen", "==", false)
                );

                // @ts-ignore
                chatUsers[otherUserId] = {
                    id: otherUserId,
                    name: userData?.name || otherUserId,
                    avatar: userData?.photos?.[0] || "/images/default-avatar.png",
                    lastMessage: message.text,
                    lastMessageTime: message.timestamp,
                    unread: false,
                    type: userData?.type || "human",
                    unreadCount: 0,
                };
            } catch (error) {
                console.error(`Error processing user ${otherUserId}:`, error);
            }
        }

        const sortedChats = Object.values(chatUsers).sort(
            (a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0)
        );

        setChats(sortedChats);
    });

    return unsubscribe;
};
