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
import { formatDistanceToNow } from "date-fns";
import { useRouter } from "next/navigation";

type Notification = {
    text: any;
    senderName: any;
    senderPhotoUrl: string | undefined;
    senderId: string;
    type: string;
    read: boolean;
    id: string;
    message: string;
    timestamp?: Date; // Include timestamp if needed
};


export default function ActivityPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);
    const [menuOpen, setMenuOpen] = useState<string | null>(null);
    const [unreadCount, setUnreadCount] = useState(0);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setUserId(user.uid);
                fetchNotifications(user.uid);
            } else {
                setUserId(null);
                setLoading(false);
            }
        });

        return () => unsubscribe();
    }, []);

    const fetchNotifications = (uid: string) => {
        const notificationsRef = collection(db, `notifications/${uid}/items`);
        const q = query(notificationsRef, orderBy("timestamp", "desc"));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const notificationData: Notification[] = [];
            let unreadCounter = 0;

            snapshot.forEach((doc) => {
                const data = {
                    id: doc.id,
                    ...doc.data()
                } as any;

                // Convert Firebase timestamp to JS Date
                if (data.timestamp) {
                    data.timestamp = data.timestamp.toDate();
                }

                notificationData.push(data);

                if (!data.read) {
                    unreadCounter++;
                }
            });

            setNotifications(notificationData);
            setUnreadCount(unreadCounter);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching notifications:", error);
            setLoading(false);
        });

        return unsubscribe;
    };

    const formatTime = (timestamp: Date | undefined) => {
        if (!timestamp) return "Just now";
        return formatDistanceToNow(timestamp, { addSuffix: true });
    };

    const markAsRead = async (notificationId: string) => {
        if (!userId) return;

        try {
            const notificationRef = doc(db, `notifications/${userId}/items/${notificationId}`);
            await updateDoc(notificationRef, {
                read: true
            });

            // Update total count
            const countRef = doc(db, "notifications", userId);
            const countDoc = await getDoc(countRef);

            if (countDoc.exists() && countDoc.data().totalCount > 0) {
                await updateDoc(countRef, {
                    totalCount: countDoc.data().totalCount - 1
                });
            }
        } catch (error) {
            console.error("Error marking notification as read:", error);
        }
    };

    const markAllAsRead = async () => {
        if (!userId || notifications.length === 0) return;

        try {
            const batch = writeBatch(db);

            notifications.forEach((notification) => {
                if (!notification.read) {
                    const notificationRef = doc(db, `notifications/${userId}/items/${notification.id}`);
                    batch.update(notificationRef, { read: true });
                }
            });

            await batch.commit();

            // Reset total count
            const countRef = doc(db, "notifications", userId);
            await updateDoc(countRef, {
                totalCount: 0
            });

            // Update local state
            setNotifications(notifications.map(notification => ({
                ...notification,
                read: true
            })));
            setUnreadCount(0);
        } catch (error) {
            console.error("Error marking all notifications as read:", error);
        }
    };

    const deleteNotification = async (notificationId: string) => {
        if (!userId) return;

        try {
            const notificationRef = doc(db, `notifications/${userId}/items/${notificationId}`);
            const notificationDoc = await getDoc(notificationRef);

            if (notificationDoc.exists() && !notificationDoc.data().read) {
                // If we're deleting an unread notification, decrement the total count
                const countRef = doc(db, "notifications", userId);
                const countDoc = await getDoc(countRef);

                if (countDoc.exists() && countDoc.data().totalCount > 0) {
                    await updateDoc(countRef, {
                        totalCount: countDoc.data().totalCount - 1
                    });
                }
            }

            await deleteDoc(notificationRef);

            // Update local state
            setNotifications(notifications.filter(notification => notification.id !== notificationId));
            setMenuOpen(null);
        } catch (error) {
            console.error("Error deleting notification:", error);
        }
    };

    const deleteAllNotifications = async () => {
        if (!userId || notifications.length === 0) return;

        try {
            const batch = writeBatch(db);
            const notificationsRef = collection(db, `notifications/${userId}/items`);
            const snapshot = await getDocs(notificationsRef);

            snapshot.forEach((doc) => {
                batch.delete(doc.ref);
            });

            await batch.commit();

            // Reset total count
            const countRef = doc(db, "notifications", userId);
            await updateDoc(countRef, {
                totalCount: 0
            });

            // Update local state
            setNotifications([]);
            setUnreadCount(0);
            setMenuOpen(null);
        } catch (error) {
            console.error("Error deleting all notifications:", error);
        }
    };

    const handleNotificationClick = async (notification: Notification) => {
        if (!notification.read) {
            await markAsRead(notification.id);
        }

        if (notification.type === "like" || notification.type === "visit") {
            router.push(`/users/${notification.senderId}`);
        } else if (notification.type === "match" || notification.type === "message") {
            router.push(`/chats/${notification.senderId}`);
        }
    };

    const toggleMenu = (notificationId: string | null) => {
        setMenuOpen(menuOpen === notificationId ? null : notificationId);
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case "like":
                return <Heart className="w-5 h-5 text-[#fe3e00]" />;
            case "visit":
                return <Eye className="w-5 h-5 text-[#fe3e00]" />;
            case "message":
                return <MessageCircle className="w-5 h-5 text-[#fe3e00]" />;
            case "match":
                return <Heart className="w-5 h-5 text-[#fe3e00]" fill="#fe3e00" />;
            default:
                return <AlertCircle className="w-5 h-5 text-[#fe3e00]" />;
        }
    };

    return (
        <div className="min-h-screen bg-black pb-20">
            <NavbarPage />
            <div className="max-w-lg mx-auto px-4">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-white">Recent Activity</h1>
                    <div className="flex space-x-2">
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                className="flex items-center px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded-md text-white text-sm"
                            >
                                <CheckSquare className="w-4 h-4 mr-1" />
                                <span>Mark all as read</span>
                            </button>
                        )}
                        {notifications.length > 0 && (
                            <button
                                onClick={deleteAllNotifications}
                                className="flex items-center px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded-md text-white text-sm"
                            >
                                <Trash2 className="w-4 h-4 mr-1" />
                                <span>Clear all</span>
                            </button>
                        )}
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center py-10">
                        <Loader className="w-8 h-8 text-[#fe3e00] animate-spin" />
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="bg-gray-900 p-6 rounded-lg text-center">
                        <p className="text-white text-lg">No activity yet</p>
                        <p className="text-gray-400 mt-2">Your recent activity will appear here</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {notifications.map((notification) => (
                            <div
                                key={notification.id}
                                className={`bg-gray-900 p-4 rounded-lg shadow-sm flex items-center space-x-4 ${
                                    !notification.read ? "border-l-4 border-[#fe3e00]" : ""
                                }`}
                            >
                                <div
                                    className={`p-2 rounded-full ${
                                        notification.type === "like" || notification.type === "match"
                                            ? "bg-pink-200"
                                            : notification.type === "visit"
                                                ? "bg-blue-200"
                                                : "bg-green-200"
                                    }`}
                                >
                                    <img
                                        src={notification.senderName === "Anonymous" ? "https://img.freepik.com/free-vector/blue-circle-with-white-user_78370-4707.jpg" : notification.senderPhotoUrl}
                                        alt="User profile"
                                        className="w-10 h-10 rounded-full object-cover"
                                    />
                                </div>


                                <div className="flex-1 cursor-pointer"
                                     onClick={() => handleNotificationClick(notification)}>
                                    <div className="flex items-center">
                                        <p className="font-medium text-[#fe3e00]">{notification.senderName}</p>
                                        {!notification.read && (
                                            <span className="ml-2 bg-[#fe3e00] h-2 w-2 rounded-full"></span>
                                        )}
                                    </div>
                                    <p className="text-sm text-white">
                                        {notification.text}
                                    </p>
                                </div>

                                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {formatTime(notification.timestamp)}
                  </span>

                                    <div className="relative">
                                        <button
                                            onClick={() => toggleMenu(notification.id)}
                                            className="p-1 hover:bg-gray-800 rounded-full"
                                        >
                                            <MoreVertical className="w-4 h-4 text-gray-400"/>
                                        </button>

                                        {menuOpen === notification.id && (
                                            <div
                                                className="absolute right-0 mt-1 bg-gray-800 rounded-md shadow-lg overflow-hidden z-10 w-36">
                                                {!notification.read && (
                                                    <button
                                                        onClick={() => markAsRead(notification.id)}
                                                        className="flex items-center w-full px-4 py-2 text-sm text-white hover:bg-gray-700"
                                                    >
                                                        <Check className="w-4 h-4 mr-2"/>
                                                        Mark as read
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => deleteNotification(notification.id)}
                                                    className="flex items-center w-full px-4 py-2 text-sm text-white hover:bg-gray-700"
                                                >
                                                    <Trash2 className="w-4 h-4 mr-2"/>
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
