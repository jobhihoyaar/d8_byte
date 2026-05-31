"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { auth } from "@/lib/firebaseConfig"; // Ensure the correct import path
import { onAuthStateChanged, User, setPersistence, browserLocalPersistence, browserSessionPersistence } from "firebase/auth";

interface AuthContextType {
    user: User | null;
    userId: string | null;
    setPersistenceType: (type: 'local' | 'session') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userId, setUserId] = useState<string | null>(null);

    const setPersistenceType = async (type: 'local' | 'session') => {
        try {
            await setPersistence(
                auth,
                type === 'local' ? browserLocalPersistence : browserSessionPersistence
            );
        } catch (error) {
            console.error('Error setting persistence:', error);
        }
    };

    useEffect(() => {
        // Set default persistence to local
        setPersistenceType('local');

        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            setUserId(user ? user.uid : null);
        });

        return () => unsubscribe();
    }, []);

    return (
        <AuthContext.Provider value={{ user, userId, setPersistenceType }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within an AuthProvider");
    return context;
}
