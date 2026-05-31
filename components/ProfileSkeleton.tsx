"use client";
import React from 'react';

export default function ProfileSkeleton() {
  return (
    <div className="animate-pulse bg-gray-900 rounded-xl overflow-hidden shadow-lg h-[450px] w-full max-w-sm mx-auto">
      {/* Image placeholder */}
      <div className="bg-gray-800 h-72 relative">
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent opacity-50"></div>
      </div>
      
      {/* Content placeholder */}
      <div className="p-5 space-y-4">
        {/* Name and age */}
        <div className="flex items-center space-x-2">
          <div className="h-6 bg-gray-800 rounded-md w-32"></div>
          <div className="h-6 bg-gray-800 rounded-md w-10"></div>
        </div>
        
        {/* Location */}
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 rounded-full bg-gray-800"></div>
          <div className="h-4 bg-gray-800 rounded-md w-24"></div>
        </div>
        
        {/* Bio */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-800 rounded-md w-full"></div>
          <div className="h-4 bg-gray-800 rounded-md w-3/4"></div>
        </div>
        
        {/* Interests */}
        <div className="flex flex-wrap gap-2 pt-2">
          <div className="h-8 bg-gray-800 rounded-full w-20"></div>
          <div className="h-8 bg-gray-800 rounded-full w-16"></div>
          <div className="h-8 bg-gray-800 rounded-full w-24"></div>
        </div>
      </div>
    </div>
  );
}

export function ProfileGridSkeleton() {
  return (
    <div className="animate-pulse bg-gray-900 rounded-lg overflow-hidden shadow-md h-64">
      {/* Image placeholder */}
      <div className="bg-gray-800 h-40 relative">
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent opacity-50"></div>
      </div>
      
      {/* Content placeholder */}
      <div className="p-3 space-y-2">
        {/* Name and age */}
        <div className="flex items-center space-x-2">
          <div className="h-5 bg-gray-800 rounded-md w-24"></div>
          <div className="h-5 bg-gray-800 rounded-md w-8"></div>
        </div>
        
        {/* Location */}
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-gray-800"></div>
          <div className="h-3 bg-gray-800 rounded-md w-20"></div>
        </div>
      </div>
    </div>
  );
}
