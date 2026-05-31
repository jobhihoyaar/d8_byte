// components/RelationshipDropdown.tsx
import {generateChatId} from '@/utils/ChatHelper';
import React from 'react';
import {Firestore, doc, updateDoc, arrayUnion} from "firebase/firestore";
import {firestore} from "@/lib/firebaseConfig"

type RelationshipStatus =
    | 'partner'
    | 'comet'
    | 'friend'
    | 'crush'
    | 'exploring'
    | null;

interface Props {
    relationshipStatus: RelationshipStatus;
    setRelationshipStatus: (status: RelationshipStatus) => void;
    userId: string;
    currUserUid: string;
}

const RelationshipDropdown: React.FC<Props> = ({
                                                   relationshipStatus,
                                                   setRelationshipStatus,
                                                   userId,
                                                   currUserUid,
                                               }) => {
    const options: RelationshipStatus[] = ['partner', 'comet', 'friend', 'crush', 'exploring'];
    const updateSuperLinkStatus = async (firestore: Firestore, userId: string, currUserUid: string, newStatus: string) => {
        console.log("Ho gaya ")
        if (!userId || !currUserUid) return;
        const chatId = generateChatId(userId, currUserUid);
        const likesRef = doc(firestore, "likes", chatId);
        const userRef = doc(firestore, "users", userId, "chats", currUserUid);
        try {
            await updateDoc(userRef, {
                relationships: newStatus
            })
            await updateDoc(likesRef, {
                status: newStatus, // or data[chatId]: newStatus if you’re using that dynamic field style
            });
        } catch (error) {
            console.error("Error updating superLink status:", error);
        }
    };

    // @ts-ignore
    // @ts-ignore
    return (
        <div className="relative inline-block text-left">
            <select
                value={relationshipStatus || ''}
                onChange={(e) =>{
                    setRelationshipStatus(e.target.value === '' ? null : (e.target.value as RelationshipStatus))
                    updateSuperLinkStatus(firestore, userId, currUserUid, e.target.value);
                }}
                className="bg-[#0f172a] text-white border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
                <option value="">Select Relationship</option>
                {options.map((status) => (
                    //@ts-ignore
                    <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default RelationshipDropdown;
