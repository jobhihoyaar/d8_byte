"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { useState, useEffect } from "react"

export default function Terms() {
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

            {/* Terms Content */}
            <div className="max-w-4xl mx-auto px-4 md:px-8 pb-12">
                <div className={`transition-opacity duration-1000 ${isVisible ? "opacity-100" : "opacity-0"}`}>
                    {/* Header */}
                    <div className="text-center mb-12">
                        <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4">
                            Terms of <span className="text-[#fe3e00]">Service</span>
                        </h1>
                        <p className="text-lg opacity-60">d8byte.com</p>
                        <p className="text-sm opacity-40 mt-2">Effective Date: 05/17/2025</p>
                    </div>

                    {/* Terms Content */}
                    <div className="prose prose-invert prose-lg max-w-none">
                        <div className="text-base leading-relaxed space-y-8">
                            <div className="bg-gray-900/30 p-6 rounded-lg border border-gray-800">
                                <p className="text-lg">
                                    Welcome to d8byte.com (the "Site"), owned and operated by D8byte LLC ("D8byte," "we," "us," or "our").
                                    These Terms of Service ("Terms") govern your access to and use of our Site, including any content,
                                    functionality, and services offered on or through d8byte.com, such as user profiles, forums, AI
                                    companions, and matching features (collectively, the "Services").
                                </p>
                                <p className="mt-4 text-[#fe3e00] font-medium">
                                    By registering for, accessing, or using our Services, you agree to be bound by these Terms and our
                                    Privacy Policy.
                                </p>
                            </div>

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">1. Eligibility and Account Registration</h2>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">1.1. Age Requirement</h3>
                                        <p>
                                            You must be at least eighteen (18) years of age and the age of legal majority in your jurisdiction
                                            to create an account and use the Services. By creating an account, you represent and warrant that
                                            you meet this age requirement.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">1.2. Account Creation</h3>
                                        <p>
                                            To access most features of the Site, you must register for an account. You agree to provide
                                            accurate, current, and complete information during the registration process and to update such
                                            information to keep it accurate, current, and complete. We will capture your legal name and date
                                            of birth during registration. You will be able to select a preferred display name that will be
                                            visible to other users.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">1.3. Age Verification</h3>
                                        <p>
                                            We reserve the right to require you to provide proof of age, such as a copy of a government-issued
                                            identification, particularly in cases of disputes or if we have a reasonable suspicion that you
                                            may be underage. Failure to provide satisfactory proof of age upon request may result in account
                                            suspension or termination.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">1.4. Account Security</h3>
                                        <p>
                                            You are responsible for safeguarding your account password and any other credentials used to
                                            access your account. You agree not to disclose your password to any third party. You are solely
                                            responsible for all activities that occur under your account, whether or not you have authorized
                                            such activities.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">1.5. Account Types</h3>
                                        <p>
                                            We may offer different tiers of accounts (e.g., free or paid subscriptions) with varying features
                                            and limitations. The specific terms, features, and pricing for any paid services will be provided
                                            at the time of offer and will supplement these Terms.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">2. User Conduct and Content</h2>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">2.1. Lawful and Respectful Use</h3>
                                        <p>
                                            You agree to use the Services only for lawful purposes and in a manner that is respectful of
                                            others. You are solely responsible for your conduct and any data, text, information, usernames,
                                            graphics, images, photos, profiles, audio and video clips, links, and other content or materials
                                            (collectively, "User Content") that you submit, post, display, or transmit on or through the
                                            Services.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">2.2. Prohibited Content and Activities</h3>
                                        <p className="mb-3">
                                            You agree not to post, upload, publish, submit or transmit any User Content or engage in any
                                            activity that:
                                        </p>
                                        <ul className="list-disc list-inside space-y-2 ml-4 opacity-90">
                                            <li>Is illegal under applicable local, state, national, or international law.</li>
                                            <li>
                                                Infringes upon, misappropriates, or violates a third party's intellectual property rights.
                                            </li>
                                            <li>Is fraudulent, false, misleading, or deceptive.</li>
                                            <li>Is defamatory, obscene, pornographic, vulgar, or offensive.</li>
                                            <li>
                                                Promotes discrimination, bigotry, racism, hatred, harassment, or harm against any individual or
                                                group.
                                            </li>
                                            <li>
                                                Is violent or threatening or promotes violence or actions that are threatening to any other
                                                person.
                                            </li>
                                            <li>Promotes illegal or harmful activities or substances.</li>
                                            <li>Constitutes hate speech.</li>
                                            <li>Involves stalking, bullying, or harassment of other users.</li>
                                            <li>Is spam, constitutes unauthorized or unsolicited advertising, junk or bulk e-mail.</li>
                                        </ul>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">2.3. Kink-Friendly Environment</h3>
                                        <p>
                                            Our Site is intended to be kink-friendly. This means we permit discussion and expression related
                                            to consensual adult (18+) kink activities and interests. However, all User Content and
                                            interactions must remain within the bounds of legality and consent. Content depicting or promoting
                                            non-consensual acts, illegal sexual acts, or any activities involving minors is strictly
                                            prohibited.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">2.4. Forums and Meetups</h3>
                                        <p>
                                            <strong>Forum Conduct:</strong> In addition to the general User Content rules, forum discussions
                                            should be relevant to the topics, respectful, and constructive.
                                        </p>
                                        <p className="mt-2">
                                            <strong>Meetups:</strong> The Site may provide forums where users can organize or announce
                                            in-person meetups or events. To enhance safety, only users whose identity has been verified by us
                                            may be permitted to post or organize meetups.
                                        </p>
                                        <p className="mt-2">
                                            <strong>Safety Disclaimer:</strong> You acknowledge that any offline meetups or interactions
                                            arranged through or discussed on the Site are at your own sole risk. D8byte LLC does not conduct
                                            background checks on its users and is not responsible for the conduct of any user on or off the
                                            Site.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">2.5. Reporting Violations</h3>
                                        <p>
                                            If you become aware of any User Content or conduct that violates these Terms, you are encouraged
                                            to report it to us through the designated reporting mechanisms on the Site.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">3. AI Companions</h2>

                                <div className="bg-yellow-900/20 border border-yellow-600/30 p-4 rounded-lg mb-4">
                                    <p className="text-yellow-200 font-medium">
                                        <strong>Important:</strong> AI Companions are not real people and cannot provide real emotional
                                        support, advice, or companionship in a human sense.
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">3.1. Nature of AI Companions</h3>
                                        <p>
                                            The Services may include access to personalized AI companions ("AI Companions"). These AI
                                            Companions are sophisticated computer programs designed to simulate conversation and interaction
                                            based on your preferences, profile, and chat history.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">3.2. AI Companions are Not Real</h3>
                                        <p className="font-medium">
                                            YOU ACKNOWLEDGE AND AGREE THAT AI COMPANIONS ARE NOT HUMAN BEINGS AND ARE NOT CAPABLE OF REAL
                                            THOUGHTS, FEELINGS, OR CONSCIOUSNESS. They are artificial intelligence models. Any responses or
                                            interactions provided by AI Companions are generated by algorithms and should not be interpreted
                                            as human opinions, advice, or statements of fact.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">3.3. Data Usage and Training</h3>
                                        <p>
                                            You understand and agree that your interactions with AI Companions, including chat logs and
                                            feedback you provide, may be used by D8byte LLC for the purpose of training, improving, and
                                            aligning our AI models. Prior to using any of your interaction data for training purposes, D8byte
                                            LLC will take reasonable steps to remove directly identifying Personal Identifiable Information
                                            (PII) from such data.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">3.4. Feedback on AI Interactions</h3>
                                        <p>
                                            If you encounter an interaction with an AI Companion that you find problematic, inappropriate, or
                                            otherwise unsatisfactory, you may submit a flag regarding that specific exchange. This flag will
                                            alert us to the issue and may be used as input for AI model refinement.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">4. Moderation and Enforcement</h2>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">4.1. Right to Moderate</h3>
                                        <p>
                                            We reserve the right, but do not assume the obligation, to monitor, review, screen, edit, or
                                            remove any User Content posted on or transmitted through the Services. Human moderation will be
                                            limited and primarily triggered by user reports of violations or other issues.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">4.2. Enforcement Actions</h3>
                                        <p>
                                            D8byte LLC reserves the right to take any action we deem appropriate in response to violations,
                                            including:
                                        </p>
                                        <ul className="list-disc list-inside space-y-1 ml-4 opacity-90">
                                            <li>Removing User Content</li>
                                            <li>Issuing warnings</li>
                                            <li>Temporarily suspending account access</li>
                                            <li>Permanently terminating accounts</li>
                                            <li>Restricting access to certain features</li>
                                        </ul>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">5. Intellectual Property Rights</h2>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">5.1. Our Intellectual Property</h3>
                                        <p>
                                            The Services and all materials therein, including software, images, text, graphics, logos, and
                                            "look and feel" of the Services, are the exclusive property of D8byte LLC and its licensors.
                                            Nothing in these Terms creates a license in or under any such intellectual property rights.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">5.2. User-Generated Content</h3>
                                        <p>
                                            You retain ownership of the User Content you create and post on the Services. However, by
                                            submitting User Content, you grant D8byte LLC a worldwide, non-exclusive, royalty-free license to
                                            use, reproduce, distribute, and display your User Content in connection with the Services.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">5.3. AI-Generated Content</h3>
                                        <p>
                                            Any content generated by the AI Companions during your interaction with them are owned by D8byte
                                            LLC. You are granted a limited license to view and interact with such AI-generated content solely
                                            within the platform for your personal, non-commercial use.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">6. Disclaimers and Limitation of Liability</h2>

                                <div className="bg-red-900/20 border border-red-600/30 p-4 rounded-lg mb-4">
                                    <p className="text-red-200 font-medium">
                                        <strong>Important Legal Notice:</strong> The Services are provided "as is" without warranties of any
                                        kind.
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">6.1. General Disclaimer</h3>
                                        <p>
                                            THE SERVICES ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND. D8BYTE LLC
                                            DISCLAIMS ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR
                                            A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">6.2. Safety Disclaimers</h3>
                                        <p>
                                            You are solely responsible for your interactions with other users and AI Companions. D8byte LLC
                                            does not conduct criminal background checks or screen users. There are risks associated with
                                            interacting with individuals you meet online, and you agree to take all necessary precautions.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">6.3. Limitation of Liability</h3>
                                        <p>
                                            IN NO EVENT SHALL D8BYTE LLC BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR
                                            PUNITIVE DAMAGES. OUR AGGREGATE LIABILITY SHALL NOT EXCEED THE GREATER OF (A) FEES PAID TO D8BYTE
                                            LLC IN THE PRIOR SIX MONTHS, OR (B) $100.00.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">7. Indemnification</h2>
                                <p>
                                    You agree to defend, indemnify, and hold harmless D8byte LLC from any claims, liabilities, damages, or
                                    expenses arising out of your violation of these Terms, your User Content, your use of the Services, or
                                    your interaction with other users or AI Companions.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">8. Dispute Resolution and Governing Law</h2>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">8.1. Governing Law</h3>
                                        <p>
                                            These Terms shall be governed by the laws of the State of Iowa. Any legal proceedings shall be
                                            instituted in the courts of Johnson County, Iowa.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">8.2. Mandatory Arbitration</h3>
                                        <p>
                                            At D8byte LLC's sole discretion, disputes may be required to be submitted to final and binding
                                            arbitration under the American Arbitration Association rules, applying Iowa law.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">8.3. Class Action Waiver</h3>
                                        <p>
                                            YOU AND D8BYTE LLC AGREE THAT EACH MAY BRING CLAIMS ONLY IN INDIVIDUAL CAPACITY, AND NOT AS A
                                            PLAINTIFF OR CLASS MEMBER IN ANY CLASS OR REPRESENTATIVE PROCEEDING.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">8.4. Time Limitation</h3>
                                        <p>
                                            ANY CAUSE OF ACTION MUST BE COMMENCED WITHIN ONE (1) YEAR AFTER THE CAUSE OF ACTION ACCRUES;
                                            OTHERWISE, SUCH CAUSE OF ACTION IS PERMANENTLY BARRED.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">9. Term and Termination</h2>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">9.1. Termination Rights</h3>
                                        <p>
                                            You may terminate your account at any time. We may suspend or terminate your account for
                                            violations of these Terms, legal requirements, technical issues, inactivity, or fraudulent
                                            activities.
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-semibold mb-2">9.2. Data Retention Upon Termination</h3>
                                        <p>
                                            Upon termination, your account data will be archived for thirty (30) days, after which personal
                                            data will be deleted from active systems, except for data we are legally required to retain or
                                            anonymized data for service improvement.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">10. Modifications to Terms</h2>
                                <p>
                                    D8byte LLC reserves the right to modify these Terms at any time. Material changes will be provided
                                    with at least thirty (30) days' notice. Continued use of the Services after revisions become effective
                                    constitutes agreement to the revised terms.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">11. Contact Information</h2>
                                <div className="bg-gray-900/30 p-6 rounded-lg border border-gray-800">
                                    <p className="mb-2">If you have any questions about these Terms, please contact us at:</p>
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

                            <section>
                                <h2 className="text-2xl font-bold text-[#fe3e00] mb-4">12. Miscellaneous Provisions</h2>
                                <p>
                                    These Terms, together with our Privacy Policy, constitute the entire agreement between you and D8byte
                                    LLC. If any provision is deemed invalid, the remaining provisions shall remain in full force and
                                    effect. No waiver of any term shall constitute a continuing waiver.
                                </p>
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
