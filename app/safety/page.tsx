"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { useState, useEffect } from "react"

export default function Safety() {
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

        {/* Safety Content */}
        <div className="max-w-4xl mx-auto px-4 md:px-8 pb-12">
          <div className={`transition-opacity duration-1000 ${isVisible ? "opacity-100" : "opacity-0"}`}>
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4">
                Safety <span className="text-[#fe3e00]">Guidelines</span>
              </h1>
              <p className="text-lg opacity-60">Your safety is our priority</p>
              <p className="text-sm opacity-40 mt-2">Stay safe while connecting with others</p>
            </div>

            {/* Safety Content */}
            <div className="prose prose-invert prose-lg max-w-none">
              <div className="text-base leading-relaxed space-y-8">
                <div className="bg-red-900/20 border border-red-600/30 p-6 rounded-lg">
                  <p className="text-red-200 text-lg font-medium">
                    <strong>Important Safety Notice:</strong> While d8byte strives to create a safe environment, you are
                    ultimately responsible for your own safety when interacting with others online and offline.
                  </p>
                </div>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Online Safety</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Protect Your Personal Information</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>
                          Never share your full name, address, phone number, or financial information in your profile or
                          early conversations
                        </li>
                        <li>
                          Use d8byte's messaging system rather than giving out personal contact information immediately
                        </li>
                        <li>Be cautious about sharing photos that could reveal your location or personal details</li>
                        <li>Don't share login credentials or passwords with anyone</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Recognize Red Flags</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Users who immediately want to move conversations off-platform</li>
                        <li>Requests for money, gifts, or financial assistance</li>
                        <li>Inconsistent stories or information that doesn't add up</li>
                        <li>Pressure to meet immediately or in private locations</li>
                        <li>Aggressive, threatening, or manipulative behavior</li>
                        <li>Users who refuse to video chat or talk on the phone</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Trust Your Instincts</h3>
                      <p>
                        If something feels wrong or makes you uncomfortable, trust your gut. You have the right to block
                        users, report inappropriate behavior, and end conversations at any time.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Meeting in Person</h2>
                  <div className="bg-yellow-900/20 border border-yellow-600/30 p-4 rounded-lg mb-4">
                    <p className="text-yellow-200 font-medium">
                      <strong>Remember:</strong> d8byte does not conduct background checks. Take these precautions
                      seriously.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Before Meeting</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Get to know the person through multiple conversations over time</li>
                        <li>Video chat or talk on the phone before meeting in person</li>
                        <li>Verify their identity through social media or other means</li>
                        <li>Tell a trusted friend or family member about your plans</li>
                        <li>Share the person's profile and your meeting details with someone you trust</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">First Meeting Guidelines</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Always meet in a public place with lots of people around</li>
                        <li>Choose a location you're familiar with</li>
                        <li>Arrange your own transportation - don't let them pick you up</li>
                        <li>Keep the first meeting short and during daylight hours</li>
                        <li>Stay sober and alert</li>
                        <li>Keep your phone charged and easily accessible</li>
                        <li>Have an exit strategy planned</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">During the Meeting</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Check in with your trusted contact at predetermined times</li>
                        <li>Don't leave your drink unattended</li>
                        <li>Don't go to a second location on the first meeting</li>
                        <li>Leave immediately if you feel uncomfortable or unsafe</li>
                        <li>Trust your instincts - if something feels off, it probably is</li>
                      </ul>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Kink and BDSM Safety</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Consent and Communication</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Always discuss boundaries, limits, and expectations before any activity</li>
                        <li>Establish safe words and respect them absolutely</li>
                        <li>Consent can be withdrawn at any time</li>
                        <li>Never pressure someone into activities they're not comfortable with</li>
                        <li>Start slowly and build trust over time</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Risk Awareness</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Educate yourself about safe practices for any activities you're interested in</li>
                        <li>Have safety equipment and first aid knowledge when appropriate</li>
                        <li>Never engage in activities while under the influence of drugs or alcohol</li>
                        <li>Be extra cautious with activities involving breath play, bondage, or impact</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Community Resources</h3>
                      <p>
                        Connect with local kink communities, attend educational events, and learn from experienced
                        practitioners. Knowledge and community support are essential for safe exploration.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Reporting and Support</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">How to Report</h3>
                      <p>
                        If you encounter harassment, threats, inappropriate behavior, or safety concerns, please report
                        them immediately through our reporting system. We take all reports seriously and will investigate
                        promptly.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">What We Can Do</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Remove inappropriate content</li>
                        <li>Issue warnings to users</li>
                        <li>Suspend or ban accounts that violate our terms</li>
                        <li>Cooperate with law enforcement when necessary</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Emergency Resources</h3>
                      <div className="bg-gray-900/30 p-4 rounded-lg border border-gray-800">
                        <p className="mb-2">
                          <strong>If you're in immediate danger, call 911 or your local emergency services.</strong>
                        </p>
                        <p className="mb-2">
                          <strong>National Sexual Assault Hotline:</strong> 1-800-656-HOPE (4673)
                        </p>
                        <p className="mb-2">
                          <strong>National Domestic Violence Hotline:</strong> 1-800-799-7233
                        </p>
                        <p>
                          <strong>Crisis Text Line:</strong> Text HOME to 741741
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">AI Companion Safety</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Understanding AI Limitations</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>AI companions are not real people and cannot provide genuine emotional support</li>
                        <li>Don't rely on AI companions for medical, legal, or financial advice</li>
                        <li>AI responses are generated by algorithms and may not always be appropriate or accurate</li>
                        <li>Report any concerning AI behavior using our flagging system</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Healthy Boundaries</h3>
                      <p>
                        While AI companions can be entertaining and helpful for exploration, maintain healthy boundaries
                        and don't substitute them for real human connections and professional support when needed.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Additional Safety Tips</h2>
                  <div className="space-y-4">
                    <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                      <li>Keep your device and apps updated with the latest security patches</li>
                      <li>Use strong, unique passwords and enable two-factor authentication when available</li>
                      <li>Be cautious about clicking links or downloading files from other users</li>
                      <li>Regularly review your privacy settings and what information you're sharing</li>
                      <li>Take breaks from the platform if you feel overwhelmed or unsafe</li>
                      <li>Remember that you can block users and leave conversations at any time</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Contact Us</h2>
                  <div className="bg-gray-900/30 p-6 rounded-lg border border-gray-800">
                    <p className="mb-2">If you have safety concerns or questions, please contact us:</p>
                    <div className="space-y-1">
                      <p>
                        <strong>D8byte LLC</strong>
                      </p>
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
