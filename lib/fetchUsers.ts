import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebaseConfig';

export async function fetchAllUsers() {
  try {
    const querySnapshot = await getDocs(collection(db, 'users'));
    const users = querySnapshot.docs.map((doc) => ({
      uid: doc.id,
      ...doc.data(),
    }));

    return users;
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}
