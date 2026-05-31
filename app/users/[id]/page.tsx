import { Suspense } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebaseConfig'; // Adjust the path to your Firebase config
import UserDetail from '@/components/UserDetail';
import { notFound } from 'next/navigation';
import { Timestamp } from 'firebase/firestore';

// Async function to fetch user data
async function fetchUserData(userId: string) {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return null;
    }

    const userData = userSnap.data();

    // Convert Firebase types to plain JS objects
    return {
      uid: userSnap.id,
      ...Object.entries(userData).reduce((acc, [key, value]) => {
        // Handle Timestamps
        if (value?.toDate && typeof value.toDate === 'function') {
          acc[key] = value.toDate().toISOString();
        }
        // Handle GeoPoints
        else if (value?.latitude && value?.longitude) {
          acc[key] = {
            latitude: value.latitude,
            longitude: value.longitude
          };
        }
        // Handle other cases
        else {
          acc[key] = value;
        }
        return acc;
      }, {} as Record<string, any>),
    };
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

// Loading component while fetching data
function UserDetailLoading() {
  return (
      <div className="flex justify-center items-center min-h-screen bg-black text-white">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-white"></div>
      </div>
  );
}

export default async function UserDetailPage({
                                               params,
                                             }: {
  params: Promise<{ id: string }>;  // Explicitly make params a Promise
}) {
  const { id } = await params; // Await params to extract the value
  const userData = await fetchUserData(id);

  if (!userData) {
    return notFound();
  }

  return (
      <Suspense fallback={<UserDetailLoading />}>
        <UserDetail user={userData} />
      </Suspense>
  );
}
