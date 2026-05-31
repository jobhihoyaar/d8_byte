"use client"

import { useState } from 'react';
import { AiBots, AIBot } from '@/components/bots';
// export interface AIBot {
//   id: string;
//   name: string;
//   type: 'bot';
//   avatar: string;
//   personality: string;
//   interests: string[];
//   bio: string;
//   age: number;
//   location: string;
//   photos: string[];
//   photos: string[];
//   photos: string[];
//   photos: string[];
//   prompts: {
//     question: string;
//     answer: string;
//   }[];
// }
//
// export const AiBots: AIBot[] = [
//   {
//     id: 'samosa',
//     name: 'Samosa',
//     type: 'bot',
//     avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9',
//     personality: 'Flirty and adventurous',
//     interests: ['Travel', 'Photography', 'Fitness'],
//     bio: "Adventure seeker with a passion for capturing life's beautiful moments. Let's create memories together! 📸✈️",
//     age: 24,
//     location: 'New York City',
//     photos: [
//       'https://images.unsplash.com/photo-1517841905240-472988babdf9',
//       'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61',
//       'https://images.unsplash.com/photo-1524504388940-b1c1722653e1'
//     ],
//     prompts: [
//       {
//         question: 'My ideal first date',
//         answer: 'A sunset photoshoot followed by rooftop drinks and deep conversations.'
//       },
//       {
//         question: 'What makes me unique',
//         answer: 'I can make anyone laugh and feel comfortable in any situation.'
//       }
//     ]
//   },
//   {
//     id: 'jalebi',
//     name: 'Jalebi',
//     type: 'bot',
//     avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1',
//     personality: 'Sweet and intellectual',
//     interests: ['Art', 'Literature', 'Coffee'],
//     bio: "Book lover, art enthusiast, and coffee connoisseur. Let's discuss life over a cup of coffee! ☕📚",
//     age: 26,
//     location: 'San Francisco',
//     photos: [
//       'https://images.unsplash.com/photo-1524504388940-b1c1722653e1',
//       'https://images.unsplash.com/photo-1517841905240-472988babdf9',
//       'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61'
//     ],
//     prompts: [
//       {
//         question: 'Perfect first date',
//         answer: 'Exploring a modern art gallery followed by philosophical discussions at a cozy café.'
//       },
//       {
//         question: 'What I\'m looking for',
//         answer: 'Someone who appreciates both silence and deep conversations.'
//       }
//     ]
//   }
// ];

const ProfilePage = () => {
  const [bot, setBot] = useState<AIBot | null>(null);
  const selectBot = (id: string) => {
    const selectedBot = AiBots.find(bot => bot.id === id) || null;
    setBot(selectedBot);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">AI Bot Profiles</h1>
      <div className="flex gap-4">
        {AiBots.map(bot => (
          <button
            key={bot.id}
            onClick={() => selectBot(bot.id)}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            {bot.name}
          </button>
        ))}
      </div>
      {bot ? (
        <div className="mt-6 p-4 border rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold">{bot.name}</h2>
          <p><strong>Age:</strong> {bot.age}</p>
          <p><strong>Location:</strong> {bot.location}</p>
          <p><strong>Bio:</strong> {bot.bio}</p>
          <p><strong>Personality:</strong> {bot.personality}</p>
          <p><strong>Interests:</strong> {bot.interests.join(', ')}</p>

          <div className="mt-4 flex gap-2">
            {bot.photos.map((photo, index) => (
              <img key={index} src={photo} alt={`Photo ${index}`} className="w-20 h-20 rounded-md object-cover"/>
            ))}
          </div>

          {/* Prompts */}
          <div className="mt-4">
            <h3 className="font-semibold">Prompts:</h3>
            {bot.prompts.map((prompt, index) => (
              <div key={index} className="mt-2">
                <p className="font-medium">{prompt.question}</p>
                <p className="text-gray-600">{prompt.answer}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-6 text-gray-600">Select a bot to see details</p>
      )}
    </div>
  );
};

export default ProfilePage;
