"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Bell, MessageCircle, ChevronDown, LogOut, User, Globe, Home } from "lucide-react";
import Link from "next/link";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "@/lib/firebaseConfig";
import { doc, collection, onSnapshot } from "firebase/firestore";
import Image from "next/image";

const NavbarPage = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [user, setUser] = useState(null);
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [notificationCount, setNotificationCount] = useState<number>(0);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number>(0);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        // @ts-ignore
        setUser(user);
        setupListeners(user.uid);
      } else {
        setUser(null);
        setProfilePic(null);
        setNotificationCount(0);
        setUnreadMessagesCount(0);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const setupListeners = (userId: string) => {
    const userDocRef = doc(db, "users", userId);
    const unsubscribeProfile = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const userData = docSnap.data();
        setProfilePic(userData.photos?.[0] || null);
        setName(userData.name || null);
        setNotificationCount(userData.notificationCount || 0);
      }
    });

    const chatsCollectionRef = collection(db, "users", userId, "chats");
    const unsubscribeChats = onSnapshot(chatsCollectionRef, (snapshot) => {
      let totalUnread = 0;
      snapshot.forEach((doc) => {
        totalUnread += doc.data().unreadCount || 0;
      });
      setUnreadMessagesCount(totalUnread);
    });

    return () => {
      unsubscribeProfile();
      unsubscribeChats();
    };
  };


  useEffect(() => {
    setIsDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsDropdownOpen(false);
      router.push("/login");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <div>
      <nav className="flex text-white flex-row justify-between items-center w-full bg-black p-4">
        <Link href={user ? "/home" : "/"}>
          <div className="flex flex-row items-center">
            <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">d8</h6>
            <h6 className="text-white text-2xl md:text-3xl">byte</h6>
          </div>
        </Link>

        <div className="flex flex-row items-center space-x-6">
          <button className="relative" onClick={() => router.push("/home")}>
            <Home size={24} className="text-white hover:text-[#fe3e00] transition-all duration-300" />
          </button>

          <button className="relative" onClick={() => router.push("/activity")}>
            <Bell size={24} className="text-white hover:text-[#fe3e00] transition-all duration-300" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-xs text-white px-1 rounded-full">
                {notificationCount}
              </span>
            )}
          </button>

          <button className="relative" onClick={() => router.push("/chats")}>
            <MessageCircle size={24} className="text-white hover:text-[#fe3e00] transition-all duration-300" />
            {unreadMessagesCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-xs text-white px-1 rounded-full">
                {unreadMessagesCount}
              </span>
            )}
          </button>

          {/*<button className="relative" onClick={() => router.push("/global-chat")}>*/}
          {/*  <Globe size={24} className="text-white hover:text-[#fe3e00] transition-all duration-300" />*/}
          {/*</button>*/}

          <div ref={dropdownRef} className="relative flex items-center z-50 space-x-2 cursor-pointer" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
            <Image src={profilePic ?? "/default-avatar.jpg"} alt={name ?? "User Profile"} width={40} height={40} className="w-10 h-10 rounded-full border-2 border-white object-cover" />
            <p className="hidden md:block z-50">{name}</p>
            <ChevronDown className="text-white" />

            {isDropdownOpen && (
              <div className="absolute right-8 top-12 z-50 w-48 bg-gray-800 rounded-lg shadow-lg p-2">
                <button className="flex items-center p-2 w-full hover:bg-gray-700 rounded" onClick={() => router.push("/profile")}>
                  <User className="mr-2" size={16} /> Profile
                </button>
                <button className="flex items-center p-2 w-full text-red-500 hover:bg-gray-700 rounded" onClick={handleLogout}>
                  <LogOut className="mr-2" size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
};


export default NavbarPage;
