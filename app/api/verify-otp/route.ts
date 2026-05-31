// app/api/verify-otp/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/firebaseConfig";
import { doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, otp } = body;

        if (!email || !otp) {
            return NextResponse.json({
                error: 'Email and OTP are required',
            }, { status: 400 });
        }
        console.log("email", email);
        console.log("otp", otp);
        const otpDocRef = doc(db, "otps", email);
        const otpDoc = await getDoc(otpDocRef);

        if (!otpDoc.exists()) {
            return NextResponse.json({
                error: 'No OTP found for this email. Please request a new OTP.',
            }, { status: 404 });
        }

        const otpData = otpDoc.data();
        console.log("otp", otpData);
        if (otpData.expiresAt < Date.now()) {
            await deleteDoc(otpDocRef);
            return NextResponse.json({
                error: 'OTP has expired. Please request a new one.',
            }, { status: 410 });
        }
        console.log("OTP", otpData.otp);
        if (otpData.otp !== otp) {
            return NextResponse.json({
                error: 'Invalid OTP',
            }, { status: 401 });
        }

        await setDoc(otpDocRef, { verified: true }, { merge: true });

        return NextResponse.json({
            success: true,
            verified: true,
            emailVerified: true
        });
    } catch (error) {
        console.error(`OTP Verification Error: ${error}`);
        return NextResponse.json({
            error: 'Failed to verify OTP',
        }, { status: 500 });
    }
}
