"use client";

import Link from "next/link";
import { Heart, ChevronLeft } from "lucide-react";

export default function Navbar({ question, onBack, showBack }) {
  return (
    <nav className="bg-black text-white p-4 md:p-4 md:pl-12 md:pr-12">
      <div className="max-w-7xl mx-auto">
        
        <div className="py-3 px-6 flex justify-between items-center">
        <Link href={"/"}>
          <div className="flex flex-row justify-around items-center">
            <h6 className="text-white p-2 bg-[#fe3e00] text-2xl md:text-3xl">
              d8
            </h6>
            <h6 className="text-white text-2xl md:text-3xl">byte</h6>
          </div>
          </Link>
        </div>

        

        {question && (
          <div className="py-6 px-6 mt-4 flex items-center justify-center">
            {showBack && (
              <button
                onClick={onBack}
                className="flex items-center text-gray-400 hover:text-white transition-colors mr-3"
              >
                <ChevronLeft className="w-5 h-5 mr-1" />
              </button>
            )}
            <h1 className="text-2xl md:text-3xl font-semibold text-center">
              {question}
            </h1>
          </div>
        )}
      </div>
    </nav>
  );
}
