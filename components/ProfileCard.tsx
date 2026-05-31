"use client";

import Image from "next/image";
import { Heart, MessageCircle, MoreVertical } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Profile {
  id: string;
  name: string;
  avatar: string;
  photos: string[];
}

const ProfileCard: React.FC<{ profile: Profile }> = ({ profile }) => {
  const router = useRouter();

  return (
    <Link href={`/bots/${profile.id}`} className="relative block w-[350px] text-white rounded-2xl p-4 h-[400px] shadow-lg">

      <div className="relative">
        <Image
          src={profile.photos[2]}
          alt={profile.name}
          width={320}
          height={400}
          className="rounded-xl h-[380px] w-[300px] object-cover"
        />
        <div className="absolute -top-6 -left-4 flex items-center">
          <Image
            src={profile.avatar}
            alt={profile.name}
            width={40}
            height={40}
            className="rounded-full border-2 w-16 h-16 object-cover border-white"
          />
          <span className="font-bold rounded-bl-lg rounded-br-lg bg-black py-0 px-6">
            {profile.name.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="absolute -bottom-[66px] right-2 transform -translate-y-1/2 flex flex-col space-y-2 bg-black border-white border-l-[0.5px] rounded-tl-lg rounded-tr-lg p-2">
        {["/login", "/login", "/login"].map((path, index) => (
          <button
            key={index}
            className="relative p-2 rounded-full font-medium text-white bg-[#fe3e00] transition-all duration-500 ease-in-out overflow-hidden group"
            onClick={() => router.push(path)}
          >
            <div className="relative z-10 transition-colors duration-500 ease-in-out group-hover:text-[#fe3e00]">
              {index === 0 ? <Heart size={20} /> : index === 1 ? <MessageCircle size={20} /> : <MoreVertical size={20} />}
            </div>
            <span className="absolute inset-0 bg-white scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>
          </button>
        ))}
      </div>
    </Link>
  );
};

export default ProfileCard;
