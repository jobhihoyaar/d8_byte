"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { collection, query, orderBy, onSnapshot, doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebaseConfig";
import { ChatUser } from "@/types/chat";
import NavbarPage from "@/components/NavbarPage";
import Image from "next/image";
import { fetchAllChatsForSidebar, formatTimeForChatList } from "@/utils/ChatHelper";
import { ref, onValue } from "firebase/database";
import { getDatabase } from "firebase/database";
import moment from "moment";

export default function ChatsPage() {
    const router = useRouter();
    const [chats, setChats] = useState<ChatUser[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [totalUnreadCount, setTotalUnreadCount] = useState(0);
    const [userStatuses, setUserStatuses] = useState<{ [key: string]: { state: string; lastChanged: number } }>({});
    const [maxActiveChats, setMaxActiveChats] = useState<number | null>(null); // Add this state
    const [hiddenChatsCount, setHiddenChatsCount] = useState(0); // Add this state

    // Add this useEffect to fetch the max active chats limit
    useEffect(() => {
        if (!currentUser) return;

        const fetchMaxActiveChats = async () => {
            try {
                const activeChatsDoc = doc(db, 'defaults', 'activeChats');
                const docSnap = await getDoc(activeChatsDoc);
                console.log("this is my active chat log", docSnap.data());
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setMaxActiveChats(data.maxActiveChats || 1); // Default to 5 if not set
                } else {
                    setMaxActiveChats(5); // Default value if document doesn't exist
                }
            } catch (error) {
                console.error("Error fetching active chats limit:", error);
                setMaxActiveChats(5); // Fallback value
            }
        };

        fetchMaxActiveChats();
    }, [currentUser]);

    useEffect(() => {
        const db = getDatabase();
        const usersRef = ref(db, "users");

        const unsubscribe = onValue(usersRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                const statuses = Object.keys(data).reduce((acc, userId) => {
                    acc[userId] = {
                        state: data[userId]?.status?.state || "offline",
                        lastChanged: data[userId]?.status?.lastChanged || 0,
                    };
                    return acc;
                }, {} as { [key: string]: { state: string; lastChanged: number } });

                setUserStatuses(statuses);
            }
        });

        return () => unsubscribe();
    }, []);

    useEffect(() => {
        console.log("🚀 [ChatsPage] Component Mounted");

        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            console.log("🔐 [Auth] User Authentication State:", user ? user.uid : "No User");

            if (!user) {
                console.warn("❌ [Auth] No User - Redirecting to Login");
                router.push("/login");
                return;
            }

            setCurrentUser(user);
            setLoading(false);
        });

        return () => {
            console.log("🧹 [Cleanup] Unsubscribing from Auth Listener");
            unsubscribeAuth();
        };
    }, [router]);

    useEffect(() => {
        if (!currentUser) {
            console.warn("⚠️ [Chats] No Current User - Skipping Chat Fetch");
            return;
        }

        console.log(`🌟 [Chats] Initializing Chat Fetch for User: ${currentUser.uid}`);

        const unsubscribeChats = fetchAllChatsForSidebar(setChats);

        return () => {
            console.log("🧹 [Cleanup] Unsubscribing from Chats Listener");
            if (unsubscribeChats) {
                unsubscribeChats();
            }
        };
    }, [currentUser]);

    useEffect(() => {
        const totalUnreads = chats.reduce((acc, chat) => acc + (chat.unreadCount || 0), 0);
        setTotalUnreadCount(totalUnreads);
    }, [chats]);

    if (loading || maxActiveChats === null) {
        return (
            <div className="flex items-center justify-center h-screen bg-black text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            </div>
        );
    }

    const filteredChats = chats.filter((chat) =>
        chat.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Sort chats by last message time (newest first)
// Sort chats by startDate (oldest first)
    const sortedChats = [...filteredChats].sort((a, b) => {
        // If startDate exists, use it, otherwise fall back to lastMessageTime or 0
        const aDate = a.startDate ? new Date(a.startDate).getTime() : (a.lastMessageTime || 0);
        const bDate = b.startDate ? new Date(b.startDate).getTime() : (b.lastMessageTime || 0);
        return aDate - bDate; // Oldest first
    });

// Calculate visible and hidden chats
    const visibleChats = sortedChats.slice(0, maxActiveChats);
    const hiddenChats = sortedChats.slice(maxActiveChats);
    const hiddenCount = hiddenChats.length;

    return (
        <div className="min-h-screen bg-black text-white pt-[-64px] pb-20">
            <NavbarPage />
            <div className="max-w-lg mx-auto px-4">
                <div className="mb-6 mt-4 relative">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search messages..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fe3e00]"
                        />
                        <Search className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
                    </div>
                    {totalUnreadCount > 0 && (
                        <div className="absolute -top-2 -right-2 bg-[#fe3e00] text-white rounded-full px-2 py-0.5 text-xs">
                            {totalUnreadCount}
                        </div>
                    )}
                </div>

                <div className="space-y-2">
                    {visibleChats.length > 0 ? (
                        <>
                            {visibleChats.map((chat) => {
                                const userStatus = userStatuses[chat.id];
                                const isOnline = userStatus?.state?.toLowerCase() === "online";
                                const lastSeen = isOnline ? "Online" : moment(userStatus?.lastChanged).fromNow();

                                return (
                                    <div
                                        key={chat.id}
                                        onClick={() => router.push(`/chats/${chat.id}`)}
                                        className="bg-gray-800 p-4 rounded-lg shadow-sm flex items-center space-x-4 cursor-pointer hover:bg-gray-700 relative"
                                    >
                                        <div className="relative">
                                            <div className="w-12 h-12 rounded-full overflow-hidden">
                                                <Image
                                                    src={chat.avatar}
                                                    alt={chat.name}
                                                    width={48}
                                                    height={48}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div
                                                className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                                                    isOnline ? "bg-green-500" : "bg-gray-400"
                                                }`}
                                            ></div>
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-baseline">
                                                <h3 className="font-medium truncate">{chat.name}</h3>
                                                <span className="text-xs text-gray-400">
                                                    {formatTimeForChatList(chat.lastMessageTime || Date.now())}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-300 truncate">{chat.lastMessage}</p>

                                            {!isOnline && (
                                                <div className="flex items-center space-x-2">
                                                    <div className="h-2 w-2 rounded-full bg-green-500"></div>
                                                    <span className="text-sm text-gray-400">Online</span>
                                                </div>
                                            )}
                                        </div>

                                        {chat.unreadCount > 0 && (
                                            <div className="absolute top-2 right-4 bg-[#fe3e00] text-white rounded-full px-2 py-0.5 text-xs">
                                                {chat.unreadCount}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}

                            {/* Show hidden chats message if there are hidden chats */}
                            {hiddenCount > 0 && (
                                <div className="bg-gray-800/50 p-4 rounded-lg text-center text-gray-400">
                                    <p>{hiddenCount} chats are hidden because you can only view {maxActiveChats} chats at a time</p>
                                    <p className="text-sm mt-1">Upgrade to view all chats</p>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                            <div className="bg-gray-800/60 rounded-full p-6 mb-6">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-[#fe3e00]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">No chats yet</h3>
                            <p className="text-gray-400 mb-6 max-w-xs">
                                Start connecting with other users to begin your conversations
                            </p>
                            <button
                                onClick={() => router.push('/explore')}
                                className="bg-gradient-to-r from-[#fe3e00] to-[#fe3e00]/90 text-white px-6 py-3 rounded-full font-medium hover:shadow-lg hover:shadow-[#fe3e00]/20 transition-all"
                            >
                                Find People to Chat With
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
