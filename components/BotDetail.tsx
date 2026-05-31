"use client";

import { useRouter } from "next/navigation";
import { MapPin, Cake, GraduationCap, Briefcase, Heart, MessageCircle, X, ChevronLeft, ChevronRight } from 'lucide-react';
import NavbarPage from "./NavbarPage";
import { useState } from "react";


const BotDetail = ({ bot }: { bot: any }) => {
  const router = useRouter();
  const [currentImage, setCurrentImage] = useState(0);

  const handleNextImage = () => {
    setCurrentImage((prev: number) => (prev + 1) % bot.photos.length);
  };
  
  const handlePrevImage = () => {
    setCurrentImage((prev: number) => (prev - 1 + bot.photos.length) % bot.photos.length);
  };
  
  return (
    <div className="bg-black p-4 md:p-6 md:pl-12 md:pr-12">
      <NavbarPage />
      <div className="min-h-screen bg-black text-white flex flex-col items-center p-6">
        <div className="max-w-3xl w-full bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col md:flex-row">
          <div className="md:w-1/2 relative">
            <img
              src={`${bot.photos[currentImage]}?auto=format&fit=crop&q=80`}
              alt={bot.name}
              className="w-full h-full object-cover"
            />
            <button 
              onClick={handlePrevImage} 
              className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black text-white p-2 rounded-full shadow-lg hover:bg-gray-800">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button 
              onClick={handleNextImage} 
              className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-black text-white p-2 rounded-full shadow-lg hover:bg-gray-800">
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
          <div className="md:w-1/2 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold text-black">{bot.name}, {bot.age}</h1>
                <span className="px-3 py-1 bg-[#f34529] text-white rounded-full text-xs font-medium">AI</span>
              </div>
              <div className="flex items-center text-gray-500 mt-2">
                <MapPin className="w-4 h-4 mr-2" />
                <span>{bot.location} • 2 miles away</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <div className="flex items-center px-4 py-2 bg-gray-300 text-black rounded-full">
                  <GraduationCap className="w-4 h-4 mr-2 text-black" />
                  <span>AI Personality</span>
                </div>
                <div className="flex items-center px-4 py-2 bg-gray-300 text-black rounded-full">
                  <Briefcase className="w-4 h-4 mr-2 text-black" />
                  <span>{bot.personality}</span>
                </div>
                <div className="flex items-center px-4 py-2 bg-gray-300 text-black rounded-full">
                  <Cake className="w-4 h-4 mr-2 text-black" />
                  <span>Always Online</span>
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-semibold text-black">About Me</h3>
                <p className="text-gray-600 leading-relaxed">{bot.bio}</p>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-semibold mb-2 text-black">Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {bot.interests.map((interest: string, index: number) => (
                    <div key={index} className="flex items-center px-4 py-2 bg-[#f34529] text-white rounded-full">
                      <Heart className="w-4 h-4 mr-2" />
                      <span>{interest}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-around mt-6">
              <button 
              onClick={() => router.push(`/home`)}
              className="p-4 bg-gray-300 text-gray-700 rounded-full shadow-lg hover:bg-gray-400 transition">
                <X className="w-6 h-6" />
              </button>
              <button 
                onClick={() => router.push(`/bots/chat/${bot.id}`)}
                className="p-4 bg-[#f34529] text-white rounded-full shadow-lg hover:bg-red-600 transition">
                <MessageCircle className="w-6 h-6" />
              </button>
              <button className="p-4 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition">
                <Heart className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BotDetail;
