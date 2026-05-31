"use client"

import { useState, useEffect } from "react"
import { Heart, Gift, Clock, HandHeart, MessageCircle, type LucideIcon } from "lucide-react"

export type LoveLanguage = 
  | "physical-touch"
  | "words-of-affirmation" 
  | "receiving-gifts"
  | "acts-of-service"
  | "quality-time"

interface Question {
  id: number;
  text: string;
  scenario: string;
  options: {
    text: string;
    language: LoveLanguage;
    icon: {
      icon: LucideIcon;
      className: string;
    };
  }[];
}

const questions: Question[] = [
  {
    id: 1,
    text: "How do you prefer to express affection?",
    scenario: "When showing someone you care about them, which approach feels most natural to you?",
    options: [
      {
        text: "Through meaningful physical contact like hugs or holding hands",
        language: "physical-touch",
        icon: {
          icon: HandHeart,
          className: "bg-pink-500/10 text-pink-500"
        }
      },
      {
        text: "By saying 'I love you' and giving compliments",
        language: "words-of-affirmation",
        icon: {
          icon: MessageCircle,
          className: "bg-blue-500/10 text-blue-500"
        }
      },
      {
        text: "By giving thoughtful gifts",
        language: "receiving-gifts",
        icon: {
          icon: Gift,
          className: "bg-purple-500/10 text-purple-500"
        }
      },
      {
        text: "By spending dedicated time together",
        language: "quality-time",
        icon: {
          icon: Clock,
          className: "bg-green-500/10 text-green-500"
        }
      },
      {
        text: "By doing helpful things for them",
        language: "acts-of-service",
        icon: {
          icon: Heart,
          className: "bg-red-500/10 text-red-500"
        }
      }
    ]
  },
  {
    id: 2,
    text: "What's your ideal way to celebrate a special occasion?",
    scenario: "Think about your perfect celebration. Which of these options would mean the most to you?",
    options: [
      { 
        text: "A romantic dinner with meaningful conversation", 
        language: "words-of-affirmation",
        icon: {
          icon: MessageCircle,
          className: "bg-blue-500/10 text-blue-500"
        }
      },
      { 
        text: "Receiving a meaningful gift", 
        language: "receiving-gifts",
        icon: {
          icon: Gift,
          className: "bg-purple-500/10 text-purple-500"
        }
      },
      { 
        text: "Having someone plan and organize everything", 
        language: "acts-of-service",
        icon: {
          icon: Heart,
          className: "bg-red-500/10 text-red-500"
        }
      },
      { 
        text: "A day filled with physical affection", 
        language: "physical-touch",
        icon: {
          icon: HandHeart,
          className: "bg-pink-500/10 text-pink-500"
        }
      },
      { 
        text: "Spending quality time doing activities together", 
        language: "quality-time",
        icon: {
          icon: Clock,
          className: "bg-green-500/10 text-green-500"
        }
      }
    ]
  },
  {
    id: 3,
    text: "How do you prefer to show affection to others?",
    scenario: "When you want to express your love and care for someone, which approach feels most natural to you?",
    options: [
      { 
        text: "Through physical touch and closeness", 
        language: "physical-touch",
        icon: {
          icon: HandHeart,
          className: "bg-pink-500/10 text-pink-500"
        }
      },
      { 
        text: "By giving thoughtful gifts", 
        language: "receiving-gifts",
        icon: {
          icon: Gift,
          className: "bg-purple-500/10 text-purple-500"
        }
      },
      { 
        text: "By doing things to help them", 
        language: "acts-of-service",
        icon: {
          icon: Heart,
          className: "bg-red-500/10 text-red-500"
        }
      },
      { 
        text: "By spending quality time together", 
        language: "quality-time",
        icon: {
          icon: Clock,
          className: "bg-green-500/10 text-green-500"
        }
      },
      { 
        text: "By telling them how much they mean to me", 
        language: "words-of-affirmation",
        icon: {
          icon: MessageCircle,
          className: "bg-blue-500/10 text-blue-500"
        }
      }
    ]
  },
  {
    id: 4,
    text: "What makes you feel most appreciated in a relationship?",
    scenario: "Consider moments when you've felt truly valued and loved. Which of these gestures resonates most with you?",
    options: [
      { 
        text: "When someone goes out of their way to help me", 
        language: "acts-of-service",
        icon: {
          icon: Heart,
          className: "bg-red-500/10 text-red-500"
        }
      },
      { 
        text: "When someone gives me their undivided attention", 
        language: "quality-time",
        icon: {
          icon: Clock,
          className: "bg-green-500/10 text-green-500"
        }
      },
      { 
        text: "When someone gives me a meaningful gift", 
        language: "receiving-gifts",
        icon: {
          icon: Gift,
          className: "bg-purple-500/10 text-purple-500"
        }
      },
      { 
        text: "When someone expresses their feelings for me", 
        language: "words-of-affirmation",
        icon: {
          icon: MessageCircle,
          className: "bg-blue-500/10 text-blue-500"
        }
      },
      { 
        text: "When someone shows physical affection", 
        language: "physical-touch",
        icon: {
          icon: HandHeart,
          className: "bg-pink-500/10 text-pink-500"
        }
      }
    ]
  },
  {
    id: 5,
    text: "What's most important to you in a relationship?",
    scenario: "When thinking about your ideal relationship, which of these aspects matters most to you?",
    options: [
      { 
        text: "Deep conversations and shared experiences", 
        language: "quality-time",
        icon: {
          icon: Clock,
          className: "bg-green-500/10 text-green-500"
        }
      },
      { 
        text: "Physical intimacy and closeness", 
        language: "physical-touch",
        icon: {
          icon: HandHeart,
          className: "bg-pink-500/10 text-pink-500"
        }
      },
      { 
        text: "Verbal expressions of love and appreciation", 
        language: "words-of-affirmation",
        icon: {
          icon: MessageCircle,
          className: "bg-blue-500/10 text-blue-500"
        }
      },
      { 
        text: "Thoughtful gestures and gifts", 
        language: "receiving-gifts",
        icon: {
          icon: Gift,
          className: "bg-purple-500/10 text-purple-500"
        }
      },
      { 
        text: "Support and help with daily tasks", 
        language: "acts-of-service",
        icon: {
          icon: Heart,
          className: "bg-red-500/10 text-red-500"
        }
      }
    ]
  }
]

export interface LoveLanguageResult {
  language: LoveLanguage;
  score: number;
  percentage: number;
}

export const useLoveLanguageTest = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<LoveLanguage[]>([])
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState<LoveLanguageResult[]>([])
  const [isCalculating, setIsCalculating] = useState(false)
  const [primaryLanguage, setPrimaryLanguage] = useState<LoveLanguage | null>(null)

  const progress = ((currentQuestion + 1) / questions.length) * 100

  const handleAnswer = (language: LoveLanguage) => {
    const newAnswers = [...answers]
    newAnswers[currentQuestion] = language
    setAnswers(newAnswers)

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
    }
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

  const calculateResult = () => {
    setIsCalculating(true)
    
    // Count occurrences of each language
    const languageCounts = answers.reduce((acc, language) => {
      acc[language] = (acc[language] || 0) + 1
      return acc
    }, {} as Record<LoveLanguage, number>)

    // Calculate percentages
    const totalAnswers = answers.length
    const results = Object.entries(languageCounts).map(([language, count]) => ({
      language: language as LoveLanguage,
      score: count,
      percentage: Math.round((count / totalAnswers) * 100)
    }))

    // Sort by percentage
    results.sort((a, b) => b.percentage - a.percentage)
    
    setResult(results)
    setPrimaryLanguage(results[0].language)
    setShowResult(true)
    setIsCalculating(false)
  }

  const handleSubmit = () => {
    if (answers.length === questions.length) {
      calculateResult()
    }
  }

  const resetTest = () => {
    setCurrentQuestion(0)
    setAnswers([])
    setShowResult(false)
    setResult([])
    setIsCalculating(false)
    setPrimaryLanguage(null)
  }

  return {
    currentQuestion,
    questions,
    answers,
    showResult,
    result,
    isCalculating,
    primaryLanguage,
    progress,
    handleAnswer,
    handlePrevious,
    handleNext,
    handleSubmit,
    resetTest
  }
}

export default useLoveLanguageTest 