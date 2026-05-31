"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { useState, useEffect } from "react"

export default function Community() {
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

        {/* Community Content */}
        <div className="max-w-4xl mx-auto px-4 md:px-8 pb-12">
          <div className={`transition-opacity duration-1000 ${isVisible ? "opacity-100" : "opacity-0"}`}>
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4">
                Community <span className="text-[#fe3e00]">Guidelines</span>
              </h1>
              <p className="text-lg opacity-60">Building a respectful and inclusive community</p>
              <p className="text-sm opacity-40 mt-2">Together we create a better experience for everyone</p>
            </div>

            {/* Community Content */}
            <div className="prose prose-invert prose-lg max-w-none">
              <div className="text-base leading-relaxed space-y-8">
                <div className="bg-gray-900/30 p-6 rounded-lg border border-gray-800">
                  <p className="text-lg">
                    d8byte is built on the foundation of respect, consent, and authentic connection. Our community
                    guidelines help ensure everyone can explore, connect, and express themselves safely.
                  </p>
                  <p className="mt-4 text-[#fe3e00] font-medium">
                    By participating in our community, you agree to uphold these standards and help create a positive
                    environment for all users.
                  </p>
                </div>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Our Core Values</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Respect and Consent</h3>
                      <p>
                        Every interaction should be based on mutual respect and clear consent. We celebrate diversity in
                        all its forms and expect all community members to treat each other with dignity, regardless of
                        their background, identity, or interests.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Authenticity</h3>
                      <p>
                        Be genuine in your interactions. While we understand that people may want privacy, misrepresenting
                        yourself or creating fake profiles undermines trust in our community.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Inclusivity</h3>
                      <p>
                        d8byte welcomes people of all backgrounds, orientations, identities, and experience levels. We're
                        committed to creating a space where everyone can feel comfortable exploring and connecting.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Safety First</h3>
                      <p>
                        The safety and well-being of our community members is our top priority. We encourage open
                        communication about boundaries and expect everyone to prioritize safety in all interactions.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Community Standards</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Respectful Communication</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Use respectful language in all interactions</li>
                        <li>Listen to and acknowledge others' boundaries</li>
                        <li>Avoid making assumptions about others' interests or experiences</li>
                        <li>Engage in constructive dialogue, even when you disagree</li>
                        <li>Respect people's chosen names, pronouns, and identities</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Consent and Boundaries</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Always ask before sharing explicit content or engaging in sexual conversations</li>
                        <li>Respect when someone says "no" or expresses discomfort</li>
                        <li>Don't pressure others to share personal information or meet in person</li>
                        <li>Understand that consent can be withdrawn at any time</li>
                        <li>Be clear about your own boundaries and communicate them openly</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Profile Guidelines</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Use recent, accurate photos of yourself</li>
                        <li>Be honest about your age, location, and relationship status</li>
                        <li>Clearly communicate your interests and what you're looking for</li>
                        <li>Avoid using photos of other people or misleading images</li>
                        <li>Keep profile content appropriate and within our community standards</li>
                      </ul>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Forum and Discussion Guidelines</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Constructive Participation</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Stay on topic and contribute meaningfully to discussions</li>
                        <li>Share experiences and advice in a helpful, non-judgmental way</li>
                        <li>Ask questions respectfully and be open to learning</li>
                        <li>Use appropriate content warnings when discussing sensitive topics</li>
                        <li>Search existing discussions before creating duplicate topics</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Educational Focus</h3>
                      <p>
                        Our forums are designed to be educational and supportive spaces. Share resources, experiences, and
                        knowledge that can help others learn and grow safely. Avoid giving medical, legal, or professional
                        advice unless you're qualified to do so.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Meetups and Events</h2>
                  <div className="bg-yellow-900/20 border border-yellow-600/30 p-4 rounded-lg mb-4">
                    <p className="text-yellow-200 font-medium">
                      <strong>Note:</strong> Only verified users may organize meetups to enhance community safety.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Organizing Events</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Clearly describe the event, location, and expectations</li>
                        <li>Choose public, safe venues for community meetups</li>
                        <li>Establish clear guidelines and boundaries for your event</li>
                        <li>Be responsive to questions and concerns from potential attendees</li>
                        <li>Have a plan for handling any issues that may arise</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Attending Events</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Follow all event guidelines and respect the organizer's rules</li>
                        <li>Communicate with organizers if you have questions or concerns</li>
                        <li>Respect other attendees' boundaries and comfort levels</li>
                        <li>Follow our general safety guidelines for meeting in person</li>
                        <li>Report any concerning behavior to event organizers or d8byte staff</li>
                      </ul>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Kink-Positive Environment</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Celebrating Diversity</h3>
                      <p>
                        We celebrate the full spectrum of consensual adult sexuality and kink. Our community welcomes
                        people with all levels of experience, from curious beginners to seasoned practitioners. Everyone
                        deserves respect regardless of their interests or experience level.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Education and Support</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Share knowledge and resources to help others explore safely</li>
                        <li>Mentor newcomers with patience and understanding</li>
                        <li>Promote risk-aware consensual kink (RACK) principles</li>
                        <li>Discuss safety practices openly and honestly</li>
                        <li>Support those who are questioning or exploring their interests</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Avoiding Judgment</h3>
                      <p>
                        While not everyone will share the same interests, we expect all community members to avoid shaming
                        or judging others for their consensual adult activities. If something isn't for you, simply move
                        on rather than criticizing others.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Prohibited Behavior</h2>
                  <div className="bg-red-900/20 border border-red-600/30 p-4 rounded-lg mb-4">
                    <p className="text-red-200 font-medium">
                      <strong>Zero Tolerance:</strong> The following behaviors will result in immediate account suspension
                      or termination.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                      <li>Harassment, stalking, or threatening behavior</li>
                      <li>Sharing non-consensual intimate images or content</li>
                      <li>Any content involving minors or non-consensual activities</li>
                      <li>Hate speech, discrimination, or targeted harassment</li>
                      <li>Spam, scams, or commercial solicitation</li>
                      <li>Impersonation or creating fake profiles</li>
                      <li>Sharing others' private information without consent</li>
                      <li>Attempting to circumvent safety measures or community guidelines</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Reporting and Moderation</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">How to Report</h3>
                      <p>
                        If you encounter behavior that violates our community guidelines, please report it immediately.
                        You can report users, content, or events through our reporting system. All reports are reviewed by
                        our moderation team.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Our Response</h3>
                      <p>
                        We take all reports seriously and will investigate promptly. Depending on the severity of the
                        violation, actions may include warnings, content removal, temporary suspension, or permanent
                        account termination. We may also involve law enforcement when appropriate.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Appeals Process</h3>
                      <p>
                        If you believe a moderation action was taken in error, you may appeal the decision by contacting
                        our support team. We will review appeals fairly and respond within a reasonable timeframe.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Building Our Community Together</h2>
                  <div className="space-y-4">
                    <p>
                      Our community is only as strong as its members. By following these guidelines and treating each
                      other with respect, we can create a space where everyone feels welcome to explore, learn, and
                      connect authentically.
                    </p>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Ways to Contribute</h3>
                      <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                        <li>Welcome new members and help them feel included</li>
                        <li>Share your knowledge and experiences to help others</li>
                        <li>Provide constructive feedback to help improve our platform</li>
                        <li>Report violations to help maintain community standards</li>
                        <li>Participate in discussions and events</li>
                        <li>Suggest new features or improvements</li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold mb-2">Community Leadership</h3>
                      <p>
                        We're always looking for community members who exemplify our values and want to help make d8byte
                        an even better place. If you're interested in community leadership opportunities, please reach out
                        to us.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">Contact Us</h2>
                  <div className="bg-gray-900/30 p-6 rounded-lg border border-gray-800">
                    <p className="mb-2">Questions about our community guidelines? Want to get involved? Contact us:</p>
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
