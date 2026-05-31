"use client";

import {useEffect, useState} from "react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {cn} from "@/lib/utils";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    setPersistence,
    browserSessionPersistence,
    browserLocalPersistence
} from "firebase/auth";
import {auth, db} from "@/lib/firebaseConfig";
import {Eye, EyeOff} from "lucide-react";
import {doc, getDoc} from "firebase/firestore";

interface FormData {
    email: string;
    password: string;
    keepSignedIn: boolean;
    otp?: string;
}

interface FormErrors {
    email?: string;
    password?: string;
    otp?: any;
}

interface ApiResponse {
    success?: boolean;
    error?: string;
    status?: number;
    ok?: boolean;
}

export default function LoginPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<FormData>({
        email: "",
        password: "",
        keepSignedIn: true,
        otp: ""
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [loading, setLoading] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const [cooldown, setCooldown] = useState<number | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [requires2FA, setRequires2FA] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otpResendDisabled, setOtpResendDisabled] = useState(false);
    const [otpResendTimer, setOtpResendTimer] = useState(30);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                router.push("/home");
            }
        });

        const storedCooldown = localStorage.getItem("loginCooldown");
        if (storedCooldown) {
            const remainingTime = Math.max(0, Number(storedCooldown) - Date.now());
            if (remainingTime > 0) {
                setCooldown(remainingTime);
            } else {
                localStorage.removeItem("loginCooldown");
            }
        }

        return () => unsubscribe();
    }, [router]);

    useEffect(() => {
        if (cooldown !== null) {
            const interval = setInterval(() => {
                setCooldown((prev) => {
                    if (prev && prev > 1000) {
                        return prev - 1000;
                    } else {
                        localStorage.removeItem("loginCooldown");
                        clearInterval(interval);
                        return null;
                    }
                });
            }, 1000);

            return () => clearInterval(interval);
        }
    }, [cooldown]);

    useEffect(() => {
        if (otpResendDisabled) {
            const timer = setInterval(() => {
                setOtpResendTimer((prev) => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        setOtpResendDisabled(false);
                        return 30;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(timer);
        }
    }, [otpResendDisabled]);

    const validateStep = () => {
        const newErrors: FormErrors = {};

        switch (step) {
            case 1:
                if (!formData.email) {
                    newErrors.email = "Email is required";
                } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
                    newErrors.email = "Please enter a valid email";
                }
                break;
            case 2:
                if (!formData.otp) {
                    newErrors.otp = "OTP is required";
                } else if (!/^\d{6}$/.test(formData.otp)) {
                    newErrors.otp = "OTP must be 6 digits";
                }
                break;
            case 3:
                if (!formData.password) {
                    newErrors.password = "Password is required";
                }
                break;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = async () => {
        if (!validateStep()) {
            return;
        }

        if(step === 1){
            setLoading(true);
            try{
                const is2FAEnabled = await checkIf2FAEnabled(formData.email);
                if(is2FAEnabled){
                    setStep(prev => prev + 1);
                    setRequires2FA(true);
                    await sendOtp();
                }
                else{
                    setStep(prev => prev + 2);
                }
            }
            catch (e) {
                console.error("Error checking 2FA: ", e);
            }
            finally {
                setLoading(false)
            }
        }
        else{
            setStep(prev => prev + 1);
        }
    };

    const handleBack = () => {
        setErrors({});
        setStep((prev) => prev - 1);
    };

    const updateFormData = (field: keyof FormData, value: string | boolean) => {
        setFormData((prev) => ({...prev, [field]: value}));
        setErrors((prev) => ({...prev, [field]: undefined}));
    };

    const checkIf2FAEnabled = async (email: string) => {
        try {
            console.log("[checkIf2FAEnabled] Checking 2FA for:", email);

            // First try to get user by email to get UID
            const res = await fetch('/api/get-uid', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({email}),
            });

            console.log("[checkIf2FAEnabled] /api/get-uid response status:", res.status);

            if (!res.ok) {
                const errorText = await res.text();
                console.error("[checkIf2FAEnabled] Error getting UID:", errorText);
                return false;
            }

            const { uid } = await res.json();
            console.log("[checkIf2FAEnabled] Received UID:", uid);

            // Now check if 2FA is enabled
            const userDocRef = doc(db, 'users', uid);
            console.log("[checkIf2FAEnabled] Firestore doc ref created for UID:", uid);

            const userDoc = await getDoc(userDocRef);
            console.log("[checkIf2FAEnabled] Firestore doc exists?", userDoc.exists());

            if (!userDoc.exists()) {
                console.warn("[checkIf2FAEnabled] User doc does not exist for UID:", uid);
                return false;
            }

            const userData = userDoc.data();
            console.log("[checkIf2FAEnabled] User data:", userData);

            const is2FA = userData?.isTwoFactorAuth === true;
            console.log("[checkIf2FAEnabled] isTwoFactorAuth:", is2FA);

            return is2FA;
        } catch (error) {
            console.error("[checkIf2FAEnabled] Error checking 2FA status:", error);
            return false;
        }
    };

    const sendOtp = async () => {
        try {
            setLoading(true);
            const response: ApiResponse = await fetch("/api/send-otp", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({email: formData.email}),
            });

            setOtpSent(true);
            setOtpResendDisabled(true);
            setErrors({});
            if (response.status === 429) {
                console.log("aa gaya status code 429 bete")
                setErrors({otp: "An OTP has already been sent. Please wait before requesting a new one."});
            }
            else if (!response.ok) {
                // throw new Error("Failed to send OTP");
                console.log(response);
                setErrors({otp: response.error});
            }

        } catch (error) {
            console.error("Error sending OTP:", error);
            setErrors({otp: error});
            // setErrors({ otp: "Failed to send OTP. Please try again." });
        } finally {
            setLoading(false);
        }
    };

    const verifyOtp = async () => {
        if (!validateStep()) return;

        setLoading(true);
        try {
            const response = await fetch(`/api/send-otp?email=${formData.email}&otp=${formData.otp}`);

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "OTP verification failed");
            }

            // OTP verified successfully, complete the login
            await completeLogin();
        } catch (error: any) {
            setErrors({otp: error.message || "Invalid OTP"});
            setLoading(false);
        }
        finally {
            setLoading(false);
        }
    };

    const completeLogin = async () => {
        try {
            // Set persistence based on keepSignedIn checkbox
            await setPersistence(
                auth,
                formData.keepSignedIn ? browserLocalPersistence : browserSessionPersistence
            );

            const userCredential = await signInWithEmailAndPassword(
                auth,
                formData.email,
                formData.password
            );

            if (userCredential.user) {
                router.push("/home");
            }
        } catch (error: any) {
            setErrors({password: "Incorrect password"});
            setAttempts((prev) => prev + 1);

            if (attempts + 1 >= 5) {
                const lockoutTime = Date.now() + 5 * 60 * 1000; // 5 minutes
                localStorage.setItem("loginCooldown", lockoutTime.toString());
                setCooldown(5 * 60 * 1000);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!validateStep() || cooldown !== null) return;

        setLoading(true);
        setErrors({});

        try {
            // First check if 2FA is enabled for this user
            // const is2FAEnabled = await checkIf2FAEnabled(formData.email);
            //
            // if (is2FAEnabled) {
            //     setRequires2FA(true);
            //     await sendOtp();
            //     setStep(3); // Move to OTP step
            //     return;
            // }

            // If 2FA is not enabled, proceed with normal login
            await completeLogin();
        } catch (error: any) {
            setErrors({password: "Incorrect password"});
            setAttempts((prev) => prev + 1);

            if (attempts + 1 >= 5) {
                const lockoutTime = Date.now() + 5 * 60 * 1000; // 5 minutes
                localStorage.setItem("loginCooldown", lockoutTime.toString());
                setCooldown(5 * 60 * 1000);
            }
            setLoading(false);
        }
        finally {
            setLoading(false);
        }
    };

    const handleOTPVerification = async () => {
        if(!validateStep()) return;
        setLoading(true);

        try{
            if(requires2FA){
                const response = await fetch(`/api/send-otp?email=${formData.email}&otp=${formData.otp}`);

                if(!response.ok) {
                    const data = await response.json();
                    throw new Error(data.error || "OTP verification failed");
                }
            }

            setStep(3);
        }
        catch(error: any) {
            setErrors({otp: error.message || "Invalid OTP"});
        }
        finally {
            setLoading(false);
        }
    }

    const formatTime = (ms: number) => {
        const minutes = Math.floor(ms / 60000);
        const seconds = ((ms % 60000) / 1000).toFixed(0);
        return `${minutes}:${seconds.padStart(2, "0")}`;
    };

    return (
        <div className="min-h-screen flex flex-col bg-black text-white">
            <Navbar
                question={
                    step === 1 ? "Welcome back!" :
                        step === 2 ? "Enter your OTP" :
                            "Enter your password"
                }
                onBack={handleBack}
                showBack={step > 1}
            />

            <div className="flex-1 text-white">
                <div className="max-w-xl mx-auto px-4 py-8">
                    <div className="w-full">
                        {cooldown !== null && (
                            <div className="mb-4 text-center text-red-500">
                                Too many failed attempts. Please wait {formatTime(cooldown)} before trying again.
                            </div>
                        )}

                        {/* Email Step */}
                        {step === 1 && (
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <Input
                                        type="email"
                                        placeholder="Enter your email"
                                        value={formData.email}
                                        onChange={(e) => updateFormData("email", e.target.value)}
                                        className={cn("h-12 text-lg text-white", errors.email && "border-red-500")}
                                        onKeyDown={(e) => e.key === "Enter" && handleNext()}
                                    />
                                    {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
                                </div>

                                <p className="text-sm">
                                    Don&#39;t have an account?{" "}
                                    <Link href="/signup" className="text-[#fe3e00] hover:text-[#fe3e00]">
                                        Sign up
                                    </Link>
                                </p>

                                <Link
                                    href="/forgot-password"
                                    className="text-sm text-[#fe3e00] hover:text-[#ff6b3d] transition-colors text-left block"
                                >
                                    Forgot Password?
                                </Link>
                            </div>
                        )}

                        {/* OTP Step */}
                        {step === 2 && (
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <p className="text-sm text-gray-300">
                                        {otpSent || requires2FA
                                            ? "We've sent a 6-digit OTP to your email. Please check your inbox."
                                            : "Please enter your OTP if you have two-factor authentication enabled, or click Next to continue."}
                                    </p>
                                    <Input
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        placeholder="Enter 6-digit OTP (if required)"
                                        value={formData.otp || ""}
                                        onChange={(e) => updateFormData("otp", e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        className={cn("h-12 text-lg text-white", errors.otp && "border-red-500")}
                                        onKeyDown={(e) => e.key === "Enter" && handleOTPVerification()}
                                    />

                                    {errors.otp && <p className="text-sm text-red-500">{errors.otp}</p>}
                                    {requires2FA && (
                                        <div className="flex justify-between items-center">
                                            <button
                                                type="button"
                                                onClick={sendOtp}
                                                disabled={otpResendDisabled || loading}
                                                className="text-sm text-[#fe3e00] hover:text-[#ff6b3d] transition-colors text-left disabled:opacity-50"
                                            >
                                                {otpResendDisabled
                                                    ? `Resend OTP in ${otpResendTimer}s`
                                                    : "Didn't receive OTP? Resend"}
                                            </button>
                                            <span className="text-sm text-gray-400">
                        Check spam folder
                    </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Password Step */}
                        {step === 3 && (
                            <div className="space-y-6">
                                <div className="space-y-1.5">
                                    <div className="relative">
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Enter your password"
                                            value={formData.password}
                                            onChange={(e) => updateFormData("password", e.target.value)}
                                            className={cn(
                                                "h-12 text-lg text-white pr-12 [&::-ms-reveal]:hidden [&::-webkit-credentials-auto-fill-button]:hidden",
                                                errors.password && "border-red-500 focus:ring-red-500"
                                            )}
                                            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-[#fe3e00] transition-colors"
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-5 w-5"/>
                                            ) : (
                                                <Eye className="h-5 w-5"/>
                                            )}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="text-sm text-red-500">{errors.password}</p>
                                    )}

                                    <div className="flex items-center pt-1">
                                        <div className="relative inline-flex items-center">
                                            <input
                                                type="checkbox"
                                                id="keepSignedIn"
                                                checked={formData.keepSignedIn}
                                                onChange={(e) => updateFormData('keepSignedIn', e.target.checked)}
                                                className="peer h-5 w-5 appearance-none rounded-md border-2 border-[#fe3e00] bg-transparent transition-all duration-200 checked:border-[#fe3e00] checked:bg-[#fe3e00] hover:border-[#fe3e00]/80 focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/20"
                                            />
                                            <svg
                                                className="pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 opacity-0 peer-checked:opacity-100 transition-opacity duration-200 ease-in-out"
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="white"
                                                strokeWidth="3"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <polyline points="20 6 9 17 4 12"></polyline>
                                            </svg>
                                            <label htmlFor="keepSignedIn"
                                                   className="ml-2 text-sm text-gray-300 hover:text-white transition-colors cursor-pointer select-none">
                                                Keep me signed in
                                            </label>
                                        </div>
                                    </div>

                                    <Link
                                        href="/forgot-password"
                                        className="text-sm text-[#fe3e00] hover:text-[#ff6b3d] transition-colors text-left block pt-1"
                                    >
                                        Forgot Password?
                                    </Link>
                                </div>
                            </div>
                        )}

                        <div className="mt-8 flex justify-end">
                            <Button
                                className="bg-[#fe3e00] text-white h-12 text-lg rounded-full px-6 hover:bg-[#fe3e00]/90"
                                onClick={
                                    step === 1 ? handleNext :
                                        step === 2 ? handleOTPVerification :
                                            handleSubmit
                                }
                                disabled={loading || cooldown !== null}
                            >
                                {loading ? (
                                    <span className="flex items-center">
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                                             xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                                    strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor"
                                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Processing...
                                    </span>
                                ) : (
                                    step === 1 ? "Next" :
                                        step === 2 ? "Verify OTP" :
                                            "Login"
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
