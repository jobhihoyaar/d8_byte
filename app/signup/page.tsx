"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth, db } from "@/lib/firebaseConfig";
import {createUserWithEmailAndPassword, onAuthStateChanged} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { FiEye, FiEyeOff } from 'react-icons/fi';
import Navbar from "@/components/Navbar";
import Link from "next/link";

interface FormErrors {
  email?: string;
  password?: string;
  otp?: any;
  general?: string;
  confirmPassword?: string;
}

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [otpVerificationError, setOtpVerificationError] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [otpResendTimeout, setOtpResendTimeout] = useState<number | null>(null);

  // Handle OTP countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (otpCountdown > 0) {
      timer = setTimeout(() => setOtpCountdown(otpCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [otpCountdown]);

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (otpResendTimeout) {
        clearTimeout(otpResendTimeout);
      }
    };
  }, [otpResendTimeout]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.push("/home");
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handlePasswordVisibilityToggle = () => {
    setPasswordVisible(!passwordVisible);
  };

  const handleConfirmPasswordVisibilityToggle = () => {
    setConfirmPasswordVisible(!confirmPasswordVisible);
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!isEmailVerified) {
      newErrors.email = "Please verify your email with OTP first.";
    }

    if (showPasswordFields) {
      if (!formData.password) {
        newErrors.password = "Password is required";
      } else if (formData.password.length < 8) {
        newErrors.password = "Password should be at least 8 characters";
      } else if (!/(?=.*[A-Z])/.test(formData.password)) {
        newErrors.password = "Password must contain at least one uppercase letter";
      } else if (!/(?=.*[!@#$%^&*])/.test(formData.password)) {
        newErrors.password = "Password must contain at least one special character";
      }

      if (formData.password !== confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOTP = async () => {
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
      setErrors({ email: "Please enter a valid email" });
      return;
    }

    try {
      setIsVerifying(true);
      setOtpVerificationError("");

      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsOtpSent(true);
        setOtpCountdown(60); // Start 60-second countdown
        setVerificationMessage("OTP sent to your email. Please check your inbox.");

        // Set a timeout for when the OTP can be resent (10 minutes)
        if (otpResendTimeout) {
          clearTimeout(otpResendTimeout);
        }
        setOtpResendTimeout(window.setTimeout(() => {
          setIsOtpSent(false);
          setOtpCountdown(0);
        }, 10 * 60 * 1000)); // 10 minutes
      } else {
        if (response.status === 429) {
          // Handle "OTP already sent" error specifically
          setOtpVerificationError(data.error || "An OTP was already sent. Please wait before requesting a new one.");
          setIsOtpSent(true);

          // If we get this error, we should still show the OTP input field
          // and start a countdown based on when the first OTP was sent
          setOtpCountdown(Math.floor((data.expiresAt - Date.now()) / 1000));
        } else {
          setOtpVerificationError(data.error || "Failed to send OTP");
        }
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      setOtpVerificationError("Failed to send OTP. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      setOtpVerificationError("Please enter a valid 6-digit OTP");
      return;
    }

    try {
      setIsVerifying(true);
      setOtpVerificationError("");

      // const response = await fetch(`/api/verify-otp?email=${encodeURIComponent(formData.email)}&otp=${otp}`);
      const response = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          otp: otp
        }),
      });

      const data = await response.json();

      if (response.ok && data.verified) {
        setIsEmailVerified(true);
        setShowPasswordFields(true);
        setVerificationMessage("Email verified successfully!");
        if (otpResendTimeout) {
          clearTimeout(otpResendTimeout);
        }
      } else {
        setOtpVerificationError(data.error || "Invalid OTP. Please try again.");
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      setOtpVerificationError("Failed to verify OTP. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOTP = async () => {
    if (otpCountdown > 0) return;
    await handleSendOTP();
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const userCredential = await createUserWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
      );
      const user = userCredential.user;

      const userData = {
        email: formData.email,
        uid: user.uid,
        createdAt: new Date(),
        isProfileComplete: false
      };

      await setDoc(doc(db, "users", user.uid), userData);
      router.push("/home");
    } catch (error: any) {
      console.error("Error signing up:", error);
      setErrors({ general: error.message });
    }
  };

  return (
      <div className="min-h-screen bg-background">
        <Navbar question={undefined} onBack={undefined} showBack={undefined} />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold mb-2">Create your account</h1>
              <p className="text-muted-foreground">
                Join our community today
              </p>
            </div>

            <div className="space-y-6">
              {/* Email and OTP Verification Section */}
              <div className="space-y-4">
                <Label>Email</Label>
                <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => {
                      updateFormData("email", e.target.value);
                      setIsEmailVerified(false);
                      setIsOtpSent(false);
                      setShowPasswordFields(false);
                    }}
                    placeholder="Enter your email"
                    disabled={isOtpSent && !isEmailVerified}
                />
                {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}

                {!isOtpSent ? (
                    <Button onClick={handleSendOTP} disabled={isVerifying} className="w-full">
                      Send OTP
                    </Button>
                ) : !isEmailVerified ? (
                    <>
                      <div className="space-y-2">
                        <Label>Enter OTP</Label>
                        <Input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="Enter the 6-digit OTP"
                        />
                        <div className="flex gap-2">
                          <Button onClick={handleVerifyOTP} disabled={isVerifying} className="flex-1">
                            Verify OTP
                          </Button>
                          <Button
                              variant="outline"
                              onClick={handleResendOTP}
                              disabled={otpCountdown > 0 || isVerifying}
                              className="flex-1"
                          >
                            {otpCountdown > 0 ? `Resend in ${otpCountdown}s` : 'Resend OTP'}
                          </Button>
                        </div>
                      </div>
                      {otpVerificationError && (
                          <p className="text-red-500 text-sm">{otpVerificationError}</p>
                      )}
                    </>
                ) : (
                    <div className="text-green-500 text-sm">
                      Email verified successfully!
                    </div>
                )}
              </div>

              {/* Password Section (only shown after email verification) */}
              {showPasswordFields && (
                  <>
                    <div className="space-y-4">
                      <Label>Password</Label>
                      <div className="relative">
                        <Input
                            type={passwordVisible ? "text" : "password"}
                            value={formData.password}
                            onChange={(e) => updateFormData("password", e.target.value)}
                            placeholder="Enter your password"
                            className="pr-10"
                        />
                        <button
                            type="button"
                            onClick={handlePasswordVisibilityToggle}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
                        >
                          {passwordVisible ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                        </button>
                      </div>
                      {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                      <div className="text-sm text-muted-foreground">
                        Password must be at least 8 characters with one uppercase letter and one special character.
                      </div>
                    </div>

                    <div className="space-y-4">
                      <Label>Confirm Password</Label>
                      <div className="relative">
                        <Input
                            type={confirmPasswordVisible ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm your password"
                            className="pr-10"
                        />
                        <button
                            type="button"
                            onClick={handleConfirmPasswordVisibilityToggle}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
                        >
                          {confirmPasswordVisible ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                        </button>
                      </div>
                      {errors.confirmPassword && <p className="text-red-500 text-sm">{errors.confirmPassword}</p>}
                    </div>
                  </>
              )}

              {/* Submit Button - Only shown when password fields are visible */}
              {showPasswordFields && (
                  <Button
                      onClick={handleSubmit}
                      className="w-full"
                  >
                    Create Account
                  </Button>
              )}
              <p className="text-sm">
                Already have an account?{" "}
                <Link href="/login" className="text-[#fe3e00] hover:text-[#fe3e00]">
                  Log In
                </Link>
              </p>

              {errors.general && errors.general === 'Firebase: Error (auth/email-already-in-use).'? (
                  <p className="text-red-500 text-sm text-center">This email is already in use. Please try another email.</p>
              ) : (
                  errors.general && (
                      <p className="text-red-500 text-sm text-center">{errors.general}</p>
                  )
              )}

            </div>
          </div>
        </div>
      </div>
  );
}
