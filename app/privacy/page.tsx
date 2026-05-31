"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { useState, useEffect } from "react"

export default function Privacy() {
  const router = useRouter()
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100)
    return () => clearTimeout(timer)
  }, [])

  return (
      <div className="text-white font-body min-h-screen w-screen bg-black">
        {/* Navigation */}
        <nav className="flex flex-row justify-between items-center w-full p-4 md:p-4 md:pl-12 md:pr-12">
          <Link href={"/"}>
            <div className="flex flex-row justify-around items-center">
              <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">d8</h6>
              <h6 className="text-white text-2xl md:text-3xl">byte</h6>
            </div>
          </Link>
          <div className="flex flex-row items-center">
            <p className="pr-6 hidden md:block">Already have an account?</p>
            <button
                className="relative py-2 px-4 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-white"
                onClick={() => router.push("/login")}
            >
              <span className="relative z-10">Sign In</span>
              <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
            </button>
          </div>
        </nav>

        {/* Privacy Content */}
        <div className="max-w-4xl mx-auto px-4 md:px-8 pb-12">
          <div className={`transition-opacity duration-1000 ${isVisible ? "opacity-100" : "opacity-0"}`}>
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4">
                Privacy <span className="text-[#fe3e00]">Policy</span>
              </h1>
              <p className="text-lg opacity-60">d8byte.com</p>
              <p className="text-sm opacity-40 mt-2">Effective Date: 05/17/2025</p>
            </div>

            {/* Privacy Content */}
            <div className="prose prose-invert prose-lg max-w-none">
              <div className="text-base leading-relaxed space-y-8">
                <div className="bg-gray-900/30 p-6 rounded-lg border border-gray-800">
                  <p className="text-lg">
                    At d8byte.com, we take your privacy seriously. This Privacy Policy explains how we collect, use, and
                    protect your personal information when you use our Services.
                  </p>
                  <p className="mt-4 text-[#fe3e00] font-medium">
                    By using our Services, you agree to the collection and use of information in accordance with this
                    policy.
                  </p>
                </div>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Information We Collect</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Personal Information</h3>
                      <p>
                        When you create an account, we collect your legal name, date of birth, email address, and chosen
                        display name. We may also collect profile information you choose to share, including photos,
                        interests, and preferences.
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Usage Data</h3>
                      <p>
                        We collect information about how you use our Services, including your interactions with other
                        users, forum posts, AI companion conversations, and feature usage patterns.
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Technical Data</h3>
                      <p>
                        We automatically collect technical information such as your IP address, browser type, device
                        information, and cookies to improve our Services and ensure security.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">How We Use Your Information</h2>
                  <div className="space-y-4">
                    <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                      <li>To provide and maintain our Services</li>
                      <li>To facilitate connections and matches between users</li>
                      <li>To personalize your experience and AI companion interactions</li>
                      <li>To communicate with you about your account and our Services</li>
                      <li>To improve our Services and develop new features</li>
                      <li>To ensure safety and prevent abuse</li>
                      <li>To comply with legal obligations</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">AI Companion Data Usage</h2>
                  <div className="bg-yellow-900/20 border border-yellow-600/30 p-4 rounded-lg mb-4">
                    <p className="text-yellow-200 font-medium">
                      <strong>Important:</strong> Your AI companion conversations may be used to improve our AI models.
                    </p>
                  </div>
                  <div className="space-y-4">
                    <p>
                      Your interactions with AI companions, including chat logs and feedback, may be used to train and
                      improve our AI models. Before using this data for training, we remove personally identifiable
                      information (PII) such as your name, email, and specific location data.
                    </p>
                    <p>
                      We do not sell your raw conversation data or anonymized training data to third parties. This data is
                      used solely for improving our AI services.
                    </p>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Information Sharing</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">With Other Users</h3>
                      <p>
                        Your display name, profile information, and content you choose to share (such as forum posts) will
                        be visible to other users as part of the Services.
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Service Providers</h3>
                      <p>
                        We may share your information with trusted third-party service providers who help us operate our
                        Services, such as hosting, analytics, and customer support providers.
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Legal Requirements</h3>
                      <p>
                        We may disclose your information if required by law, to protect our rights, or to ensure the
                        safety of our users and the public.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Data Security</h2>
                  <p>
                    We implement appropriate technical and organizational measures to protect your personal information
                    against unauthorized access, alteration, disclosure, or destruction. However, no method of
                    transmission over the internet is 100% secure, and we cannot guarantee absolute security.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Your Rights</h2>
                  <div className="space-y-4">
                    <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                      <li>Access and review your personal information</li>
                      <li>Correct inaccurate or incomplete information</li>
                      <li>Delete your account and associated data</li>
                      <li>Restrict or object to certain processing of your data</li>
                      <li>Data portability (receive a copy of your data)</li>
                      <li>Withdraw consent where processing is based on consent</li>
                    </ul>
                    <p className="mt-4">To exercise these rights, please contact us at d8byte@gmail.com.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Data Retention</h2>
                  <p>
                    We retain your personal information for as long as necessary to provide our Services and fulfill the
                    purposes outlined in this policy. When you delete your account, we will delete your personal data
                    within 30 days, except for information we are legally required to retain or anonymized data used for
                    service improvement.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Changes to This Policy</h2>
                  <p>
                    We may update this Privacy Policy from time to time. We will notify you of any material changes by
                    posting the new policy on this page and updating the effective date. Your continued use of our
                    Services after such changes constitutes acceptance of the updated policy.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Contact Us</h2>
                  <div className="bg-gray-900/30 p-6 rounded-lg border border-gray-800">
                    <p className="mb-2">If you have any questions about this Privacy Policy, please contact us:</p>
                    <div className="space-y-1">
                      <p>
                        <strong>D8byte LLC</strong>
                      </p>
                      <p>PO BOX 228</p>
                      <p>North Liberty, IA 52317</p>
                      <p>
                        Email:{" "}
                        <a href="mailto:d8byte@gmail.com" className="text-[#fe3e00] hover:underline">
                          d8byte@gmail.com
                        </a>
                      </p>
                      <p>
                        Website:{" "}
                        <a href="https://d8byte.com" className="text-[#fe3e00] hover:underline">
                          d8byte.com
                        </a>
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            {/* Back to Home Button */}
            <div className="text-center mt-12">
              <button
                  className="relative py-3 px-8 font-medium text-[#fe3e00] border-[#fe3e00] border-[2px] transition-all duration-500 ease-in-out overflow-hidden group hover:text-white"
                  onClick={() => router.push("/")}
              >
                <span className="relative z-10">Back to Home</span>
                <span className="absolute inset-0 bg-[#fe3e00] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
              </button>
            </div>
          </div>
        </div>
      </div>
  )
}
