"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/firebaseConfig";
import { sendPasswordResetEmail } from "firebase/auth";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: { preventDefault: () => void; }) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (!email) {
            setError("Email is required");
            return;
        }

        try {
            setIsLoading(true);
            await sendPasswordResetEmail(auth, email);
            setMessage("Password reset email sent. Please check your inbox.");
        } catch (err) {
            console.error("Error sending password reset email:", err);
            // @ts-ignore
            setError(err.message || "Failed to send password reset email");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar question={undefined} onBack={undefined} showBack={undefined} />
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-md mx-auto">
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold mb-2">Reset your password</h1>
                        <p className="text-muted-foreground">
                            Enter your email to receive a password reset link
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                            />
                            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
                            {message && <p className="text-green-500 text-sm mt-1">{message}</p>}
                        </div>

                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? "Sending..." : "Send Reset Link"}
                        </Button>
                    </form>

                    <div className="mt-4 text-center">
                        <Link href="/login" className="text-sm text-[#fe3e00] hover:text-[#ff6b3d] transition-colors block">
                            Back to login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
