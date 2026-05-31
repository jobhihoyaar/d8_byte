//@ts-nocheck
"use client"
import {useState, useEffect, useRef, useMemo, useCallback} from "react"
import type React from "react"


import {useRouter} from "next/navigation"
import {Send, Bot, Menu, X, ChevronLeft, Phone, Video, HeartIcon} from "lucide-react"
import {useChat} from "@/hooks/useChat"
import NavbarPage from "@/components/NavbarPage"
import {cn} from "@/lib/utils"
import Image from "next/image"
import Link from "next/link"
import {
    formatTimeForChatList,
    formatMessageTimestamp,
    formatMessageDate,
    fetchUserDetails,
    fetchAllChatsForSidebar,
    generateChatId,
} from "@/utils/ChatHelper"
import {auth, db, firestore} from "@/lib/firebaseConfig"
import type {ChatUser} from "@/types/chat"
import {doc, getDoc, onSnapshot, updateDoc, get, arrayUnion} from "firebase/firestore"
import {onAuthStateChanged} from "firebase/auth"
import {ref, onValue, getDatabase} from "firebase/database"
import moment from "moment"
import RelationshipDropdown from "@/components/RelationshipDropdown"
import {Switch} from "@/components/ui/switch";
import {Label} from "@/components/ui/label";
import {BlockStatus} from "@/lib/users"

interface ChatDetailProps {
    userId: string
}



type RelationshipStatus =
    | 'partner'
    | 'comet'
    | 'friend'
    | 'crush'
    | 'exploring'
    | null;


const ChatDetailLoader = () => (
    <div className="min-h-screen bg-black text-white flex flex-col justify-center items-center">
        <div className="flex flex-col items-center space-y-6">
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-t-2 border-[#fe3e00] animate-spin"></div>
                <div
                    className="absolute inset-2 rounded-full border-t-2 border-[#fe3e00] animate-spin animation-delay-150"></div>
                <div
                    className="absolute inset-4 rounded-full border-t-2 border-[#fe3e00] animate-spin animation-delay-300"></div>
            </div>
            <p className="text-lg text-gray-300 animate-pulse">Loading your conversation...</p>
        </div>
    </div>
)

export default function ChatDetail({userId}: ChatDetailProps) {
    //userId means saamne wala
    //currentUserId jo user logged in hai
    const router = useRouter()
    const {messages, sendMessage, markMessagesSeen, handleInputChange} = useChat(userId)

    // State hooks
    const [messageInput, setMessageInput] = useState("")
    const [chatUser, setChatUser] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [chats, setChats] = useState<ChatUser[]>([])
    const [isOtherUserTyping, setIsOtherUserTyping] = useState(false)
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [currUserUid, setUserId] = useState<string | null>(null)
    const [userStatus, setUserStatus] = useState<{
        state: string
        lastChanged: number
    } | null>(null)
    const [canChat, setCanChat] = useState<boolean>(false)
    const [maxActiveChats, setMaxActiveChats] = useState<number | null>(null)
    const [maxActiveChatTime, setMaxActiveChatTime] = useState<number | null>(null)
    const [maxInactiveChats, setMaxInactiveChats] = useState<number | null>(null)
    const [superLink, setSuperLink] = useState<boolean>(false);
    const [relationshipStatus, setRelationshipStatus] = useState<RelationshipStatus>(null);
    // const [hiddenChatsCount, setHiddenChatsCount] = useState(0)
    const [showInfo, setShowInfo] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [errorBlock, setErrorBlock] = useState<string>("");

    const [blockStatus, setBlockStatus] = useState<BlockStatus>({isBlocked: false, isBlockedBy: false});

    useEffect(() => {
        const checkBlockStatus = async () => {
            if (!currentUserId || !userId) return;

            try {
                // Check if current user has blocked this profile
                const currentUserDoc = await getDoc(doc(db, "users", currentUserId));
                const isBlocked = currentUserDoc.exists() &&
                    currentUserDoc.data()?.blocked?.[userId] === true;

                // Check if current user is blocked by this profile
                const viewedUserDoc = await getDoc(doc(db, "users", userId));
                const isBlockedBy = viewedUserDoc.exists() &&
                    viewedUserDoc.data()?.blocked?.[currentUserId] === true;
                setBlockStatus({isBlocked, isBlockedBy});
                if (isBlocked) {

                    setErrorBlock("You’ve blocked this person. Visit their profile to unblock them.");
                }
                else if (isBlockedBy) {
                    setErrorBlock("Messaging with this user is currently unavailable.");
                }
                console.log("isBlocked", isBlocked);
                console.log("isBlockedBy", isBlockedBy);
            } catch (error) {
                console.error("Error checking block status:", error);
            }
        };

        checkBlockStatus();
    }, [currentUserId, userId]);
    // Detect mobile on load
    useEffect(() => {
        console.log("the current user id: ", currentUserId)
        const handleResize = () => {
            setIsMobile(window.innerWidth < 640); // Tailwind's sm breakpoint
        };

        handleResize(); // set initially
        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Ref hooks
    const messageContainerRef = useRef<HTMLDivElement>(null)
    useEffect(() => {

    }, [superLink]);

    // Fetch max active chats limit
    useEffect(() => {
        if (!currentUserId) return;

        const fetchMaxActiveChats = async () => {
            try {
                const activeChatsDoc = doc(db, 'defaults', 'activeChats');
                const docSnap = await getDoc(activeChatsDoc);

                if (docSnap.exists()) {
                    setMaxActiveChats(docSnap.data().maxActiveChats || 5);
                } else {
                    setMaxActiveChats(5);
                }
            } catch (error) {
                console.error("Error fetching active chats limit:", error);
                setMaxActiveChats(5);
            }
        };

        fetchMaxActiveChats();

        const fetchMaxActiveChatTime = async () => {
            try {
                const activeChatsDoc = doc(db, 'defaults', 'activeChats');
                const docSnap = await getDoc(activeChatsDoc);

                if (docSnap.exists()) {
                    setMaxActiveChatTime(docSnap.data().maxActiveChatTime || 5);
                } else {
                    setMaxActiveChatTime(5);
                }
            } catch (error) {
                console.error("Error fetching active chats limit:", error);
                setMaxActiveChatTime(5);
            }
        };

        fetchMaxActiveChatTime();

        const fetchMaxInactiveChats = async () => {
            try {
                const inactiveChatsDoc = doc(db, 'defaults', 'activeChats');
                const docSnap = await getDoc(inactiveChatsDoc);

                if (docSnap.exists()) {
                    setMaxInactiveChats(docSnap.data().maxInactiveChats || 5);
                } else {
                    setMaxInactiveChats(5);
                }
            } catch (error) {
                console.error("Error fetching active chats limit:", error);
                setMaxInactiveChats(5);
            }
        };

        fetchMaxInactiveChats();
    }, [currentUserId]);

    // Memo hooks
    const messageGroups = useMemo(() => {
        if (!messages || messages.length === 0) {
            return []
        }

        const groups: { [key: string]: any[] } = {}

        messages.forEach((message) => {
            const messageDate = new Date(message.timestamp)
            const dateKey = `${messageDate.getUTCFullYear()}-${messageDate.getUTCMonth() + 1}-${messageDate.getUTCDate()}`

            if (!groups[dateKey]) {
                groups[dateKey] = []
            }
            groups[dateKey].push(message)
        })

        return Object.entries(groups)
            .map(([dateKey, messages]) => {
                const [year, month, day] = dateKey.split("-").map(Number)
                const dateObj = new Date(Date.UTC(year, month - 1, day))

                return {
                    date: dateKey,
                    timestamp: dateObj.getTime(),
                    messages: messages.sort((a, b) => a.timestamp - b.timestamp),
                }
            })
            .sort((a, b) => a.timestamp - b.timestamp)
    }, [messages])

    // Sort chats by startDate (oldest first) and apply limit
    const sortedChats = useMemo(() => {
        return [...chats].sort((a, b) => {
            const aDate = a.startDate ? new Date(a.startDate).getTime() : (a.lastMessageTime || 0)
            const bDate = b.startDate ? new Date(b.startDate).getTime() : (b.lastMessageTime || 0)
            return aDate - bDate
        })
    }, [chats])

    const handleSuperLink = async () => {
        if (!userId || !currUserUid) return;

        const chatId = generateChatId(userId, currUserUid);
        const likesRef = doc(firestore, "likes", chatId);

        try {
            const docSnap = await getDoc(likesRef);

            let newValue = true; // default if no existing data

            if (docSnap.exists()) {
                const likesData = docSnap.data();
                console.log(likesData);

                // toggle existing value or default to false if undefined
                newValue = !likesData[chatId];
            }

            // Update or create the field with toggled value
            await updateDoc(likesRef, {
                [chatId]: newValue
            });
            setSuperLink(value => !value);
            console.log(`Like status for ${chatId} set to`, newValue);

        } catch (error) {
            console.error("Error fetching or updating likes:", error);
        }
    };

    const visibleChats = useMemo(() => {
        return maxActiveChats ? sortedChats.slice(0, maxActiveChats) : sortedChats
    }, [sortedChats, maxActiveChats])

    const hiddenChatsCount = useMemo(() => {
        return maxActiveChats ? Math.max(0, sortedChats.length - maxActiveChats) : 0
    }, [sortedChats, maxActiveChats])

    // Callback hooks
    const handleSendMessage = useCallback(
        async (e: React.FormEvent) => {
            e.preventDefault()
            if (!messageInput.trim()) return

            const messageToSend = messageInput
            setMessageInput("")

            await sendMessage(messageToSend)

            setTimeout(() => {
                if (messageContainerRef.current) {
                    messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight
                }
            }, 100)
        },
        [messageInput, sendMessage],
    )

    // Effect hooks
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setCurrentUserId(user.uid)
                await fetchProfilePic(user.uid)
            }
        })
        return () => unsubscribe()
    }, [])

    const fetchProfilePic = async (userId: string) => {
        try {
            const userDocRef = doc(db, "users", userId)
            const userDoc = await getDoc(userDocRef)
            if (userDoc.exists()) {
                setUserId(userDoc.data().uid)
            }
        } catch (error) {
            console.error("Error fetching profile picture:", error)
        }
    }

    useEffect(() => {
        const checkLikeStatus = async () => {
            if (!userId || !currUserUid) return;

            async function getMaxLastMessageTime(userId, currUserUid) {
                if (!userId || !currUserUid) return null;

                const doc1Ref = doc(db, `users/${userId}/chats/${currUserUid}`);
                const doc2Ref = doc(db, `users/${currUserUid}/chats/${userId}`);

                try {
                    const [doc1Snap, doc2Snap] = await Promise.all([
                        getDoc(doc1Ref),
                        getDoc(doc2Ref),
                    ]);
                    console.log(doc1Snap.data());

                    const time1 = doc1Snap.exists() ? doc1Snap.data().lastMessageTime || 0 : 0;
                    console.log(time1);
                    const time2 = doc2Snap.exists() ? doc2Snap.data().lastMessageTime || 0 : 0;
                    console.log(time2);

                    return Math.max(time1, time2);
                } catch (error) {
                    console.error("Error fetching lastMessageTime:", error);
                    return null;
                }
            }


            const latestTime = await getMaxLastMessageTime(userId, currUserUid);
            console.log("Latest message time:", latestTime);

            const chatId = generateChatId(currUserUid, userId);
            const likesRef = doc(firestore, "likes", chatId);

            try {
                const docSnap = await getDoc(likesRef);

                if (docSnap.exists()) {
                    const likesData = docSnap.data();
                    const currentTime = Date.now();
                    const likeTimestamp = likesData.timestamp.seconds * 1000;

                    console.log("curr - max(latest, like)",currentTime - Math.max(latestTime, likeTimestamp));
                    console.log("Max Inactive Chats", (maxInactiveChats) * 100000);

                    console.log("Time after liking last time: ", currentTime - likeTimestamp);
                    console.log("Max Active Time to talk after like: ", maxActiveChatTime * 1000 * 60 * 60 * 24);


                    console.log("MAxInactiveChats: ", maxInactiveChats);
                    console.log("(currentTime - Math.min(latestTime, likeTimestamp): ", (currentTime - Math.max(latestTime, likeTimestamp)));
                    if ((maxActiveChatTime && (currentTime - likeTimestamp > maxActiveChatTime * 1000 * 60 * 60 * 24)) || (maxInactiveChats && (currentTime - Math.max(latestTime, likeTimestamp) > (maxInactiveChats)))) {

                        console.log("Chats are getting unliked")
                        await updateDoc(likesRef, {
                            [currUserUid]: false,
                            [userId]: false,
                        });

                        setCanChat(false);
                    } else {

                        console.log(likesData[userId]);
                        console.log(likesData[currUserUid]);
                        console.log(likesData);
                        console.log(userId);
                        console.log(currUserUid);
                        setSuperLink(likesData[generateChatId(userId, currUserUid)]);
                        // setCanChat(true);
                        setCanChat(likesData[currUserUid] === true && likesData[userId] === true);
                    }
                } else {
                    setCanChat(false);
                }
            } catch (error) {
                console.error("Error checking like status:", error);
                setCanChat(false);
            }
        };

        checkLikeStatus();

        const listenToSuperLinkStatus = (firestore, userId, currUserUid, setSuperLink, setRelationshipStatus) => {
            if (!userId || !currUserUid) return;

            const chatId = generateChatId(userId, currUserUid);
            const likesRef = doc(firestore, "likes", chatId);

            onSnapshot(
                likesRef,
                (docSnap) => {
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        setRelationshipStatus(data.status);
                        setSuperLink(data[chatId] || false);
                    } else {
                        setSuperLink(false);
                    }
                },
                (error) => {
                    console.error("Error listening to SuperLink status:", error);
                    setSuperLink(false);
                }
            );
        };
        listenToSuperLinkStatus(firestore, userId, currUserUid, setSuperLink, setRelationshipStatus);

    }, [userId, currUserUid, maxActiveChatTime, superLink]);

    useEffect(() => {
        if (!userId || !currUserUid) return

        const userDocRef = doc(firestore, "users", userId)
        const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
            if (docSnap.exists()) {
                const userData = docSnap.data()
                const chatId = generateChatId(currUserUid, userId)
                setIsOtherUserTyping(userData?.typing?.[chatId] || false)
            }
        })

        return () => unsubscribe()
    }, [userId, currUserUid])

    useEffect(() => {
        const db = getDatabase()
        const userStatusRef = ref(db, `users/${userId}/status`)

        const unsubscribe = onValue(userStatusRef, (snapshot) => {
            setUserStatus(snapshot.exists() ? snapshot.val() : null)
        })

        return () => unsubscribe()
    }, [userId])

    useEffect(() => {
        const getUserDetails = async () => {
            try {
                setIsLoading(true)
                const user = await fetchUserDetails(userId)
                setChatUser(user)
            } catch (error) {
                console.error("Error fetching user details:", error)
                router.push("/chats")
            } finally {
                setIsLoading(false)
            }
        }
        getUserDetails()
    }, [userId, router])

    useEffect(() => {
        const unsubscribe = fetchAllChatsForSidebar(setChats)
        return () => unsubscribe && unsubscribe()
    }, [userId, currUserUid])

    useEffect(() => {
        markMessagesSeen()

        if (messages && messages.length > 0) {
            setTimeout(() => {
                if (messageContainerRef.current) {
                    messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight
                }
            }, 100)
        }
    }, [messages, markMessagesSeen])

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen)

    const handleSwitch = (checked : boolean, chatUser) => {
        if(!userId || !currUserUid) return;
        const userRef = doc(firestore, "users", userId);
        try{
            updateDoc(userRef, {
                profileVisible: {
                    [currUserUid]: {
                        name: chatUser?.name,
                        checked: checked
                    }
                }
            })
            setChatUser((prev)=>({
                ...prev,
                profileVisible: {
                    ...prev.profileVisible,
                    [currUserUid]: checked
                }
            }))
            console.log("Switch changed too: ", checked);
        }
        catch(error) {
            console.error("Error switching user:", error);
        }
    }

    if (isLoading) return <ChatDetailLoader/>

    return (
        <div className="min-h-screen bg-black">
            <NavbarPage/>
            <div className="flex flex-1 overflow-hidden h-[calc(100vh-64px)]">
                {/* Sidebar */}
                <div
                    className={cn(
                        "fixed inset-y-0 left-0 z-30 w-80 bg-gray-900 border-r border-gray-800 transform transition-transform duration-300 ease-in-out pt-16",
                        sidebarOpen ? "translate-x-0" : "-translate-x-full",
                        "md:relative md:translate-x-0 md:transition-none",
                    )}
                >
                    <div className="p-4 border-b border-gray-800 flex justify-between items-center">
                        <h2 className="text-xl font-bold text-[#fe3e00]">Chats</h2>
                        <button onClick={toggleSidebar} className="p-2 rounded-full hover:bg-gray-800 md:hidden">
                            <X className="w-5 h-5"/>
                        </button>
                    </div>
                    <div className="overflow-y-auto h-[calc(100vh-4rem)]">
                        {visibleChats.map((chat) => (
                            <div
                                key={chat.id}
                                onClick={() => {
                                    router.push(`/chats/${chat.id}`)
                                    setSidebarOpen(false)
                                }}
                                className={cn(
                                    "p-4 flex items-center space-x-3 hover:bg-gray-800 cursor-pointer border-b border-gray-800",
                                    chat.id === userId ? "bg-gray-800" : "",
                                )}
                            >
                                <div className="relative">
                                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-gray-800">
                                        <Image
                                            src={chat.avatar || "/images/default-avatar.png"}
                                            alt={chat.name}
                                            width={48}
                                            height={48}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    {userStatus?.state === "online" && (
                                        <div className="relative">
                                            <div
                                                className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                                                    userStatus?.state === "online" ? "bg-green-500" : "bg-gray-400"
                                                }`}
                                            ></div>
                                        </div>
                                    )}
                                    {chat.unreadCount > 0 && (
                                        <div
                                            className="absolute -top-1 -right-1 bg-[#fe3e00] text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                                            {chat.unreadCount}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline">
                                        <h3 className="font-medium truncate">{chat.name}</h3>
                                        <span className="text-xs text-gray-400">
                      {formatTimeForChatList(chat.lastMessageTime || Date.now())}
                    </span>
                                    </div>
                                    <p className="text-sm text-gray-300 truncate">{chat.lastMessage}</p>
                                </div>
                            </div>
                        ))}
                        {hiddenChatsCount > 0 && (
                            <div className="bg-gray-800/50 p-4 text-center text-gray-400 text-sm">
                                <p>{hiddenChatsCount} older chats are hidden</p>
                                <p className="mt-1">Upgrade to view all your chats</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Chat Area */}
                <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
                    <div className="sticky top-0 bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center z-20">
                        <button onClick={toggleSidebar} className="p-2 hover:bg-gray-800 rounded-full mr-2 md:hidden">
                            <Menu className="w-6 h-6 text-white"/>
                        </button>
                        <button
                            onClick={() => router.push("/chats")}
                            className="p-2 hover:bg-gray-800 rounded-full mr-2 hidden md:block"
                        >
                            <ChevronLeft className="w-6 h-6 text-white"/>
                        </button>
                        <div className="relative">
                            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-gray-800">
                                <img
                                    src={chatUser?.photos?.[0] || "/images/default-avatar.png"}
                                    alt={chatUser?.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            {userStatus?.state === "online" && (
                                <div className="relative">
                                    <div
                                        className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                                            userStatus?.state === "online" ? "bg-green-500" : "bg-gray-400"
                                        }`}
                                    ></div>
                                </div>
                            )}
                        </div>
                        <div className="flex-1 ml-3 overflow-y-hidden">
                            <h2 className="font-semibold flex items-center gap-2 text-[#fe3e00]">
                                {chatUser?.name}
                                {chatUser?.type === "bot" && (
                                    <span
                                        className="px-2 py-1 bg-blue-900/30 text-blue-400 rounded-full text-xs font-medium flex items-center gap-1">
                    <Bot className="w-3 h-3"/> AI
                  </span>
                                )}
                            </h2>
                            <p className="text-xs text-gray-400">
                                {isOtherUserTyping
                                    ? "Typing..."
                                    : userStatus?.state === "online"
                                        ? "Online"
                                        : `Last seen ${moment(userStatus?.lastChanged).fromNow()}`}
                            </p>
                        </div>
                        <div className="flex items-center space-x-3">

                            {superLink && <RelationshipDropdown
                                relationshipStatus={relationshipStatus}
                                setRelationshipStatus={setRelationshipStatus}
                                userId={userId}
                                currUserUid={currUserUid}
                            />}

                  {/*          <div className="flex items-center gap-3 group relative">*/}
                  {/*              <Switch*/}
                  {/*                  id="twoFactorAuth"*/}
                  {/*                  className="data-[state=checked]:bg-[#FE3E00]"*/}
                  {/*              />*/}
                  {/*              /!* Tooltip-style label that shows on hover *!/*/}
                  {/*              <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2*/}
                  {/*bg-white border border-[#FE3E00] text-[#FE3E00] px-2 py-1 rounded*/}
                  {/*text-sm shadow-md opacity-0 group-hover:opacity-100*/}
                  {/*transition-opacity duration-200 hidden sm:block">*/}
                  {/*                  Enable Two-Factor Authentication*/}
                  {/*              </div>*/}
                  {/*          </div>*/}

                            <div className="flex items-center gap-3 relative group">
                                {/* The Switch */}
                                <Switch
                                    id="twoFactorAuth"
                                    checked={chatUser?.profileVisible?.[currUserUid] || false}
                                    onCheckedChange={(checked) => handleSwitch(checked, chatUser)}
                                    className="data-[state=checked]:bg-[#FE3E00]"
                                />
                                {/* Desktop hover label */}
                                {!isMobile && (
                                    <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2
                        bg-white border border-[#FE3E00] text-[#FE3E00] px-2 py-1 rounded
                        text-sm shadow-md opacity-0 group-hover:opacity-100
                        transition-opacity duration-200">
                                        Display My Relationship Status
                                    </div>
                                )}

                                {/* Mobile: Info Button */}
                                {isMobile && (
                                    <>
                                        <button
                                            className="text-[#FE3E00] text-xs font-bold border border-[#FE3E00] rounded-full w-5 h-5 flex items-center justify-center"
                                            onClick={() => setShowInfo(!showInfo)}
                                        >
                                            i
                                        </button>

                                        {showInfo && (
                                            <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2
                            bg-white border border-[#FE3E00] text-[#FE3E00] px-2 py-1 rounded
                            text-sm shadow-md">
                                                Enable Two-Factor Authentication
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                            <button
                                className="p-2 hover:bg-gray-800 rounded-full"
                                onClick={() => handleSuperLink()}
                            >
                                {superLink ? (
                                    <HeartIcon className="w-5 h-5 text-red-500"/>
                                ) : (
                                    <HeartIcon className="w-5 h-5 text-gray-300"/>
                                )}

                            </button>

                            <button
                                className="p-2 hover:bg-gray-800 rounded-full"
                                onClick={() => router.push("/download")}
                            >
                                <Phone className="w-5 h-5 text-gray-300"/>
                            </button>

                            <button
                                className="p-2 hover:bg-gray-800 rounded-full"
                                onClick={() => router.push("/download")}
                            >
                                <Video className="w-5 h-5 text-gray-300"/>
                            </button>
                        </div>
                    </div>

                    {(!canChat || errorBlock) ? (
                        <>

                            <div
                                className="flex-1 flex items-center justify-center bg-black bg-opacity-95 h-full"
                                style={{
                                    backgroundImage: "url('/placeholder.svg?height=800&width=800')",
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                    backgroundBlendMode: "overlay",
                                }}
                            >
                                <div
                                    className="bg-gray-900/80 backdrop-blur-sm p-8 rounded-xl border border-gray-800 shadow-xl max-w-md text-center">
                                    <div className="flex justify-center mb-6">
                                        <div
                                            className="w-20 h-20 rounded-full bg-gray-800/60 flex items-center justify-center">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-10 w-10 text-[#fe3e00]"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={1.5}
                                                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-3">Chat Locked</h3>
                                    {
                                        errorBlock ?
                                            (<p className="text-gray-300 mb-6">
                                                {errorBlock}
                                            </p>)
                                            :
                                            (<p className="text-gray-300 mb-6">
                                                You cannot chat with {chatUser?.name} until both of you have liked each other.
                                            </p>)

                                    }

                                    <button
                                        onClick={() => router.push(`/users/${userId}`)}
                                        className="bg-gradient-to-r from-[#fe3e00] to-[#fe3e00]/90 text-white px-6 py-3 rounded-full font-medium hover:shadow-lg hover:shadow-[#fe3e00]/20 transition-all"
                                    >
                                        View Profile
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <div
                                ref={messageContainerRef}
                                className="flex-1 overflow-y-auto py-4 px-4 bg-black bg-opacity-95 flex flex-col"
                                style={{
                                    backgroundImage: "url('/placeholder.svg?height=800&width=800')",
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                    backgroundBlendMode: "overlay",
                                    scrollbarWidth: "thin",
                                    scrollbarColor: "#8B0000 transparent",
                                    height: "calc(100vh - 180px)",
                                    maxHeight: "calc(100vh - 180px)",
                                }}
                            >
                                {messageGroups.length === 0 ? (
                                    <div className="flex-1 flex items-center justify-center h-full">
                                        <div
                                            className="bg-gray-900/80 backdrop-blur-sm p-6 rounded-xl border border-gray-800 shadow-xl max-w-md text-center">
                                            <div className="flex justify-center mb-4">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="h-12 w-12 text-[#fe3e00]"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={1.5}
                                                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                                    />
                                                </svg>
                                            </div>
                                            <h3 className="text-xl font-bold text-white mb-2">Start a conversation</h3>
                                            <p className="text-gray-400 mb-6">Say hello to {chatUser?.name} and start
                                                your conversation!</p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        {messageGroups.map((group) => (
                                            <div key={group.date} className="space-y-4 mb-6">
                                                <div className="flex justify-center mb-4">
                                                    <div
                                                        className="bg-gray-800 text-gray-300 text-xs px-3 py-1 rounded-full">
                                                        {formatMessageDate(group.timestamp)}
                                                    </div>
                                                </div>
                                                {group.messages.map((msg, index) => {
                                                    const isCurrentUser = msg.senderId === auth.currentUser?.uid
                                                    const showAvatar =
                                                        index === group.messages.length - 1 || group.messages[index + 1]?.senderId !== msg.senderId

                                                    return (
                                                        <div
                                                            key={msg.id}
                                                            className={cn(
                                                                "flex items-end",
                                                                isCurrentUser ? "justify-end" : "justify-start",
                                                                index < group.messages.length - 1 &&
                                                                group.messages[index + 1]?.senderId === msg.senderId
                                                                    ? "mb-1"
                                                                    : "mb-4",
                                                            )}
                                                        >
                                                            {!isCurrentUser && showAvatar && (
                                                                <div
                                                                    className="w-12 h-12 rounded-full overflow-hidden border-2 border-gray-800">
                                                                    <img
                                                                        src={chatUser?.photos?.[0] || "/images/default-avatar.png" || "/placeholder.svg"}
                                                                        alt={chatUser?.name}
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                </div>
                                                            )}
                                                            {!isCurrentUser && !showAvatar &&
                                                                <div className="w-12 mr-2"></div>}
                                                            <div
                                                                className={cn(
                                                                    "max-w-[75%] px-4 py-2 rounded-2xl",
                                                                    isCurrentUser
                                                                        ? "bg-[#fe3e00] text-white rounded-br-none"
                                                                        : "bg-gray-800 text-white rounded-bl-none",
                                                                )}
                                                            >
                                                                <div className="flex flex-col">
                                                                    <span>{msg.text}</span>
                                                                    <span
                                                                        className="text-xs opacity-70 text-right mt-1">
                                    {formatMessageTimestamp(msg.timestamp)}
                                  </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        ))}
                                        {isOtherUserTyping && (
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-12"></div>
                                                <div className="bg-gray-800 px-4 py-2 rounded-2xl rounded-bl-none">
                                                    <div className="flex gap-1">
                                                        <div
                                                            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                                        <div
                                                            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce animation-delay-150"></div>
                                                        <div
                                                            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce animation-delay-300"></div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>

                            <form
                                onSubmit={handleSendMessage}
                                className="bg-gray-900/95 backdrop-blur-sm border-t border-gray-800 p-4 sticky bottom-0 z-10"
                                style={{marginBottom: "20px"}}
                            >
                                <div className="flex items-center gap-3 max-w-4xl mx-auto">
                                    <div className="relative flex-1">
                                        <input
                                            type="text"
                                            value={messageInput}
                                            onChange={(e) => {
                                                setMessageInput(e.target.value)
                                                handleInputChange(e)
                                            }}
                                            placeholder="Type a message..."
                                            className="w-full rounded-full border border-gray-700 bg-gray-800/80 px-5 py-3 text-white focus:outline-none focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] pr-12 transition-all"
                                        />
                                        <div
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs">
                                            {messageInput.length > 0 && `${messageInput.length}/500`}
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        className="p-3 bg-gradient-to-r from-[#fe3e00] to-[#fe3e00]/90 text-white rounded-full hover:shadow-lg hover:shadow-[#fe3e00]/20 transition-all disabled:opacity-50 disabled:hover:shadow-none"
                                        disabled={!messageInput.trim()}
                                    >
                                        <Send className="w-5 h-5"/>
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

