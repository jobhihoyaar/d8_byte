import { getDocs, collection } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"
import CommunityFeedbackPage from "@/components/community-profile-feedback/CommunityFeedbackPage"
import { auth } from "@/lib/firebaseConfig"
interface Profile {
    id: string
    name: string
    photos: string[]
    avatar: string
    bio: string
    age: number
    gender: string
    location: string
    interests?: string[]
    occupation?: string
    isHuman?: boolean
    relationshipStatus: string
    backgroundCheckVerified?: any
    stiTestShared?: any
}

// Server-side data fetching
async function fetchProfilesForReview(): Promise<Profile[]> {
    try {

        const usersSnapshot = await getDocs(collection(db, "users"))
        const usersData = usersSnapshot.docs.map((doc) => {
            const data = doc.data() as Profile;
            return {
            // @ts-ignore
                id: doc.id,
            // @ts-ignore
                name: data.name || "Unknown",   // default if name missing
                ...data
            };
        }) as Profile[];

        console.log({usersData});
        return usersData
        // const shuffled = usersData.sort(() => 0.5 - Math.random())
        // return shuffled.slice(0, 20) // Return 20 random profiles
    } catch (error) {
        console.error("Error fetching profiles for review:", error)
        return []
    }
}

export default async function Page() {
    // Server-side fetch
    const profiles = await fetchProfilesForReview()

    //@ts-ignore
    return <CommunityFeedbackPage initialProfiles={JSON.stringify(profiles)} />
}
