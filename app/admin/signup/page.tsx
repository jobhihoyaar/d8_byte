"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useRouter } from "next/navigation";
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { motion } from "framer-motion";

interface FormData {
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
}

export default function AdminSignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
    confirmPassword: "",
    role: "admin"
  });
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handlePasswordVisibilityToggle = () => {
    setPasswordVisible(prevState => !prevState);
  };

  const handleConfirmPasswordVisibilityToggle = () => {
    setConfirmPasswordVisible(prevState => !prevState);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password should be at least 8 characters";
    } else if (!/(?=.*[A-Z])/.test(formData.password)) {
      newErrors.password = "Password must contain at least one uppercase letter";
    } else if (!/(?=.*[!@#$%^&*])/.test(formData.password)) {
      newErrors.password = "Password must contain at least one special character";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      console.log("Signup attempt with:", formData);
      router.push("/admin");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] p-4">
      <div className="absolute inset-0 bg-[#0a0a0a]">
        <div className="absolute inset-0 bg-gradient-to-tr from-[#ff440033] via-transparent to-transparent opacity-20" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      </div>

      {/* Logo in top-left corner */}
      <div className="absolute top-8 left-8 z-20">
        <div className="flex flex-row items-center cursor-pointer" onClick={() => router.push('/')}>
          <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">d8</h6>
          <h6 className="text-white text-2xl md:text-3xl">byte</h6>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md space-y-8 relative z-10 mt-24"
      >
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="bg-[#111111] rounded-xl p-8 shadow-2xl border border-[#ffffff0f] backdrop-blur-sm"
        >
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">Admin Sign Up</h1>
            <p className="text-gray-400 text-sm">Create your admin account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-200 text-sm">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`bg-[#1a1a1a] border-[#333] text-white h-11 transition-all duration-200 focus:ring-2 focus:ring-[#ff4400] focus:border-transparent ${errors.email ? "border-red-500" : "border-[#333] hover:border-[#ff4400]"}`}
              />
              {errors.email && <p className="text-sm text-red-500 mt-1">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-200 text-sm">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={passwordVisible ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className={`bg-[#1a1a1a] border-[#333] text-white h-11 transition-all duration-200 focus:ring-2 focus:ring-[#ff4400] focus:border-transparent ${errors.password ? "border-red-500" : "border-[#333] hover:border-[#ff4400]"}`}
                />
                <button
                  type="button"
                  onClick={handlePasswordVisibilityToggle}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
                >
                  {passwordVisible ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-sm text-red-500 mt-1">{errors.password}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-gray-200 text-sm">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={confirmPasswordVisible ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className={`bg-[#1a1a1a] border-[#333] text-white h-11 transition-all duration-200 focus:ring-2 focus:ring-[#ff4400] focus:border-transparent ${errors.confirmPassword ? "border-red-500" : "border-[#333] hover:border-[#ff4400]"}`}
                />
                <button
                  type="button"
                  onClick={handleConfirmPasswordVisibilityToggle}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
                >
                  {confirmPasswordVisible ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-sm text-red-500 mt-1">{errors.confirmPassword}</p>}
            </div>

            <div className="space-y-3">
              <Label className="text-gray-200 text-sm">Role</Label>
              <RadioGroup
                defaultValue="admin"
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
                className="flex gap-4 bg-[#1a1a1a] p-3 rounded-lg border border-[#333]"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="admin" id="admin" className="border-[#ff4400] text-[#ff4400] data-[state=checked]:bg-[#ff4400] data-[state=checked]:border-[#ff4400]" />
                  <Label htmlFor="admin" className="text-gray-200 text-sm cursor-pointer">Admin</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="moderator" id="moderator" className="border-[#ff4400] text-[#ff4400] data-[state=checked]:bg-[#ff4400] data-[state=checked]:border-[#ff4400]" />
                  <Label htmlFor="moderator" className="text-gray-200 text-sm cursor-pointer">Moderator</Label>
                </div>
              </RadioGroup>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-[#ff4400] hover:bg-[#ff4400]/90 text-white h-11 mt-2 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Sign Up
            </Button>
          </form>

          <div className="text-center mt-6">
            <p className="text-gray-400 text-sm">
              Already have an account?{" "}
              <button
                onClick={() => router.push("/admin/login")}
                className="text-[#ff4400] hover:text-[#ff4400]/90 transition-colors font-medium hover:underline"
              >
                Login
              </button>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
} 