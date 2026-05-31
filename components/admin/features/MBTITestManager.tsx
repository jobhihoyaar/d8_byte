'use client'

import { useState, useEffect } from 'react'
import { firestore } from '@/lib/firebaseConfig'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Pencil, Trash2, Plus, Brain, Save, X } from 'lucide-react'

interface MBTIOption {
  text: string
  value: 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P'
  description: string
}

interface MBTIQuestion {
  id: number
  text: string
  category: string
  options: MBTIOption[]
}

export default function MBTITestManager() {
  const [questions, setQuestions] = useState<MBTIQuestion[]>([])
  const [question, setQuestion] = useState('')
  const [category, setCategory] = useState<string>('E/I')
  const [options, setOptions] = useState<MBTIOption[]>([
    { text: '', value: 'E', description: '' },
    { text: '', value: 'I', description: '' }
  ])
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editQuestion, setEditQuestion] = useState('')
  const [editCategory, setEditCategory] = useState<string>('E/I')
  const [editOptions, setEditOptions] = useState<MBTIOption[]>([])

  useEffect(() => {
    fetchQuestions()
  }, [])

  const fetchQuestions = async () => {
    try {
      const docRef = doc(firestore, 'settings', 'mbtiQuestions')
      const docSnap = await getDoc(docRef)

      if (docSnap.exists()) {
        const data = docSnap.data()
        setQuestions(data.questions || [])
      }
    } catch (error) {
      console.error('Error fetching questions:', error)
    }
  }

  const saveQuestions = async (updatedQuestions: MBTIQuestion[]) => {
    try {
      const docRef = doc(firestore, 'settings', 'mbtiQuestions')
      await setDoc(docRef, {
        questions: updatedQuestions
      })
      setQuestions(updatedQuestions)
    } catch (error) {
      console.error('Error saving questions:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim() || options.some(opt => !opt.text.trim() || !opt.description.trim())) return

    setLoading(true)
    try {
      const newId = questions.length > 0 ? Math.max(...questions.map(q => q.id)) + 1 : 1
      const newQuestion: MBTIQuestion = {
        id: newId,
        text: question,
        category,
        options
      }

      const updatedQuestions = [...questions, newQuestion]
      await saveQuestions(updatedQuestions)

      // Reset form
      setQuestion('')
      setCategory('E/I')
      setOptions([
        { text: '', value: 'E', description: '' },
        { text: '', value: 'I', description: '' }
      ])
    } catch (error) {
      console.error('Error creating MBTI question:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editQuestion.trim() || editOptions.some(opt => !opt.text.trim() || !opt.description.trim())) return
    if (editingId === null) return

    setLoading(true)
    try {
      const updatedQuestions = [...questions]
      const index = updatedQuestions.findIndex(q => q.id === editingId)
      if (index !== -1) {
        updatedQuestions[index] = {
          id: editingId,
          text: editQuestion,
          category: editCategory,
          options: editOptions
        }
      }

      await saveQuestions(updatedQuestions)
      setEditingId(null)
    } catch (error) {
      console.error('Error updating MBTI question:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteQuestion = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return

    try {
      const updatedQuestions = questions.filter(q => q.id !== id)
      await saveQuestions(updatedQuestions)
    } catch (error) {
      console.error('Error deleting question:', error)
    }
  }

  const handleEdit = (mbtiQuestion: MBTIQuestion) => {
    setEditingId(mbtiQuestion.id)
    setEditQuestion(mbtiQuestion.text)
    setEditCategory(mbtiQuestion.category)
    setEditOptions(mbtiQuestion.options)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditQuestion('')
    setEditCategory('E/I')
    setEditOptions([])
  }

  const updateOption = (index: number, field: keyof MBTIOption, value: string) => {
    const newOptions = [...options]
    if (field === 'text' || field === 'description') {
      newOptions[index][field] = value
    } else if (field === 'value') {
      newOptions[index].value = value as MBTIOption['value']
    }
    setOptions(newOptions)
  }

  const updateEditOption = (index: number, field: keyof MBTIOption, value: string) => {
    const newOptions = [...editOptions]
    if (field === 'text' || field === 'description') {
      newOptions[index][field] = value
    } else if (field === 'value') {
      newOptions[index].value = value as MBTIOption['value']
    }
    setEditOptions(newOptions)
  }

  const getOptionValues = (category: string): MBTIOption['value'][] => {
    switch (category) {
      case 'E/I': return ['E', 'I']
      case 'S/N': return ['S', 'N']
      case 'T/F': return ['T', 'F']
      case 'J/P': return ['J', 'P']
      default: return ['E', 'I']
    }
  }

  useEffect(() => {
    // Update option values when category changes
    const values = getOptionValues(category)
    setOptions(options.map((opt, i) => ({
      ...opt,
      value: values[i]
    })))
  }, [category])

  useEffect(() => {
    // Update edit option values when edit category changes
    const values = getOptionValues(editCategory)
    setEditOptions(editOptions.map((opt, i) => ({
      ...opt,
      value: values[i]
    })))
  }, [editCategory])

  return (
      <div className="space-y-8">
        {/* Create New Question Form */}
        <form onSubmit={handleSubmit} className="p-6 rounded-lg bg-black/20 border border-white/10">
          <h2 className="text-xl font-semibold mb-4 text-white">
            Create New MBTI Question
          </h2>
          <div className="space-y-4">
            <Textarea
                placeholder="Question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                required
                className="bg-white/5 border-white/10 text-white min-h-[100px]"
            />

            <Select value={category} onValueChange={(value: string) => setCategory(value)}>
              <SelectTrigger className="bg-white/5 border-white/10 text-white">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="E/I">Extraversion vs. Introversion</SelectItem>
                <SelectItem value="S/N">Sensing vs. Intuition</SelectItem>
                <SelectItem value="T/F">Thinking vs. Feeling</SelectItem>
                <SelectItem value="J/P">Judging vs. Perceiving</SelectItem>
              </SelectContent>
            </Select>

            <div className="space-y-4">
              <h3 className="text-sm font-medium text-white/60">Options</h3>
              {options.map((option, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex gap-4">
                      <Input
                          placeholder={`Option ${index + 1} text`}
                          value={option.text}
                          onChange={(e) => updateOption(index, 'text', e.target.value)}
                          required
                          className="bg-white/5 border-white/10 text-white flex-grow"
                      />
                      <div className="w-24 flex items-center justify-center rounded bg-white/5 border border-white/10 text-white">
                        {option.value}
                      </div>
                    </div>
                    <Textarea
                        placeholder={`Description for option ${index + 1}`}
                        value={option.description}
                        onChange={(e) => updateOption(index, 'description', e.target.value)}
                        required
                        className="bg-white/5 border-white/10 text-white min-h-[60px]"
                    />
                  </div>
              ))}
            </div>

            <Button type="submit" disabled={loading} className="bg-[#fe3e00] hover:bg-[#fe3e00]/90">
              <Plus className="w-4 h-4 mr-2" />
              {loading ? 'Creating...' : 'Create Question'}
            </Button>
          </div>
        </form>

        {/* Questions List */}
        <div className="space-y-4">
          {questions.map((mbtiQuestion) => (
              <div key={mbtiQuestion.id} className="p-6 rounded-lg bg-black/20 border border-white/10 hover:bg-black/30 transition-colors">
                {editingId === mbtiQuestion.id ? (
                    /* Inline Edit Form */
                    <form onSubmit={handleEditSubmit} className="space-y-4">
                      <div className="flex items-center gap-2 mb-4">
                        <Brain className="w-5 h-5 text-[#fe3e00]" />
                        <h3 className="text-lg font-semibold text-white">Edit Question</h3>
                      </div>

                      <Textarea
                          placeholder="Question"
                          value={editQuestion}
                          onChange={(e) => setEditQuestion(e.target.value)}
                          required
                          className="bg-white/5 border-white/10 text-white min-h-[100px]"
                      />

                      <Select value={editCategory} onValueChange={(value: string) => setEditCategory(value)}>
                        <SelectTrigger className="bg-white/5 border-white/10 text-white">
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="E/I">Extraversion vs. Introversion</SelectItem>
                          <SelectItem value="S/N">Sensing vs. Intuition</SelectItem>
                          <SelectItem value="T/F">Thinking vs. Feeling</SelectItem>
                          <SelectItem value="J/P">Judging vs. Perceiving</SelectItem>
                        </SelectContent>
                      </Select>

                      <div className="space-y-4">
                        <h3 className="text-sm font-medium text-white/60">Options</h3>
                        {editOptions.map((option, index) => (
                            <div key={index} className="space-y-2">
                              <div className="flex gap-4">
                                <Input
                                    placeholder={`Option ${index + 1} text`}
                                    value={option.text}
                                    onChange={(e) => updateEditOption(index, 'text', e.target.value)}
                                    required
                                    className="bg-white/5 border-white/10 text-white flex-grow"
                                />
                                <div className="w-24 flex items-center justify-center rounded bg-white/5 border border-white/10 text-white">
                                  {option.value}
                                </div>
                              </div>
                              <Textarea
                                  placeholder={`Description for option ${index + 1}`}
                                  value={option.description}
                                  onChange={(e) => updateEditOption(index, 'description', e.target.value)}
                                  required
                                  className="bg-white/5 border-white/10 text-white min-h-[60px]"
                              />
                            </div>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <Button type="submit" disabled={loading} className="bg-[#fe3e00] hover:bg-[#fe3e00]/90">
                          <Save className="w-4 h-4 mr-2" />
                          {loading ? 'Saving...' : 'Save Changes'}
                        </Button>
                        <Button type="button" variant="outline" onClick={cancelEdit}>
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </Button>
                      </div>
                    </form>
                ) : (
                    /* Display Question */
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <Brain className="w-5 h-5 text-[#fe3e00]" />
                          <h3 className="text-lg font-semibold text-white">{mbtiQuestion.text}</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(mbtiQuestion)}
                              className="hover:bg-white/5"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteQuestion(mbtiQuestion.id)}
                              className="hover:bg-red-500/10 text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        {mbtiQuestion.options.map((option, index) => (
                            <div
                                key={index}
                                className="p-3 rounded bg-white/5 border border-white/10"
                            >
                              <div className="flex items-start justify-between mb-2">
                                <span className="text-white font-medium">{option.text}</span>
                                <span className="text-[#fe3e00] font-medium">{option.value}</span>
                              </div>
                              <p className="text-white/70 text-sm">{option.description}</p>
                            </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-sm text-white/60">ID:</span>
                        <span className="text-sm text-white">{mbtiQuestion.id}</span>
                        <span className="text-sm text-white/60">•</span>
                        <span className="text-sm text-white/60">Category:</span>
                        <span className="text-sm text-white">{mbtiQuestion.category}</span>
                      </div>
                    </div>
                )}
              </div>
          ))}
          {questions.length === 0 && (
              <div className="text-center py-12 text-white/40">
                No MBTI questions yet. Create one to get started.
              </div>
          )}
        </div>
      </div>
  )
}
