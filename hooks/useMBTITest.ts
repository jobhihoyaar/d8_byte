import {useEffect, useState} from "react"
import type { MBTIType } from "@/types/mbti"
import {doc, getDoc} from "firebase/firestore";
import {db} from "@/lib/firebaseConfig";

export interface PersonalityDescription {
  title: string
  description: string
  strengths: Array<string>
  weaknesses: Array<string>
  careers: Array<string>
  relationships: Array<string>
}

export const personalityDescriptions: Record<MBTIType, PersonalityDescription> = {
  "INTJ": {
    title: "The Architect",
    description: "Imaginative and strategic thinkers with a plan for everything",
    strengths: [
      "Strategic planning",
      "High self-confidence",
      "Independent thinking",
      "Open to new ideas",
      "Rational decision-making"
    ] as string[],
    weaknesses: [
      "Perfectionism",
      "Difficulty expressing emotions",
      "Can be overly critical",
      "May appear arrogant",
      "Struggles with social situations"
    ] as string[],
    careers: [
      "Software Engineer",
      "Financial Analyst",
      "Scientific Researcher",
      "Strategic Planner",
      "Management Consultant"
    ] as string[],
    relationships: [
      "Values deep, meaningful connections",
      "Seeks intellectual compatibility",
      "Prefers honest communication",
      "Needs personal space",
      "Loyal and committed partner"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Difficulty with practical matters",
      "Overthinking",
      "Procrastination",
      "Can be insensitive",
      "Difficulty with emotional expression"
    ] as string[],
    careers: [
      "Data Scientist",
      "Systems Analyst",
      "Research Scientist",
      "Software Developer",
      "Philosopher"
    ] as string[],
    relationships: [
      "Values intellectual discussions",
      "Needs personal space",
      "Direct communication style",
      "Independent nature",
      "Loyal to close friends"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Impatient",
      "Stubborn",
      "Intolerant",
      "Cold and ruthless",
      "Arrogant"
    ] as string[],
    careers: [
      "Executive",
      "Business Strategist",
      "Management Consultant",
      "Lawyer",
      "Entrepreneur"
    ] as string[],
    relationships: [
      "Direct communication",
      "Goal-oriented partnership",
      "Values intellectual growth",
      "Expects dedication",
      "Strong leadership role"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Argumentative",
      "Insensitive",
      "Intolerant",
      "Can be unfocused",
      "Dislikes practical matters"
    ] as string[],
    careers: [
      "Entrepreneur",
      "Lawyer",
      "Engineer",
      "Creative Director",
      "Psychologist"
    ] as string[],
    relationships: [
      "Enjoys intellectual discourse",
      "Values mental connection",
      "Playful and energetic",
      "Independent",
      "Challenges partner to grow"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Sensitive to criticism",
      "Perfectionist",
      "Can burn out easily",
      "Difficulty with practical matters",
      "Sometimes too idealistic"
    ] as string[],
    careers: [
      "Counselor",
      "Writer",
      "Social Worker",
      "Professor",
      "Life Coach"
    ] as string[],
    relationships: [
      "Deep emotional connection",
      "Highly committed",
      "Values authenticity",
      "Nurturing",
      "Seeks harmony"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Too idealistic",
      "Takes things personally",
      "Difficult to get to know",
      "Impractical",
      "Self-isolating"
    ] as string[],
    careers: [
      "Writer",
      "Artist",
      "Therapist",
      "Social Worker",
      "Teacher"
    ] as string[],
    relationships: [
      "Deeply emotional connection",
      "Romantic and idealistic"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Stubborn",
      "Insensitive",
      "Always by the book",
      "Judgmental",
      "Often unreasonably blame themselves"
    ] as string[],
    careers: [
      "Accountant",
      "Manager",
      "Military Officer",
      "Judge",
      "Business Administrator"
    ] as string[],
    relationships: [
      "Loyal and committed",
      "Prefers traditional roles",
      "Values stability",
      "Practical support",
      "Clear expectations"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Takes things too personally",
      "Overloads themselves",
      "Shy and reserved",
      "Reluctant to change",
      "Too altruistic"
    ] as string[],
    careers: [
      "Nurse",
      "Teacher",
      "Social Worker",
      "Administrative Assistant",
      "Child Care Provider"
    ] as string[],
    relationships: [
      "Deeply caring",
      "Service-oriented",
      "Values harmony",
      "Traditional values",
      "Loyal and committed"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Inflexible",
      "Stubborn",
      "Judgmental",
      "Difficult to relax",
      "Uncomfortable with unconventional situations"
    ] as string[],
    careers: [
      "Business Manager",
      "School Administrator",
      "Military Officer",
      "Judge",
      "Financial Officer"
    ] as string[],
    relationships: [
      "Clear communication",
      "Traditional values",
      "Loyal and committed",
      "Organized lifestyle",
      "Practical support"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Worried about their social status",
      "Inflexible",
      "Reluctant to innovate",
      "Vulnerable to criticism",
      "Often too needy"
    ] as string[],
    careers: [
      "Sales Representative",
      "Teacher",
      "Healthcare Worker",
      "Event Planner",
      "Human Resources"
    ] as string[],
    relationships: [
      "Caring and nurturing",
      "Social organizer",
      "Traditional values",
      "Service-oriented",
      "Seeks harmony"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Stubborn",
      "Insensitive",
      "Private and reserved",
      "Easily bored",
      "Dislike commitment"
    ] as string[],
    careers: [
      "Engineer",
      "Mechanic",
      "Pilot",
      "Data Analyst",
      "Forensic Scientist"
    ] as string[],
    relationships: [
      "Independent",
      "Spontaneous",
      "Action-oriented",
      "Private nature",
      "Practical support"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Fiercely independent",
      "Unpredictable",
      "Easily stressed",
      "Overly competitive",
      "Fluctuating self-esteem"
    ] as string[],
    careers: [
      "Artist",
      "Designer",
      "Musician",
      "Veterinarian",
      "Chef"
    ] as string[],
    relationships: [
      "Sensitive and caring",
      "Lives in the moment",
      "Needs personal space",
      "Values harmony",
      "Artistic expression"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Impatient",
      "Risk-prone",
      "Unstructured",
      "May miss the bigger picture",
      "Defiant"
    ] as string[],
    careers: [
      "Entrepreneur",
      "Sales Manager",
      "Police Officer",
      "Athletic Coach",
      "Emergency Responder"
    ] as string[],
    relationships: [
      "Exciting and dynamic",
      "Lives in the moment",
      "Action-oriented",
      "Direct communication",
      "Practical support"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Sensitive",
      "Conflict-averse",
      "Easily bored",
      "Poor long-term planning",
      "Unfocused"
    ] as string[],
    careers: [
      "Event Planner",
      "Sales Representative",
      "Tour Guide",
      "Actor",
      "Child Care Provider"
    ] as string[],
    relationships: [
      "Fun and spontaneous",
      "Enthusiastic",
      "Practical support",
      "Lives in the moment",
      "Social connector"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Overly idealistic",
      "Too selfless",
      "Overly sensitive",
      "Fluctuating self-esteem",
      "Struggles with criticism"
    ] as string[],
    careers: [
      "Teacher",
      "Life Coach",
      "HR Manager",
      "Marketing Director",
      "Non-profit Director"
    ] as string[],
    relationships: [
      "Warm and affirming",
      "Natural leader",
      "Supportive",
      "Values harmony",
      "Seeks deep connection"
    ] as string[]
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
    ] as string[],
    weaknesses: [
      "Poor practical skills",
      "Finds it difficult to focus",
      "Overthinks things",
      "Gets stressed easily",
      "Highly emotional"
    ] as string[],
    careers: [
      "Journalist",
      "Actor",
      "Counselor",
      "Consultant",
      "Artist"
    ] as string[],
    relationships: [
      "Enthusiastic and fun",
      "Values deep connections",
      "Idealistic",
      "Excellent communicator",
      "Needs independence"
    ] as string[]
  }
} as const

interface Question {
  id: number;
  text: string;
  category: "E/I" | "S/N" | "T/F" | "J/P";
  options: {
    text: string;
    value: "E" | "I" | "S" | "N" | "T" | "F" | "J" | "P";
    description: string;
  }[];
}

const questionsOld: Question[] = [
  {
    id: 1,
    text: "How do you prefer to spend your free time?",
    category: "E/I",
    options: [
      {
        text: "At social gatherings with friends",
        value: "E",
        description: "You feel energized by social interaction and group activities"
      },
      {
        text: "In quiet solitude with your thoughts",
        value: "I",
        description: "You recharge through alone time and self-reflection"
      }
    ]
  },
  {
    id: 2,
    text: "When solving problems, what's your approach?",
    category: "S/N",
    options: [
      {
        text: "Focus on concrete facts and details",
        value: "S",
        description: "You prefer working with known facts and proven methods"
      },
      {
        text: "Explore abstract concepts and possibilities",
        value: "N",
        description: "You enjoy theoretical discussions and innovative solutions"
      }
    ]
  },
  {
    id: 3,
    text: "How do you typically make decisions?",
    category: "T/F",
    options: [
      {
        text: "Through logical analysis and reasoning",
        value: "T",
        description: "You prioritize objective facts and rational thinking"
      },
      {
        text: "Based on feelings and personal values",
        value: "F",
        description: "You consider emotions and impact on people"
      }
    ]
  },
  {
    id: 4,
    text: "How do you prefer to organize your life?",
    category: "J/P",
    options: [
      {
        text: "With structure and planned schedules",
        value: "J",
        description: "You like having clear plans and organized routines"
      },
      {
        text: "With flexibility and spontaneity",
        value: "P",
        description: "You prefer keeping options open and adapting as you go"
      }
    ]
  },
  {
    id: 5,
    text: "In group discussions, how do you typically participate?",
    category: "E/I",
    options: [
      {
        text: "Actively engage and think out loud",
        value: "E",
        description: "You process thoughts externally and enjoy group brainstorming"
      },
      {
        text: "Listen first and speak after reflection",
        value: "I",
        description: "You prefer to process information internally before sharing"
      }
    ]
  },
  {
    id: 6,
    text: "When learning something new, what interests you more?",
    category: "S/N",
    options: [
      {
        text: "Understanding practical applications and real examples",
        value: "S",
        description: "You focus on how things work in the real world"
      },
      {
        text: "Exploring underlying patterns and future possibilities",
        value: "N",
        description: "You enjoy discovering connections and potential innovations"
      }
    ]
  }
]

const fetchQuestions = async () => {
  try {
    const docRef = doc(db, 'settings', 'mbtiQuestions');
    const docSnap = await getDoc(docRef);
    console.log("My Data :- ", docSnap.data());
    if (docSnap.exists()) {
      return docSnap.data().questions; // Returns your personality descriptions object
    } else {
      throw new Error('No personality data found');
    }
  } catch (error) {
    console.error('Error fetching personality data:', error);
    throw error;
  }
};

export const useMBTITest = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState<MBTIType | "">("")
  const [isCalculating, setIsCalculating] = useState(false)
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchQuestions();
        console.log("questions", data);
        setQuestions(data);
      } catch (error) {
        console.error('Failed to load personality data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);
  const handleAnswer = (index: number) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion]: index
    }))
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1)
    }
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
    }
  }

  const handleSubmit = () => {
    setIsCalculating(true)
    
    // Count preferences for each dichotomy
    const counts = {
      E: 0, I: 0,
      S: 0, N: 0,
      T: 0, F: 0,
      J: 0, P: 0
    }

    // Calculate preferences based on answers
    Object.entries(answers).forEach(([questionIndex, answerIndex]) => {
      const question = questions[parseInt(questionIndex)]
      const answer = question.options[answerIndex]
      counts[answer.value as keyof typeof counts]++
    })

    // Determine type based on highest counts
    const type = [
      counts.E >= counts.I ? 'E' : 'I',
      counts.S >= counts.N ? 'S' : 'N',
      counts.T >= counts.F ? 'T' : 'F',
      counts.J >= counts.P ? 'J' : 'P'
    ].join('') as MBTIType

    // Set result and show it
    setResult(type)
    setShowResult(true)
    setIsCalculating(false)
  }

  const resetTest = () => {
    setCurrentQuestion(0)
    setAnswers({})
    setShowResult(false)
    setResult("")
    setIsCalculating(false)
  }

  return {
    currentQuestion,
    questions,
    answers,
    showResult,
    result,
    isCalculating,
    personalityDescriptions,
    handleAnswer,
    handlePrevious,
    handleNext,
    handleSubmit,
    resetTest,
    loading
  }
}

export default useMBTITest 