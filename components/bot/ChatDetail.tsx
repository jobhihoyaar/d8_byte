// components/bots/ChatDetail.tsx
"use client"
import { useState, useEffect, useRef, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Send, Bot, ChevronLeft } from "lucide-react"
import { AiBots, AIBot } from "@/lib/aiBots"
import { Client } from "@gradio/client"
import moment from "moment"
import Image from "next/image"
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebaseConfig";

interface Message {
    id: string
    text: string
    senderId: string // 'user' or 'bot'
    timestamp: number
}

interface ChatDetailProps {
    botId: string
}

export const ChatDetailLoader = () => (
    <div className="min-h-screen bg-black text-white flex flex-col justify-center items-center">
        <div className="flex flex-col items-center space-y-6">
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-t-2 border-[#fe3e00] animate-spin"></div>
                <div className="absolute inset-2 rounded-full border-t-2 border-[#fe3e00] animate-spin animation-delay-150"></div>
                <div className="absolute inset-4 rounded-full border-t-2 border-[#fe3e00] animate-spin animation-delay-300"></div>
            </div>
            <p className="text-lg text-gray-300 animate-pulse">Loading your conversation...</p>
        </div>
    </div>
)

export default function ChatDetail({ botId }: ChatDetailProps) {
    const router = useRouter()
    const [messages, setMessages] = useState<Message[]>([])
    const [messageInput, setMessageInput] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [bot, setBot] = useState<AIBot | null>(null)
    const [isTyping, setIsTyping] = useState(false)
    const messageContainerRef = useRef<HTMLDivElement>(null)
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                setCurrentUserId(user.uid);
                console.log("🔐 Current user ID:", user.uid);
            } else {
                setCurrentUserId(null);
                console.log("❌ No authenticated user");
            }
        });

        return () => unsubscribe();
    }, []);


    // Initialize chat with the bot
    useEffect(() => {
        const foundBot = AiBots.find(b => b.id === botId)
        if (!foundBot) {
            router.push("/home")
            return
        }

        setBot(foundBot)
        setIsLoading(false)

        // Initialize conversation with a welcome message
        setMessages([
            {
                id: 'welcome',
                text: `Hi! I'm ${foundBot.name}. ${foundBot.bio}`,
                senderId: 'bot',
                timestamp: Date.now()
            }
        ])
    }, [botId, router])

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageInput.trim() || !bot) return;

        console.log("📤 Sending message directly from UI:", messageInput);
        console.log("👤 Current user ID:", currentUserId);

        const userMessage: Message = {
            id: Date.now().toString(),
            text: messageInput,
            senderId: 'user',
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, userMessage]);
        setMessageInput("");
        setIsTyping(true);

        try {
            // Use the userId sent from the UI, or generate anonymous ID as fallback
            const finalUserId = currentUserId || "anonymous_" + Date.now().toString();
            console.log("👤 Final User ID to use:", finalUserId);

            const payload = {
                api_tier: "FREE_TIER",
                user_id: finalUserId,
                persona_name: "Ravenna_Bloom", // You can change this to bot.name if needed
                user_prompt: messageInput,
            };
            console.log("📦 Payload to send:", payload);

            console.log("🔄 Making direct request to external API...");
            const response = await fetch('https://apis-service-237050011832.us-central1.run.app/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            console.log("📡 External API response status:", response.status);
            console.log("📡 External API response ok:", response.ok);

            const data = await response.json();
            console.log("📄 External API response data:", data);

            if (!response.ok) {
                console.error("❌ External API returned error:", data);
                throw new Error(data.response || 'Failed to get response from AI');
            }

            console.log("✅ Successfully got response from external API");
            console.log("💬 Bot response:", data.response);

            // Ensure we have a string response
            const botResponse = typeof data.response === 'string'
                ? data.response
                : JSON.stringify(data.response);

            const botMessage: Message = {
                id: Date.now().toString(),
                text: botResponse,
                senderId: 'bot',
                timestamp: Date.now()
            };

            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error("💥 Error sending message directly from UI:", error);
            const errorMessage: Message = {
                id: 'error-' + Date.now().toString(),
                text: "Sorry, I'm having trouble responding right now. Please try again later.",
                senderId: 'bot',
                timestamp: Date.now()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsTyping(false);
        }
    };

    // Scroll to bottom when messages change
    useEffect(() => {
        if (messageContainerRef.current) {
            messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight
        }
    }, [messages])

    if (isLoading) return <ChatDetailLoader />

    return (
        <div className="min-h-screen bg-black">
            <div className="flex flex-1 overflow-hidden h-[calc(100vh-64px)]">
                {/* Main Chat Area */}
                <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
                    {/* Header */}
                    <div className="sticky top-0 bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center z-20">
                        <button
                            onClick={() => router.push("/home")}
                            className="p-2 hover:bg-gray-800 rounded-full mr-2"
                        >
                            <ChevronLeft className="w-6 h-6 text-white" />
                        </button>
                        <div className="relative">
                            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-gray-800">
                                <Image
                                    src={bot?.photos[0] || "/images/default-avatar.png"}
                                    alt={bot?.name || "Name of bot"}
                                    width={48}
                                    height={48}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500"></div>
                        </div>
                        <div className="flex-1 ml-3 overflow-y-hidden">
                            <h2 className="font-semibold flex items-center gap-2 text-[#fe3e00]">
                                {bot?.name}
                                <span className="px-2 py-1 bg-blue-900/30 text-blue-400 rounded-full text-xs font-medium flex items-center gap-1">
                  <Bot className="w-3 h-3" /> AI
                </span>
                            </h2>
                            <p className="text-xs text-gray-400">
                                {isTyping ? "Typing..." : "Online"}
                            </p>
                        </div>
                    </div>

                    {/* Messages */}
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
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={cn(
                                    "flex mb-4",
                                    message.senderId === 'user' ? "justify-end" : "justify-start"
                                )}
                            >
                                <div
                                    className={cn(
                                        "max-w-[75%] px-4 py-2 rounded-2xl",
                                        message.senderId === 'user'
                                            ? "bg-[#fe3e00] text-white rounded-br-none"
                                            : "bg-gray-800 text-white rounded-bl-none"
                                    )}
                                >
                                    <div className="flex flex-col">
                                        <span>{message.text}</span>
                                        <span className="text-xs opacity-70 text-right mt-1">
                      {moment(message.timestamp).format('h:mm A')}
                    </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-12"></div>
                                <div className="bg-gray-800 px-4 py-2 rounded-2xl rounded-bl-none">
                                    <div className="flex gap-1">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce animation-delay-150"></div>
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce animation-delay-300"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Input */}
                    <form
                        onSubmit={handleSendMessage}
                        className="bg-gray-900/95 backdrop-blur-sm border-t border-gray-800 p-4 sticky bottom-0 z-10"
                        style={{ marginBottom: "20px" }}
                    >
                        <div className="flex items-center gap-3 max-w-4xl mx-auto">
                            <div className="relative flex-1">
                                <input
                                    type="text"
                                    value={messageInput}
                                    onChange={(e) => setMessageInput(e.target.value)}
                                    placeholder="Type a message..."
                                    className="w-full rounded-full border border-gray-700 bg-gray-800/80 px-5 py-3 text-white focus:outline-none focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] pr-12 transition-all"
                                />
                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs">
                                    {messageInput.length > 0 && `${messageInput.length}/500`}
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="p-3 bg-gradient-to-r from-[#fe3e00] to-[#fe3e00]/90 text-white rounded-full hover:shadow-lg hover:shadow-[#fe3e00]/20 transition-all disabled:opacity-50 disabled:hover:shadow-none"
                                disabled={!messageInput.trim() || isTyping}
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

function cn(...classes: string[]) {
    return classes.filter(Boolean).join(' ')
}