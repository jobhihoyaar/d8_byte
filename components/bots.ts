export interface AIBot {
    id: string;
    name: string;
    type: 'bot';
    avatar: string;
    personality: string;
    interests: string[];
    bio: string;
    age: number;
    location: string;
    photos: string[];
    prompts: {
        question: string;
        answer: string;
    }[];
}

export const AiBots: AIBot[] = [
    {
        id: 'samosa',
        name: 'Samosa',
        type: 'bot',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9',
        personality: 'Flirty and adventurous',
        interests: ['Travel', 'Photography', 'Fitness'],
        bio: "Adventure seeker with a passion for capturing life's beautiful moments. Let's create memories together! 📸✈️",
        age: 24,
        location: 'New York City',
        photos: [
            'https://images.unsplash.com/photo-1517841905240-472988babdf9',
            'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61',
            'https://images.unsplash.com/photo-1524504388940-b1c1722653e1'
        ],
        prompts: [
            {
                question: 'My ideal first date',
                answer: 'A sunset photoshoot followed by rooftop drinks and deep conversations.'
            },
            {
                question: 'What makes me unique',
                answer: 'I can make anyone laugh and feel comfortable in any situation.'
            }
        ]
    },
    {
        id: 'jalebi',
        name: 'Jalebi',
        type: 'bot',
        avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1',
        personality: 'Sweet and intellectual',
        interests: ['Art', 'Literature', 'Coffee'],
        bio: "Book lover, art enthusiast, and coffee connoisseur. Let's discuss life over a cup of coffee! ☕📚",
        age: 26,
        location: 'San Francisco',
        photos: [
            'https://images.unsplash.com/photo-1524504388940-b1c1722653e1',
            'https://images.unsplash.com/photo-1517841905240-472988babdf9',
            'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61'
        ],
        prompts: [
            {
                question: 'Perfect first date',
                answer: 'Exploring a modern art gallery followed by philosophical discussions at a cozy café.'
            },
            {
                question: 'What I\'m looking for',
                answer: 'Someone who appreciates both silence and deep conversations.'
            }
        ]
    }
];
