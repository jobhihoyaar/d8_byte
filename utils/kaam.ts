// upload-personality-data.js
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";

// 🔹 Hardcoded Firebase config (replace with your actual config)
const firebaseConfig = {
    apiKey: "AIzaSyDksvCli3Dp_oANTLc92lkXXvUqsKyWGQI",
    authDomain: "d8byte-f8b5c.firebaseapp.com",
    databaseURL: "https://d8byte-f8b5c-default-rtdb.firebaseio.com",
    projectId: "d8byte-f8b5c",
    storageBucket: "d8byte-f8b5c.firebasestorage.app",
    messagingSenderId: "264014952160",
    appId: "1:264014952160:web:a8ccc3ccfc322aab280285",
    measurementId: "G-6P9L1QN2PT"
};

// Initialize Firebase app + Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Your personality descriptions object
export const personalityDescriptions = {
    "INTJ": {
        title: "The Architect",
        description: "Imaginative and strategic thinkers with a plan for everything",
        strengths: [
            "Strategic planning",
            "High self-confidence",
            "Independent thinking",
            "Open to new ideas",
            "Rational decision-making"
        ],
        weaknesses: [
            "Perfectionism",
            "Difficulty expressing emotions",
            "Can be overly critical",
            "May appear arrogant",
            "Struggles with social situations"
        ],
        careers: [
            "Software Engineer",
            "Financial Analyst",
            "Scientific Researcher",
            "Strategic Planner",
            "Management Consultant"
        ],
        relationships: [
            "Values deep, meaningful connections",
            "Seeks intellectual compatibility",
            "Prefers honest communication",
            "Needs personal space",
            "Loyal and committed partner"
        ]
    },
    "INTP": {
        title: "The Logician",
        description: "Innovative inventors with an unquenchable thirst for knowledge",
        strengths: [
            "Analytical thinking",
            "Original ideas",
            "Objective reasoning",
            "Intellectual curiosity",
            "Open-mindedness"
        ],
        weaknesses: [
            "Difficulty with practical matters",
            "Overthinking",
            "Procrastination",
            "Can be insensitive",
            "Difficulty with emotional expression"
        ],
        careers: [
            "Data Scientist",
            "Systems Analyst",
            "Research Scientist",
            "Software Developer",
            "Philosopher"
        ],
        relationships: [
            "Values intellectual discussions",
            "Needs personal space",
            "Direct communication style",
            "Independent nature",
            "Loyal to close friends"
        ]
    },
    "ENTJ": {
        title: "The Commander",
        description: "Bold, imaginative and strong-willed leaders",
        strengths: [
            "Natural leadership",
            "Strategic thinking",
            "Charismatic",
            "Efficient",
            "Self-confident"
        ],
        weaknesses: [
            "Impatient",
            "Stubborn",
            "Intolerant",
            "Cold and ruthless",
            "Arrogant"
        ],
        careers: [
            "Executive",
            "Business Strategist",
            "Management Consultant",
            "Lawyer",
            "Entrepreneur"
        ],
        relationships: [
            "Direct communication",
            "Goal-oriented partnership",
            "Values intellectual growth",
            "Expects dedication",
            "Strong leadership role"
        ]
    },
    "ENTP": {
        title: "The Debater",
        description: "Smart and curious thinkers who cannot resist an intellectual challenge",
        strengths: [
            "Knowledgeable",
            "Quick thinker",
            "Original",
            "Charismatic",
            "Energetic"
        ],
        weaknesses: [
            "Argumentative",
            "Insensitive",
            "Intolerant",
            "Can be unfocused",
            "Dislikes practical matters"
        ],
        careers: [
            "Entrepreneur",
            "Lawyer",
            "Engineer",
            "Creative Director",
            "Psychologist"
        ],
        relationships: [
            "Enjoys intellectual discourse",
            "Values mental connection",
            "Playful and energetic",
            "Independent",
            "Challenges partner to grow"
        ]
    },
    "INFJ": {
        title: "The Advocate",
        description: "Quiet and mystical, yet very inspiring and tireless idealists",
        strengths: [
            "Creative",
            "Insightful",
            "Principled",
            "Passionate",
            "Altruistic"
        ],
        weaknesses: [
            "Sensitive to criticism",
            "Perfectionist",
            "Can burn out easily",
            "Difficulty with practical matters",
            "Sometimes too idealistic"
        ],
        careers: [
            "Counselor",
            "Writer",
            "Social Worker",
            "Professor",
            "Life Coach"
        ],
        relationships: [
            "Deep emotional connection",
            "Highly committed",
            "Values authenticity",
            "Nurturing",
            "Seeks harmony"
        ]
    },
    "INFP": {
        title: "The Mediator",
        description: "Poetic, kind and altruistic people, always eager to help a good cause",
        strengths: [
            "Empathetic",
            "Creative",
            "Open-minded",
            "Passionate",
            "Idealistic"
        ],
        weaknesses: [
            "Too idealistic",
            "Takes things personally",
            "Difficult to get to know",
            "Impractical",
            "Self-isolating"
        ],
        careers: [
            "Writer",
            "Artist",
            "Therapist",
            "Social Worker",
            "Teacher"
        ],
        relationships: [
            "Deeply emotional connection",
            "Romantic and idealistic"
        ]
    },
    "ISTJ": {
        title: "The Logistician",
        description: "Practical and fact-minded individuals, whose reliability cannot be doubted",
        strengths: [
            "Honest and direct",
            "Strong-willed",
            "Very responsible",
            "Calm and practical",
            "Create and enforce order"
        ],
        weaknesses: [
            "Stubborn",
            "Insensitive",
            "Always by the book",
            "Judgmental",
            "Often unreasonably blame themselves"
        ],
        careers: [
            "Accountant",
            "Manager",
            "Military Officer",
            "Judge",
            "Business Administrator"
        ],
        relationships: [
            "Loyal and committed",
            "Prefers traditional roles",
            "Values stability",
            "Practical support",
            "Clear expectations"
        ]
    },
    "ISFJ": {
        title: "The Defender",
        description: "Very dedicated and warm protectors, always ready to defend their loved ones",
        strengths: [
            "Supportive",
            "Reliable and patient",
            "Observant",
            "Enthusiastic",
            "Loyal and hard-working"
        ],
        weaknesses: [
            "Takes things too personally",
            "Overloads themselves",
            "Shy and reserved",
            "Reluctant to change",
            "Too altruistic"
        ],
        careers: [
            "Nurse",
            "Teacher",
            "Social Worker",
            "Administrative Assistant",
            "Child Care Provider"
        ],
        relationships: [
            "Deeply caring",
            "Service-oriented",
            "Values harmony",
            "Traditional values",
            "Loyal and committed"
        ]
    },
    "ESTJ": {
        title: "The Executive",
        description: "Excellent administrators, unsurpassed at managing things or people",
        strengths: [
            "Dedicated",
            "Strong-willed",
            "Direct and honest",
            "Loyal, patient and reliable",
            "Good at organizing"
        ],
        weaknesses: [
            "Inflexible",
            "Stubborn",
            "Judgmental",
            "Difficult to relax",
            "Uncomfortable with unconventional situations"
        ],
        careers: [
            "Business Manager",
            "School Administrator",
            "Military Officer",
            "Judge",
            "Financial Officer"
        ],
        relationships: [
            "Clear communication",
            "Traditional values",
            "Loyal and committed",
            "Organized lifestyle",
            "Practical support"
        ]
    },
    "ESFJ": {
        title: "The Consul",
        description: "Extraordinarily caring, social and popular people, always eager to help",
        strengths: [
            "Strong practical skills",
            "Strong sense of duty",
            "Very loyal",
            "Sensitive and warm",
            "Good at connecting with others"
        ],
        weaknesses: [
            "Worried about their social status",
            "Inflexible",
            "Reluctant to innovate",
            "Vulnerable to criticism",
            "Often too needy"
        ],
        careers: [
            "Sales Representative",
            "Teacher",
            "Healthcare Worker",
            "Event Planner",
            "Human Resources"
        ],
        relationships: [
            "Caring and nurturing",
            "Social organizer",
            "Traditional values",
            "Service-oriented",
            "Seeks harmony"
        ]
    },
    "ISTP": {
        title: "The Virtuoso",
        description: "Bold and practical experimenters, masters of all kinds of tools",
        strengths: [
            "Optimistic and energetic",
            "Creative and practical",
            "Spontaneous and rational",
            "Know how to prioritize",
            "Great in a crisis"
        ],
        weaknesses: [
            "Stubborn",
            "Insensitive",
            "Private and reserved",
            "Easily bored",
            "Dislike commitment"
        ],
        careers: [
            "Engineer",
            "Mechanic",
            "Pilot",
            "Data Analyst",
            "Forensic Scientist"
        ],
        relationships: [
            "Independent",
            "Spontaneous",
            "Action-oriented",
            "Private nature",
            "Practical support"
        ]
    },
    "ISFP": {
        title: "The Adventurer",
        description: "Flexible and charming artists, always ready to explore and experience something new",
        strengths: [
            "Charming",
            "Sensitive to others",
            "Imaginative",
            "Passionate",
            "Curious"
        ],
        weaknesses: [
            "Fiercely independent",
            "Unpredictable",
            "Easily stressed",
            "Overly competitive",
            "Fluctuating self-esteem"
        ],
        careers: [
            "Artist",
            "Designer",
            "Musician",
            "Veterinarian",
            "Chef"
        ],
        relationships: [
            "Sensitive and caring",
            "Lives in the moment",
            "Needs personal space",
            "Values harmony",
            "Artistic expression"
        ]
    },
    "ESTP": {
        title: "The Entrepreneur",
        description: "Smart, energetic and very perceptive people, who truly enjoy living on the edge",
        strengths: [
            "Bold",
            "Rational and practical",
            "Original",
            "Perceptive",
            "Direct"
        ],
        weaknesses: [
            "Impatient",
            "Risk-prone",
            "Unstructured",
            "May miss the bigger picture",
            "Defiant"
        ],
        careers: [
            "Entrepreneur",
            "Sales Manager",
            "Police Officer",
            "Athletic Coach",
            "Emergency Responder"
        ],
        relationships: [
            "Exciting and dynamic",
            "Lives in the moment",
            "Action-oriented",
            "Direct communication",
            "Practical support"
        ]
    },
    "ESFP": {
        title: "The Entertainer",
        description: "Spontaneous, energetic and enthusiastic people – life is never boring around them",
        strengths: [
            "Bold",
            "Original",
            "Aesthetics and showmanship",
            "Practical and observant",
            "Excellent people skills"
        ],
        weaknesses: [
            "Sensitive",
            "Conflict-averse",
            "Easily bored",
            "Poor long-term planning",
            "Unfocused"
        ],
        careers: [
            "Event Planner",
            "Sales Representative",
            "Tour Guide",
            "Actor",
            "Child Care Provider"
        ],
        relationships: [
            "Fun and spontaneous",
            "Enthusiastic",
            "Practical support",
            "Lives in the moment",
            "Social connector"
        ]
    },
    "ENFJ": {
        title: "The Protagonist",
        description: "Charismatic and inspiring leaders, able to mesmerize their listeners",
        strengths: [
            "Charismatic",
            "Tolerant",
            "Reliable",
            "Natural leaders",
            "Altruistic"
        ],
        weaknesses: [
            "Overly idealistic",
            "Too selfless",
            "Overly sensitive",
            "Fluctuating self-esteem",
            "Struggles with criticism"
        ],
        careers: [
            "Teacher",
            "Life Coach",
            "HR Manager",
            "Marketing Director",
            "Non-profit Director"
        ],
        relationships: [
            "Warm and affirming",
            "Natural leader",
            "Supportive",
            "Values harmony",
            "Seeks deep connection"
        ]
    },
    "ENFP": {
        title: "The Campaigner",
        description: "Enthusiastic, creative and sociable free spirits, who can always find a reason to smile",
        strengths: [
            "Curious",
            "Observant",
            "Energetic and enthusiastic",
            "Excellent communicators",
            "Know how to relax"
        ],
        weaknesses: [
            "Poor practical skills",
            "Finds it difficult to focus",
            "Overthinks things",
            "Gets stressed easily",
            "Highly emotional"
        ],
        careers: [
            "Journalist",
            "Actor",
            "Counselor",
            "Consultant",
            "Artist"
        ],
        relationships: [
            "Enthusiastic and fun",
            "Values deep connections",
            "Idealistic",
            "Excellent communicator",
            "Needs independence"
        ]
    }
};

// Upload function
const uploadData = async () => {
    try {
        await setDoc(doc(db, "settings", "personalityDescriptions"), {
            data: personalityDescriptions,
        });
        console.log("✅ Data uploaded successfully!");
    } catch (error) {
        console.error("❌ Error uploading data:", error);
    }
};

uploadData();
