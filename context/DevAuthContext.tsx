import { createContext, useContext, ReactNode } from "react";
import { User } from "firebase/auth";

interface AuthContextType {
    user: User | null;
    userId: string | null;
}

// Create a mock user for development
const mockUser = {
    uid: 'dev-admin-user',
    email: 'dev@admin.com',
    displayName: 'Dev Admin',
    emailVerified: true,
    isAnonymous: false,
    metadata: {},
    providerData: [],
    refreshToken: 'mock-token',
    tenantId: null,
    phoneNumber: null,
    photoURL: null,
    providerId: 'firebase',
    delete: async () => {},
    getIdToken: async () => 'mock-token',
    getIdTokenResult: async () => ({
        token: 'mock-token',
        authTime: new Date().toISOString(),
        issuedAtTime: new Date().toISOString(),
        expirationTime: new Date(Date.now() + 3600000).toISOString(),
        signInProvider: null,
        claims: { admin: true }
    }),
    reload: async () => {},
    toJSON: () => ({})
} as unknown as User;

const DevAuthContext = createContext<AuthContextType>({
    user: mockUser,
    userId: mockUser.uid
});

export function DevAuthProvider({ children }: { children: ReactNode }) {
    return (
        <DevAuthContext.Provider value={{ user: mockUser, userId: mockUser.uid }}>
            {children}
        </DevAuthContext.Provider>
    );
}

export function useDevAuth() {
    const context = useContext(DevAuthContext);
    if (!context) throw new Error("useDevAuth must be used within a DevAuthProvider");
    return context;
} 