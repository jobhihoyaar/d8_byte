"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Heart, ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useLoveLanguageTest } from "@/hooks/useLoveLanguageTest"

export type LoveLanguage = 
  | "physical-touch"
  | "words-of-affirmation"
  | "receiving-gifts"
  | "quality-time"
  | "acts-of-service";

interface LoveLanguageTestProps {
  onClose: () => void;
  onResult: (result: LoveLanguage) => void;
}

const LoadingState = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
  </div>
)

const ErrorState = () => (
  <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
    <h3 className="text-xl font-semibold text-red-500 mb-2">Oops!</h3>
    <p className="text-gray-600">Something went wrong loading the Love Language test.</p>
    <p className="text-gray-600">Please try refreshing the page.</p>
  </div>
)

const LoveLanguageTest: React.FC<LoveLanguageTestProps> = ({ onClose, onResult }) => {
  const {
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
  } = useLoveLanguageTest()

  const [selectedOption, setSelectedOption] = useState<LoveLanguage | null>(null)


  // Update parent component when primary language changes
  useEffect(() => {
    if (primaryLanguage) {
      onResult(primaryLanguage)
    }
  }, [primaryLanguage, onResult])

  // Handle option selection with animation delay
  const handleOptionSelect = (language: LoveLanguage) => {
    setSelectedOption(language)
    
    // Add a slight delay before moving to next question
    setTimeout(() => {
      handleAnswer(language)
      setSelectedOption(null)
    }, 500)
  }

  // Handle loading and error states
  if (!questions || questions.length === 0) {
    return <ErrorState />
  }

  const currentQuestionData = questions[currentQuestion]
  if (!currentQuestionData) {
    return <ErrorState />
  }

  const handleResult = () => {
    if (primaryLanguage) {
      onResult(primaryLanguage)
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-2xl mx-auto p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full rounded-2xl bg-gradient-to-b from-[#1A2333] to-[#0F1623] border border-white/10 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="sticky top-0 z-20 bg-gradient-to-b from-[#1A2333] to-[#1A2333]/95 backdrop-blur-sm border-b border-white/5">
            <div className="flex items-center justify-between p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-[#FE3E00]/10">
                  <Heart className="w-6 h-6 text-[#FE3E00]" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-white">Love Language Test</h2>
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
            
            {!showResult && (
              <div className="px-6 pb-4">
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-[#FE3E00]"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="max-h-[calc(85vh-12rem)] overflow-y-auto custom-scrollbar">
            <div className="p-6">
              {!showResult ? (
                <div className="space-y-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentQuestion}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <div className="space-y-3">
                        <h3 className="text-xl text-white font-medium leading-relaxed">{currentQuestionData.text}</h3>
                        <p className="text-gray-400 text-lg leading-relaxed">{currentQuestionData.scenario}</p>
                      </div>

                      <div className="grid gap-3">
                        {currentQuestionData.options.map((option) => {
                          const Icon = option.icon.icon;
                          const isSelected = selectedOption === option.language || answers[currentQuestion] === option.language;
                          
                          return (
                            <motion.button
                              key={option.language}
                              whileHover={{ scale: 1.01 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => handleOptionSelect(option.language)}
                              className={`flex items-center gap-4 p-4 rounded-lg border text-left transition-all duration-300 ${
                                isSelected
                                  ? "border-[#FE3E00] bg-gradient-to-r from-[#FE3E00]/20 to-[#FE3E00]/10 text-white shadow-lg shadow-[#FE3E00]/20"
                                  : "border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:text-white hover:bg-white/10"
                              }`}
                            >
                              <motion.div 
                                className={`flex items-center justify-center w-12 h-12 rounded-full ${
                                  isSelected ? 'bg-[#FE3E00]/20' : 'bg-white/5'
                                }`}
                                animate={{
                                  scale: isSelected ? 1.1 : 1,
                                  backgroundColor: isSelected ? 'rgba(254, 62, 0, 0.2)' : 'rgba(255, 255, 255, 0.05)'
                                }}
                              >
                                <Icon className={`w-6 h-6 ${isSelected ? 'text-[#FE3E00]' : 'text-gray-400'}`} />
                              </motion.div>
                              <p className="flex-1 text-lg">{option.text}</p>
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
                <div className="space-y-8">
                  <div className="text-center space-y-4">
                    <h3 className="text-3xl font-bold text-white">Your Love Language Profile</h3>
                    {result && result.length > 0 && (
                      <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FE3E00]/20 border border-[#FE3E00]/30">
                        <span className="text-2xl font-bold text-[#FE3E00] capitalize">
                          {result[0].language.replace('-', ' ')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-3 max-h-[30vh] overflow-y-auto custom-scrollbar pr-2">
                    {result && result.length > 0 && result.map((lang) => {
                      const Icon = questions[0].options.find(opt => opt.language === lang.language)?.icon.icon || Heart;
                      return (
                        <div key={lang.language} className="bg-white/5 p-4 rounded-lg space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`p-2.5 rounded-full bg-[#FE3E00]/10`}>
                                <Icon className="w-5 h-5 text-[#FE3E00]" />
                              </div>
                              <span className="text-white text-lg capitalize font-medium">
                                {lang.language.replace('-', ' ')}
                              </span>
                            </div>
                            <span className="text-[#FE3E00] text-xl font-semibold">
                              {lang.percentage}%
                            </span>
                          </div>
                          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${lang.percentage}%` }}
                              className="h-full bg-[#FE3E00]"
                              transition={{ duration: 0.5, delay: 0.2 }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xl font-medium text-white">What This Means</h4>
                    <div className="bg-white/5 p-5 rounded-lg text-gray-300 leading-relaxed">
                      {result && result.length > 0 && (
                        <>
                          <p className="text-lg">Your primary love language of <span className="text-[#FE3E00] capitalize">{result[0].language.replace('-', ' ')}</span> at {result[0].percentage}% indicates this is your strongest way of expressing and receiving love. Here's what you can do with this insight:</p>
                          <ul className="mt-4 space-y-2.5">
                            <li className="flex items-center gap-2.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#FE3E00]" />
                              Share your love language preferences with your partner
                            </li>
                            <li className="flex items-center gap-2.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#FE3E00]" />
                              Learn to recognize how others express their love
                            </li>
                            <li className="flex items-center gap-2.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#FE3E00]" />
                              Practice expressing love in ways meaningful to others
                            </li>
                            <li className="flex items-center gap-2.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#FE3E00]" />
                              Build stronger connections through better understanding
                            </li>
                          </ul>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          {!showResult && (
            <div className="sticky bottom-0 z-20 bg-gradient-to-t from-[#0F1623] to-[#0F1623]/95 backdrop-blur-sm border-t border-white/5">
              <div className="flex items-center justify-between p-6">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors text-lg"
                >
                  Cancel
                </button>
                <div className="flex gap-3">
                  {currentQuestion > 0 && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handlePrevious}
                      className="px-5 py-2.5 border border-[#FE3E00]/20 text-[#FE3E00] rounded-lg hover:bg-[#FE3E00]/10 transition-all duration-200 text-lg font-medium"
                    >
                      Previous
                    </motion.button>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={currentQuestion === questions.length - 1 ? handleSubmit : handleNext}
                    disabled={!answers[currentQuestion]}
                    className={`px-8 py-2.5 rounded-lg transition-all duration-200 text-lg font-medium ${
                      !answers[currentQuestion]
                        ? "bg-[#FE3E00]/50 text-white/50 cursor-not-allowed"
                        : "bg-[#FE3E00] text-white hover:shadow-lg hover:shadow-[#FE3E00]/20"
                    }`}
                  >
                    {currentQuestion === questions.length - 1 ? "See Results" : "Next"}
                  </motion.button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default LoveLanguageTest