"use client";
import React, { useEffect, useState } from "react";
import NavbarPage from '@/components/NavbarPage';
import {
    Heart, Eye, MessageCircle, Trash2, Check,
    CheckSquare, MoreVertical, Loader, AlertCircle
} from "lucide-react";
import {
    collection, query, orderBy, onSnapshot,
    doc, updateDoc, deleteDoc, where,
    writeBatch, getDoc, serverTimestamp, getDocs
} from "firebase/firestore";
import { db, auth } from "@/lib/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { formatDistanceToNow, format } from "date-fns";
import { useRouter } from "next/navigation";

type HistoryItem = {
    text: any;
    senderName: any;
    senderPhotoUrl: string | undefined;
    senderId: string;
    type: string;
    read: boolean;
    id: string;
    message: string;
    timestamp?: Date;
};

export default function ActivityPage() {
    const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);
    const [menuOpen, setMenuOpen] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setUserId(user.uid);
                fetchHistory(user.uid);
            } else {
                setUserId(null);
                setLoading(false);
            }
        });

        return () => unsubscribe();
    }, []);

    const fetchHistory = async (uid: string) => {
        setLoading(true);
        try {
            const historyRef = collection(db, `history/${uid}/items`);
            const q = query(historyRef, orderBy("timestamp", "desc"));

            const snapshot = await getDocs(q);

            const historyData: HistoryItem[] = [];

            snapshot.forEach((doc) => {
                const data = {
                    id: doc.id,
                    ...doc.data()
                } as any;

                if (data.timestamp) {
                    data.timestamp = data.timestamp.toDate();
                }

                historyData.push(data);
            });

            setHistoryItems(historyData);
        } catch (error) {
            console.error("Error fetching history:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (timestamp: Date | undefined) => {
        if (!timestamp) return "";
        return format(timestamp, "h:mm a");
    };

    const formatDate = (timestamp: Date | undefined) => {
        if (!timestamp) return "";
        return format(timestamp, "MMMM d, yyyy");
    };

    const deleteHistoryItem = async (itemId: string) => {
        if (!userId) return;

        try {
            const itemRef = doc(db, `history/${userId}/items/${itemId}`);
            await deleteDoc(itemRef);

            // Update local state
            setHistoryItems(historyItems.filter(item => item.id !== itemId));
            setMenuOpen(null);
        } catch (error) {
            console.error("Error deleting history item:", error);
        }
    };

    const deleteAllHistory = async () => {
        if (!userId || historyItems.length === 0) return;

        try {
            const batch = writeBatch(db);
            const historyRef = collection(db, `history/${userId}/items`);
            const snapshot = await getDocs(historyRef);

            snapshot.forEach((doc) => {
                batch.delete(doc.ref);
            });

            await batch.commit();

            // Update local state
            setHistoryItems([]);
            setMenuOpen(null);
        } catch (error) {
            console.error("Error deleting all history:", error);
        }
    };

    const handleItemClick = (item: HistoryItem) => {
        if (item.type === "like" || item.type === "visit") {
            router.push(`/users/${item.senderId}`);
        } else if (item.type === "match" || item.type === "message") {
            router.push(`/chats/${item.senderId}`);
        }
    };

    const toggleMenu = (itemId: string | null) => {
        setMenuOpen(menuOpen === itemId ? null : itemId);
    };

    const getActionIcon = (type: string) => {
        switch (type) {
            case "like":
                return <Heart className="w-4 h-4 text-[#fe3e00]" />;
            case "visit":
                return <Eye className="w-4 h-4 text-[#fe3e00]" />;
            case "message":
                return <MessageCircle className="w-4 h-4 text-[#fe3e00]" />;
            case "match":
                return <Heart className="w-4 h-4 text-[#fe3e00]" fill="#fe3e00" />;
            default:
                return <AlertCircle className="w-4 h-4 text-[#fe3e00]" />;
        }
    };

    const getActionText = (type: string) => {
        switch (type) {
            case "like":
                return "liked your profile";
            case "visit":
                return "viewed your profile";
            case "message":
                return "sent you a message";
            case "match":
                return "matched with you";
            default:
                return "interacted with you";
        }
    };

    // Group history items by date
    const groupedHistory = historyItems.reduce((acc, item) => {
        const date = formatDate(item.timestamp);
        if (!acc[date]) {
            acc[date] = [];
        }
        acc[date].push(item);
        return acc;
    }, {} as Record<string, HistoryItem[]>);

    return (
        <div className="min-h-screen bg-black pb-20">
            <NavbarPage />
            <div className="max-w-lg mx-auto px-4">
                <div className="flex justify-between items-center mb-6 pt-4">
                    <h1 className="text-2xl font-bold text-white">Your History</h1>
                    {historyItems.length > 0 && (
                        <button
                            onClick={deleteAllHistory}
                            className="flex items-center px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded-md text-white text-sm"
                        >
                            <Trash2 className="w-4 h-4 mr-1" />
                            <span>Clear all</span>
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="flex justify-center items-center py-10">
                        <Loader className="w-8 h-8 text-[#fe3e00] animate-spin" />
                    </div>
                ) : historyItems.length === 0 ? (
                    <div className="bg-gray-900 p-6 rounded-lg text-center">
                        <p className="text-white text-lg">No history yet</p>
                        <p className="text-gray-400 mt-2">Your recent history will appear here</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {Object.entries(groupedHistory).map(([date, items]) => (
                            <div key={date} className="space-y-3">
                                <h2 className="text-gray-400 text-sm font-medium">{date}</h2>
                                <div className="space-y-2">
                                    {items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="bg-gray-900 p-4 rounded-lg shadow-sm flex items-start space-x-3 hover:bg-gray-800 transition-colors cursor-pointer"
                                            onClick={() => handleItemClick(item)}
                                        >
                                            <img
                                                src={item.senderName === "Anonymous"
                                                    ? "https://img.freepik.com/free-vector/blue-circle-with-white-user_78370-4707.jpg"
                                                    : item.senderPhotoUrl}
                                                alt="User profile"
                                                className="w-12 h-12 rounded-full object-cover"
                                            />
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="font-medium text-white">{item.senderName}</p>
                                                        <p className="text-gray-300 text-sm flex items-center">
                                                            {getActionIcon(item.type)}
                                                            <span className="ml-1">{getActionText(item.type)}</span>
                                                        </p>
                                                    </div>
                                                    <span className="text-xs text-gray-400 whitespace-nowrap">
                                                        {formatTime(item.timestamp)}
                                                    </span>
                                                </div>
                                                {item.message && (
                                                    <p className="text-gray-400 text-sm mt-1 italic">
                                                        "{item.message}"
                                                    </p>
                                                )}
                                            </div>
                                            <div className="relative">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleMenu(item.id);
                                                    }}
                                                    className="p-1 hover:bg-gray-700 rounded-full"
                                                >
                                                    <MoreVertical className="w-4 h-4 text-gray-400"/>
                                                </button>

                                                {menuOpen === item.id && (
                                                    <div
                                                        className="absolute right-0 mt-1 bg-gray-800 rounded-md shadow-lg overflow-hidden z-10 w-36"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <button
                                                            onClick={() => deleteHistoryItem(item.id)}
                                                            className="flex items-center w-full px-4 py-2 text-sm text-white hover:bg-gray-700"
                                                        >
                                                            <Trash2 className="w-4 h-4 mr-2"/>
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
