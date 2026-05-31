"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Brain, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useMBTITest } from "@/hooks/useMBTITest"
import type { MBTIType } from "@/types/mbti"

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

interface PersonalityDescription {
  title: string;
  description: string;
  strengths: string[];
  weaknesses: string[];
  careers: string[];
  relationships: string[];
}

interface MBTITestProps {
  onClose: () => void;
  onResult: (result: MBTIType) => void;
}

const MBTITest: React.FC<MBTITestProps> = ({ onClose, onResult }) => {
  const {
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
  } = useMBTITest()

  const [selectedOption, setSelectedOption] = useState<number | null>(null)

  // Update parent component when result changes
  React.useEffect(() => {
    if (result && showResult) {
      onResult(result)
    }
  }, [result, showResult, onResult])

  // Handle option selection with animation delay
  const handleOptionSelect = (index: number) => {
    setSelectedOption(index)
    
    // Add a slight delay before moving to next question
    setTimeout(() => {
      handleAnswer(index)
      setSelectedOption(null)
      
      // Auto advance after selection if not on last question
      if (currentQuestion < questions.length - 1) {
        handleNext()
      }
    }, 500)
  }

  console.log("Loading:- ", loading)
  if(!loading){
    console.log({questions})
  }
  if(loading) {
    return <></>
  }


  const progress = ((currentQuestion + 1) / (questions.length)) * 100



  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full h-full md:h-auto max-w-3xl mx-auto my-4 md:my-8 p-4">
          <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full rounded-2xl bg-gradient-to-b from-[#1A2333] to-[#0F1623] border border-white/10 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-[#FE3E00]/10">
                <Brain className="w-6 h-6 text-[#FE3E00]" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">MBTI Test</h2>
                {!showResult && (
                  <p className="text-sm text-gray-400">Question {currentQuestion + 1} of {questions.length}</p>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
                </div>

          {/* Content */}
          <div className="max-h-[calc(100vh-16rem)] md:max-h-[600px] overflow-y-auto">
            <div className="p-6">
              {!showResult ? (
                <div className="space-y-8">
                  <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                      className="h-full bg-[#FE3E00]"
                    initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
              </div>

                  <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                      <div className="space-y-4">
                        <h3 className="text-lg text-white font-medium">{questions[currentQuestion].text}</h3>
                        <p className="text-gray-400">{questions[currentQuestion].options[0].description}</p>
                      </div>

                <div className="grid gap-4">
                        {questions && questions[currentQuestion] && questions[currentQuestion].options.map((option, index) => {
                          const isSelected = selectedOption === index || answers[currentQuestion] === index;
                          
                          return (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                              onClick={() => handleOptionSelect(index)}
                              className={`flex items-center gap-4 p-4 rounded-lg border text-left transition-all duration-300 ${
                                isSelected
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FE3E00]/10 text-white shadow-lg shadow-[#FE3E00]/20"
                                  : "border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:text-white"
                              }`}
                            >
                              <motion.div 
                                className={`flex items-center justify-center w-10 h-10 rounded-full ${
                                  isSelected ? 'bg-[#FE3E00]/20' : 'bg-white/5'
                                }`}
                                animate={{
                                  scale: isSelected ? 1.1 : 1,
                                  backgroundColor: isSelected ? 'rgba(254, 62, 0, 0.2)' : 'rgba(255, 255, 255, 0.05)'
                                }}
                              >
                                <span className="text-sm font-medium">
                                  {String.fromCharCode(65 + index)}
                                </span>
                              </motion.div>
                              <div className="flex-1">
                                <p>{option.text}</p>
                              </div>
                              {isSelected && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="w-2 h-2 rounded-full bg-[#FE3E00]"
                                />
                              )}
                    </motion.button>
                          );
                        })}
                </div>
              </motion.div>
                  </AnimatePresence>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="text-center space-y-2">
                    <h3 className="text-2xl font-bold text-white">Your MBTI Type:</h3>
                    {result && (
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FE3E00]/20 border border-[#FE3E00]/30">
                        <span className="text-2xl font-bold text-[#FE3E00]">{result}</span>
                      </div>
                    )}
                  </div>

                  {result && personalityDescriptions && personalityDescriptions[result] && (
                    <div className="grid gap-6">
                      <div className="space-y-4 bg-white/5 rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-white">Personality Overview</h4>
                        <p className="text-gray-300 leading-relaxed">
                          {personalityDescriptions[result].description}
                        </p>
                      </div>

                      <div className="space-y-4 bg-white/5 rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-white">Key Traits</h4>
                        <ul className="grid gap-2">
                          {personalityDescriptions[result].strengths?.map((trait: string, index: number) => (
                            <li key={index} className="flex items-start gap-2 text-gray-300">
                              <div className="w-1.5 h-1.5 mt-2 rounded-full bg-[#FE3E00]" />
                              <span>{trait}</span>
                            </li>
                      ))}
                    </ul>
                  </div>

                      <div className="space-y-4 bg-white/5 rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-white">Relationship Approach</h4>
                        <p className="text-gray-300 leading-relaxed">
                          {personalityDescriptions[result].relationships[0]}
                        </p>
                  </div>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          onResult(null as any);
                          resetTest();
                        }}
                        className="w-full mt-4 px-6 py-3 bg-[#FE3E00] text-white rounded-lg hover:shadow-lg hover:shadow-[#FE3E00]/20 transition-all duration-200 flex items-center justify-center gap-2"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                          <path d="M3 3v5h5"/>
                        </svg>
                        Retake Test
                      </motion.button>
                    </div>
                  )}
                </div>
              )}
                  </div>
                </div>

          {/* Footer */}
          {!showResult && (
            <div className="flex items-center justify-between p-6 border-t border-white/5 bg-black/20">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <div className="flex gap-3">
                {currentQuestion > 0 && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handlePrevious}
                    className="px-4 py-2 text-[#FE3E00] hover:text-white transition-colors"
                  >
                    Previous
                  </motion.button>
                )}
                {answers[currentQuestion] !== undefined && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={currentQuestion === questions.length - 1 ? handleSubmit : handleNext}
                    className="px-6 py-2 bg-[#FE3E00] text-white rounded-lg hover:bg-[#FE3E00]/90 transition-colors"
                  >
                    {currentQuestion === questions.length - 1 ? "See Results" : "Next"}
                  </motion.button>
                )}
              </div>
            </div>
          )}
          </motion.div>
      </div>
    </div>
  )
}

export default MBTITest

