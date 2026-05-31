"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { onAuthStateChanged } from "firebase/auth"
import { auth } from "@/lib/firebaseConfig"
import NavbarPage from "@/components/NavbarPage"
import { Check, Crown, Sparkles, MessageCircle, Video, Filter, Bot, ArrowRight } from "lucide-react"
import { motion } from "framer-motion"

interface PricingTier {
    id: string
    name: string
    price: number
    popular?: boolean
    premium?: boolean
    features: string[]
    icon: React.ReactNode
    color: string
    description: string
}

const PricingPage: React.FC = () => {
    const router = useRouter()
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
    const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly")

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setCurrentUserId(user?.uid || null)
        })
        return () => unsubscribe()
    }, [])

    const pricingTiers: PricingTier[] = [
        {
            id: "taste",
            name: "Taste",
            price: 9.99,
            icon: <MessageCircle className="w-6 h-6" />,
            color: "from-blue-500 to-blue-600",
            description: "Perfect for getting started",
            features: ["Unlimited Chats", "Unlimited Voice Calls", "Basic Profile Features", "Standard Support"],
        },
        {
            id: "nibble",
            name: "Nibble",
            price: 29.99,
            popular: true,
            icon: <Video className="w-6 h-6" />,
            color: "from-purple-500 to-purple-600",
            description: "Most popular choice",
            features: [
                "Unlimited Chats",
                "Unlimited Voice Calls",
                "Unlimited Video Calls",
                "Advanced Filters",
                "Priority Support",
                "Enhanced Profile Visibility",
            ],
        },
        {
            id: "bite",
            name: "Bite",
            price: 49.99,
            icon: <Bot className="w-6 h-6" />,
            color: "from-orange-500 to-red-500",
            description: "For serious daters",
            features: [
                "Everything in Nibble",
                "Unique AI Companion",
                "Post Local Events",
                "Advanced Matching Algorithm",
                "Profile Boost",
                "Read Receipts",
            ],
        },
        {
            id: "big-bite",
            name: "Big Bite",
            price: 99.99,
            icon: <Crown className="w-6 h-6" />,
            color: "from-yellow-500 to-orange-500",
            description: "Premium experience",
            features: [
                "Everything in Bite",
                "Latest Features First",
                "VIP Profile Badge",
                "Unlimited Super Likes",
                "Advanced Analytics",
                "Personal Dating Coach",
            ],
        },
        {
            id: "chomp",
            name: "Chomp",
            price: 149.99,
            premium: true,
            icon: <Sparkles className="w-6 h-6" />,
            color: "from-pink-500 to-purple-600",
            description: "Ultimate dating experience",
            features: [
                "Everything in Big Bite",
                "Beta Testing Access",
                "Discord Community Access",
                "Direct Developer Feedback",
                "Custom Profile Themes",
                "Exclusive Events Access",
                "White-glove Support",
            ],
        },
    ]

    const handleSelectPlan = (planId: string) => {
        if (!currentUserId) {
            router.push("/login")
            return
        }
        setSelectedPlan(planId)
    }

    const handlePurchase = (planId: string) => {
        if (!currentUserId) {
            router.push("/login")
            return
        }
        // Here you would integrate with your payment processor (Stripe, etc.)
        console.log(`Purchasing plan: ${planId}`)
        // For now, just show an alert
        alert(`Redirecting to payment for ${pricingTiers.find((t) => t.id === planId)?.name} plan...`)
    }

    const getYearlyPrice = (monthlyPrice: number) => {
        return (monthlyPrice * 12 * 0.8).toFixed(2) // 20% discount for yearly
    }

    return (
        <div className="bg-gradient-to-b from-black to-gray-900 font-body min-h-screen">
            <NavbarPage />

            <div className="max-w-7xl mx-auto pt-8 pb-16 px-4">
                {/* Header Section */}
                <div className="text-center mb-12">
                    <motion.h1
                        className="text-4xl md:text-5xl font-bold text-white mb-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        Choose Your <span className="text-[#fe3e00]">Dating</span> Plan
                    </motion.h1>
                    <motion.p
                        className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto mb-8"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                    >
                        Unlock premium features and find your perfect match faster with our subscription plans
                    </motion.p>

                    {/* Billing Toggle */}
                    <motion.div
                        className="flex items-center justify-center gap-4 mb-8"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        <span className={`text-sm ${billingCycle === "monthly" ? "text-white" : "text-gray-400"}`}>Monthly</span>
                        <button
                            onClick={() => setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")}
                            className="relative w-14 h-7 bg-gray-700 rounded-full transition-colors duration-200 focus:outline-none"
                        >
                            <div
                                className={`absolute top-1 left-1 w-5 h-5 bg-[#fe3e00] rounded-full transition-transform duration-200 ${
                                    billingCycle === "yearly" ? "translate-x-7" : "translate-x-0"
                                }`}
                            />
                        </button>
                        <span className={`text-sm ${billingCycle === "yearly" ? "text-white" : "text-gray-400"}`}>Yearly</span>
                        {billingCycle === "yearly" && (
                            <span className="bg-green-600 text-white px-2 py-1 rounded-full text-xs font-semibold">Save 20%</span>
                        )}
                    </motion.div>
                </div>

                {/* Pricing Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-12">
                    {pricingTiers.map((tier, index) => (
                        <motion.div
                            key={tier.id}
                            className={`relative bg-gray-800 rounded-2xl overflow-hidden ${
                                tier.popular ? "ring-2 ring-[#fe3e00] scale-105" : ""
                            } ${tier.premium ? "ring-2 ring-purple-500" : ""} ${
                                selectedPlan === tier.id ? "ring-2 ring-blue-500" : ""
                            } hover:scale-105 transition-all duration-300 cursor-pointer`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: index * 0.1 }}
                            onClick={() => handleSelectPlan(tier.id)}
                        >
                            {/* Popular Badge */}
                            {tier.popular && (
                                <div className="absolute top-0 left-0 right-0 bg-[#fe3e00] text-white text-center py-2 text-sm font-semibold">
                                    Most Popular
                                </div>
                            )}

                            {/* Premium Badge */}
                            {tier.premium && (
                                <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-center py-2 text-sm font-semibold">
                                    Premium
                                </div>
                            )}

                            <div className={`p-6 ${tier.popular || tier.premium ? "pt-12" : ""}`}>
                                {/* Icon and Title */}
                                <div
                                    className={`w-12 h-12 rounded-lg bg-gradient-to-r ${tier.color} flex items-center justify-center mb-4 text-white`}
                                >
                                    {tier.icon}
                                </div>

                                <h3 className="text-white text-xl font-bold mb-2">{tier.name}</h3>
                                <p className="text-gray-400 text-sm mb-4">{tier.description}</p>

                                {/* Price */}
                                <div className="mb-6">
                                    <div className="flex items-baseline">
                    <span className="text-3xl font-bold text-white">
                      ${billingCycle === "monthly" ? tier.price : getYearlyPrice(tier.price)}
                    </span>
                                        <span className="text-gray-400 ml-1">/{billingCycle === "monthly" ? "month" : "year"}</span>
                                    </div>
                                    {billingCycle === "yearly" && (
                                        <p className="text-green-400 text-sm mt-1">
                                            Save ${(tier.price * 12 - Number.parseFloat(getYearlyPrice(tier.price))).toFixed(2)} per year
                                        </p>
                                    )}
                                </div>

                                {/* Features */}
                                <ul className="space-y-3 mb-6">
                                    {tier.features.map((feature, featureIndex) => (
                                        <li key={featureIndex} className="flex items-start gap-2 text-sm">
                                            <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                                            <span className="text-gray-300">{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                {/* CTA Button */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        handlePurchase(tier.id)
                                    }}
                                    className={`w-full py-3 rounded-lg font-semibold transition-all duration-200 ${
                                        tier.popular
                                            ? "bg-[#fe3e00] hover:bg-[#ff5722] text-white"
                                            : tier.premium
                                                ? "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                                                : "bg-gray-700 hover:bg-gray-600 text-white"
                                    }`}
                                >
                                    {selectedPlan === tier.id ? "Selected" : "Choose Plan"}
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Features Comparison */}
                <motion.div
                    className="bg-gray-800 rounded-2xl p-8 mb-12"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                >
                    <h2 className="text-2xl font-bold text-white mb-6 text-center">What's Included in Each Plan</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <MessageCircle className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-white font-semibold mb-2">Unlimited Messaging</h3>
                            <p className="text-gray-400 text-sm">Chat with unlimited matches without restrictions</p>
                        </div>

                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Video className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-white font-semibold mb-2">Video & Voice Calls</h3>
                            <p className="text-gray-400 text-sm">Connect face-to-face before meeting in person</p>
                        </div>

                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Filter className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-white font-semibold mb-2">Advanced Filters</h3>
                            <p className="text-gray-400 text-sm">Find exactly what you're looking for with detailed filters</p>
                        </div>

                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Bot className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-white font-semibold mb-2">AI Companion</h3>
                            <p className="text-gray-400 text-sm">Get personalized dating advice and conversation starters</p>
                        </div>
                    </div>
                </motion.div>

                {/* FAQ Section */}
                <motion.div
                    className="max-w-3xl mx-auto"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                >
                    <h2 className="text-2xl font-bold text-white mb-8 text-center">Frequently Asked Questions</h2>

                    <div className="space-y-4">
                        <div className="bg-gray-800 rounded-lg p-6">
                            <h3 className="text-white font-semibold mb-2">Can I cancel my subscription anytime?</h3>
                            <p className="text-gray-300">
                                Yes, you can cancel your subscription at any time. Your premium features will remain active until the
                                end of your current billing period.
                            </p>
                        </div>

                        <div className="bg-gray-800 rounded-lg p-6">
                            <h3 className="text-white font-semibold mb-2">What payment methods do you accept?</h3>
                            <p className="text-gray-300">
                                We accept all major credit cards, PayPal, and Apple Pay for your convenience.
                            </p>
                        </div>

                        <div className="bg-gray-800 rounded-lg p-6">
                            <h3 className="text-white font-semibold mb-2">Is there a free trial available?</h3>
                            <p className="text-gray-300">
                                Yes! New users get a 7-day free trial of our Nibble plan to experience premium features.
                            </p>
                        </div>

                        <div className="bg-gray-800 rounded-lg p-6">
                            <h3 className="text-white font-semibold mb-2">Can I upgrade or downgrade my plan?</h3>
                            <p className="text-gray-300">
                                You can change your plan at any time from your account settings. Changes take effect immediately.
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* Bottom CTA */}
                <motion.div
                    className="text-center mt-12"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.7 }}
                >
                    <p className="text-gray-300 mb-4">Ready to find your perfect match?</p>
                    <button
                        onClick={() => (!currentUserId ? router.push("/login") : null)}
                        className="bg-[#fe3e00] hover:bg-[#ff5722] text-white px-8 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center gap-2 mx-auto"
                    >
                        {currentUserId ? "Choose Your Plan" : "Sign Up Now"}
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </motion.div>
            </div>
        </div>
    )
}

export default PricingPage
