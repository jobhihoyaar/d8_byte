import { useEffect, useState } from "react";
import { auth, firestore } from "@/lib/firebaseConfig";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  limit,
  doc,
  getDoc,
  Timestamp,
  serverTimestamp,
  setDoc,
  deleteDoc,
  DocumentData
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

interface GlobalChatMessage {
  id: string;
  senderId: string;
  userName: string;
  userPhoto: string;
  text: string;
  timestamp: number;
}

export const useGlobalChat = () => {
  const [messages, setMessages] = useState<GlobalChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [onlineUsers, setOnlineUsers] = useState<number>(0);
  const [onlineUsersList, setOnlineUsersList] = useState<any[]>([]);

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Listen for global chat messages
  useEffect(() => {
    if (!currentUser) return;

    const messagesRef = collection(firestore, 'globalChat');
    const q = query(
      messagesRef,
      orderBy('timestamp', 'desc'),
      limit(50) // Limit to last 50 messages
    );

    console.log("🌐 Setting up global chat listener");
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      console.log(`📥 Received ${snapshot.docs.length} global chat messages`);
      
      // Process messages with user data
      const messagesWithUserData = await Promise.all(
        snapshot.docs.map(async (docSnapshot) => {
          const messageData = docSnapshot.data();
          let userName = "Unknown User";
          let userPhoto = "/images/default-avatar.png";
          
          try {
            // Get user data for each message
            const userDoc = await getDoc(doc(firestore, 'users', messageData.senderId));
            if (userDoc.exists()) {
              const userData = userDoc.data() as DocumentData;
              userName = userData.name || "Unknown User";
              userPhoto = userData.photos?.[0] || "/images/default-avatar.png";
            }
          } catch (error) {
            console.error(`Error fetching user data for message ${docSnapshot.id}:`, error);
          }
          
          return {
            id: docSnapshot.id,
            senderId: messageData.senderId,
            userName,
            userPhoto,
            text: messageData.text,
            timestamp: messageData.timestamp?.toMillis() || Date.now(),
          } as GlobalChatMessage;
        })
      );
      
      // Sort messages by timestamp (newest last)
      const sortedMessages = messagesWithUserData.sort((a, b) => a.timestamp - b.timestamp);
      setMessages(sortedMessages);
      setLoading(false);
    });

    return () => {
      console.log("🔄 Unsubscribing from global chat");
      unsubscribe();
    };
  }, [currentUser]);

  // Track online users count
  useEffect(() => {
    if (!currentUser) return;

    const onlineUsersRef = collection(firestore, 'onlineUsers');
    
    const unsubscribe = onSnapshot(onlineUsersRef, (snapshot) => {
      // Filter out stale online status (older than 5 minutes)
      const now = Date.now();
      const activeUsers = snapshot.docs.filter(doc => {
        const data = doc.data();
        // If lastActive is a server timestamp, convert to milliseconds
        const lastActive = data.lastActive?.toMillis ? data.lastActive.toMillis() : now;
        // Consider users active if they've been active in the last 5 minutes
        return now - lastActive < 5 * 60 * 1000; // 5 minutes
      });
      
      setOnlineUsers(activeUsers.length);
      const onlineUsersListData = activeUsers.map((doc) => ({ id: doc.id, ...doc.data() }));
      setOnlineUsersList(onlineUsersListData);
    });

    // Add current user to online users and update timestamp regularly
    const addOnlineUser = async () => {
      try {
        const userRef = doc(firestore, 'onlineUsers', currentUser.uid);
        await setDoc(userRef, {
          userId: currentUser.uid,
          lastActive: serverTimestamp()
        });
      } catch (error) {
        console.error("Error adding online user:", error);
      }
    };

    // Update online status immediately and every minute
    addOnlineUser();
    const intervalId = setInterval(addOnlineUser, 60000); // Update every minute

    return () => {
      unsubscribe();
      clearInterval(intervalId);
      // Remove user from online users when component unmounts
      if (currentUser) {
        const userRef = doc(firestore, 'onlineUsers', currentUser.uid);
        deleteDoc(userRef).catch(error => {
          console.error("Error removing online user:", error);
        });
      }
    };
  }, [currentUser]);

  // Send a message to the global chat
  const sendMessage = async (text: string) => {
    if (!currentUser || !text.trim()) {
      console.warn("⚠️ No user or empty message. Message not sent.");
      return;
    }

    try {
      console.log("📤 Sending global chat message");
      
      // Get user data for the message
      const userDoc = await getDoc(doc(firestore, 'users', currentUser.uid));
      let userName = "Unknown User";
      let userPhoto = "/images/default-avatar.png";
      
      if (userDoc.exists()) {
        const userData = userDoc.data() as DocumentData;
        userName = userData.name || "Unknown User";
        userPhoto = userData.photos?.[0] || "/images/default-avatar.png";
      }
      
      // Add message to Firestore
      await addDoc(collection(firestore, 'globalChat'), {
        senderId: currentUser.uid,
        text,
        timestamp: Timestamp.now(),
        userName, // Store username directly in message for faster rendering
        userPhoto // Store user photo directly in message for faster rendering
      });
      
      console.log("✅ Global message sent successfully");
    } catch (error) {
      console.error("❌ Error sending global message:", error);
    }
  };

  return {
    messages,
    sendMessage,
    loading,
    onlineUsers,
    onlineUsersList
  };
};
