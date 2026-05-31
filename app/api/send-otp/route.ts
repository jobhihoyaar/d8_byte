// app/api/send-otp/route.ts
import { NextResponse } from "next/server";
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import { db } from "@/lib/firebaseConfig";
import { doc, setDoc, getDoc, deleteDoc, serverTimestamp } from "firebase/firestore";

function generateOtp(length = 6): string {
    const buffer = crypto.randomBytes(length);
    const digits = buffer.toString('hex').replace(/\D/g, '').slice(0, length);
    return digits.padStart(length, '0');
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email } = body;

        if (!email) {
            return NextResponse.json({
                error: 'Email address required',
            }, { status: 400 });
        }

        const otpDocRef = doc(db, "otps", email);
        const otpDoc = await getDoc(otpDocRef);

        if (otpDoc.exists()) {
            const otpData = otpDoc.data();
            if (otpData.expiresAt > Date.now()) {
                return NextResponse.json({
                    error: 'An OTP has already been sent. Please wait before requesting a new one.',
                }, { status: 429 });
            }
        }

        const otp = generateOtp(6);
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

        await setDoc(otpDocRef, {
            otp,
            expiresAt,
            email,
            createdAt: serverTimestamp(),
            verified: false
        });

        const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: process.env.EMAIL_USER!,
                pass: process.env.EMAIL_PASS!,
            },
        });

        await transporter.sendMail({
            from: "Your App Name",
            to: email,
            subject: "Your OTP Code",
            text: `Your OTP is ${otp}. It expires in 10 minutes.`,
            html: `
                <div>
                    <h2>Your OTP Code</h2>
                    <p>Your verification code is: <strong>${otp}</strong></p>
                    <p>This code will expire in 10 minutes.</p>
                </div>
            `
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error(`OTP Error: ${error}`);
        return NextResponse.json({
            error: 'Failed to send OTP',
        }, { status: 500 });
    }
}

export async function GET(req: Request) {
    try {

        const { searchParams } = new URL(req.url);
        const email = searchParams.get('email');
        const otp = searchParams.get('otp');

        if (!email || !otp) {
            return NextResponse.json({
                error: 'Email and OTP are required',
            }, { status: 400 });
        }

        const otpDocRef = doc(db, "otps", email);
        const otpDoc = await getDoc(otpDocRef);

        if (!otpDoc.exists()) {
            return NextResponse.json({
                error: 'No OTP found for this email. Please request a new OTP.',
            }, { status: 404 });
        }

        const otpData = otpDoc.data();

        if (otpData.expiresAt < Date.now()) {
            await deleteDoc(otpDocRef);
            return NextResponse.json({
                error: 'OTP has expired. Please request a new one.',
            }, { status: 410 });
        }
        console.log(`${otpData.otp} is ${otp}`);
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
