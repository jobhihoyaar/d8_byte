"use client"
import Link from "next/link"

export default function Footer() {
    return (
        <footer className="bg-gray-900 border-t border-gray-800 py-6 mt-12">
            <div className="max-w-6xl mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-center">
                    <div className="text-gray-400 text-sm mb-4 md:mb-0">
                        © {new Date().getFullYear()} d8byte. All rights reserved.
                    </div>

                    <div className="flex flex-wrap justify-center gap-4 md:gap-6">
                        <Link
                            href="/terms"
                            className="text-gray-400 hover:text-[#fe3e00] text-sm transition-colors"
                        >
                            Terms of Service
                        </Link>
                        <Link
                            href="/privacy"
                            className="text-gray-400 hover:text-[#fe3e00] text-sm transition-colors"
                        >
                            Privacy Policy
                        </Link>
                        <Link
                            href="/safety"
                            className="text-gray-400 hover:text-[#fe3e00] text-sm transition-colors"
                        >
                            Safety Guidelines
                        </Link>
                        <Link
                            href="/community"
                            className="text-gray-400 hover:text-[#fe3e00] text-sm transition-colors"
                        >
                            Community Standards
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    )
}