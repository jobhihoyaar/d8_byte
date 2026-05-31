import admin from '@/lib/firebaseAdmin';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    const { email } = await req.json(); // 👈 parse body properly

    if (!email) {
        return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    try {
        const user = await admin.auth().getUserByEmail(email);

        return NextResponse.json(
            { uid: user.uid },
            { status: 200 }
        );
    } catch (error) {
        console.error('Error getting user:', error);
        return NextResponse.json(
            { error: 'User not found' },
            { status: 404 }
        );
    }
}
