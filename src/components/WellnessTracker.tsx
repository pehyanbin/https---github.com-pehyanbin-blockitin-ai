import React, { useState } from 'react'
import { Smile, Frown, Meh, Moon, Activity, Brain, Calendar, Heart, Droplets, Zap, Target, TrendingUp, Plus, X, Save, BarChart3, Clock, Award, AlertCircle } from 'lucide-react'

interface MoodEntry {
  date: string
  mood: string
  sleep: number
  stress: number
  water: number
  exercise: number
  notes: string
}

interface Goal {
  id: string
  title: string
  target: number
  current: number
  unit: string
  category: 'sleep' | 'water' | 'exercise' | 'meditation'
  deadline: string
}

const WellnessTracker: React.FC = () => {
  const [sleepHours, setSleepHours] = useState<number | ''>('')
  const [stressLevel, setStressLevel] = useState<number | ''>('')
  const [waterIntake, setWaterIntake] = useState<number | ''>('')
  const [exerciseMinutes, setExerciseMinutes] = useState<number | ''>('')
  const [meditationMinutes, setMeditationMinutes] = useState<number | ''>('')
  const [notes, setNotes] = useState('')
  const [selectedMood, setSelectedMood] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [showGoalModal, setShowGoalModal] = useState(false)
  const [showInsightsModal, setShowInsightsModal] = useState(false)
  const [showHistoryModal, setShowHistoryModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'monthly'>('daily')
  
  const [entries, setEntries] = useState<MoodEntry[]>([
    { date: '2024-01-15', mood: 'great', sleep: 8, stress: 2, water: 8, exercise: 45, notes: 'Great workout session!' },
    { date: '2024-01-14', mood: 'good', sleep: 7, stress: 3, water: 6, exercise: 30, notes: 'Productive day at work' },
    { date: '2024-01-13', mood: 'okay', sleep: 6, stress: 5, water: 5, exercise: 0, notes: 'Stressful deadline' },
    { date: '2024-01-12', mood: 'good', sleep: 7.5, stress: 3, water: 7, exercise: 60, notes: 'Morning yoga session' },
    { date: '2024-01-11', mood: 'great', sleep: 8, stress: 2, water: 9, exercise: 40, notes: 'Perfect balance day' },
    { date: '2024-01-10', mood: 'great', sleep: 9, stress: 1, water: 8, exercise: 30, notes: 'Weekend relaxation' },
    { date: '2024-01-09', mood: 'good', sleep: 8, stress: 2, water: 7, exercise: 45, notes: 'Good energy levels' },
  ])

  const [goals, setGoals] = useState<Goal[]>([
    { id: '1', title: 'Daily Sleep Goal', target: 8, current: 7.5, unit: 'hours', category: 'sleep', deadline: '2024-02-01' },
    { id: '2', title: 'Water Intake Goal', target: 8, current: 6.5, unit: 'glasses', category: 'water', deadline: '2024-02-01' },
    { id: '3', title: 'Weekly Exercise', target: 300, current: 180, unit: 'minutes', category: 'exercise', deadline: '2024-01-21' },
    { id: '4', title: 'Daily Meditation', target: 20, current: 12, unit: 'minutes', category: 'meditation', deadline: '2024-02-01' },
  ])

  const [newGoal, setNewGoal] = useState({
    title: '',
    target: '',
    unit: '',
    category: 'sleep' as Goal['category'],
    deadline: ''
  })
  
  const moods = [
    { id: 'great', icon: Smile, label: 'Great', color: 'text-green-500', bgColor: 'bg-green-500' },
    { id: 'good', icon: Smile, label: 'Good', color: 'text-blue-500', bgColor: 'bg-blue-500' },
    { id: 'okay', icon: Meh, label: 'Okay', color: 'text-yellow-500', bgColor: 'bg-yellow-500' },
    { id: 'bad', icon: Frown, label: 'Bad', color: 'text-red-500', bgColor: 'bg-red-500' },
  ]

  const getMoodColor = (mood: string) => {
    const moodObj = moods.find(m => m.id === mood)
    return moodObj?.bgColor || 'bg-gray-300'
  }

  const calculateAverages = () => {
    const recentEntries = entries.slice(0, 7)
    const avgSleep = recentEntries.reduce((sum, entry) => sum + entry.sleep, 0) / recentEntries.length
    const avgStress = recentEntries.reduce((sum, entry) => sum + entry.stress, 0) / recentEntries.length
    const avgWater = recentEntries.reduce((sum, entry) => sum + entry.water, 0) / recentEntries.length
    const avgExercise = recentEntries.reduce((sum, entry) => sum + entry.exercise, 0) / recentEntries.length
    
    return { avgSleep, avgStress, avgWater, avgExercise }
  }

  const getWellnessScore = () => {
    const { avgSleep, avgStress, avgWater, avgExercise } = calculateAverages()
    const sleepScore = Math.min((avgSleep / 8) * 25, 25)
    const stressScore = Math.max(25 - (avgStress / 10) * 25, 0)
    const waterScore = Math.min((avgWater / 8) * 25, 25)
    const exerciseScore = Math.min((avgExercise / 30) * 25, 25)
    
    return Math.round(sleepScore + stressScore + waterScore + exerciseScore)
  }

  const handleSaveEntry = () => {
    if (!selectedMood) {
      alert('Please select your mood for today.')
      return
    }

    const newEntry: MoodEntry = {
      date: selectedDate,
      mood: selectedMood,
      sleep: Number(sleepHours) || 0,
      stress: Number(stressLevel) || 0,
      water: Number(waterIntake) || 0,
      exercise: Number(exerciseMinutes) || 0,
      notes: notes
    }

    setEntries(prev => {
      const filtered = prev.filter(entry => entry.date !== selectedDate)
      return [newEntry, ...filtered].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    })

    // Reset form
    setSelectedMood(null)
    setSleepHours('')
    setStressLevel('')
    setWaterIntake('')
    setExerciseMinutes('')
    setMeditationMinutes('')
    setNotes('')
    
    alert('Entry saved successfully!')
  }

  const handleAddGoal = () => {
    if (!newGoal.title || !newGoal.target || !newGoal.deadline) {
      alert('Please fill in all required fields.')
      return
    }

    const goal: Goal = {
      id: Date.now().toString(),
      title: newGoal.title,
      target: Number(newGoal.target),
      current: 0,
      unit: newGoal.unit,
      category: newGoal.category,
      deadline: newGoal.deadline
    }

    setGoals(prev => [...prev, goal])
    setNewGoal({ title: '', target: '', unit: '', category: 'sleep', deadline: '' })
    setShowGoalModal(false)
    alert('Goal added successfully!')
  }

  const updateGoalProgress = (goalId: string, progress: number) => {
    setGoals(prev => prev.map(goal => 
      goal.id === goalId ? { ...goal, current: Math.min(progress, goal.target) } : goal
    ))
  }

  const deleteGoal = (goalId: string) => {
    setGoals(prev => prev.filter(goal => goal.id !== goalId))
  }

  const getStreakCount = () => {
    let streak = 0
    const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    
    for (let i = 0; i < sortedEntries.length; i++) {
      const entry = sortedEntries[i]
      if (entry.mood === 'great' || entry.mood === 'good') {
        streak++
      } else {
        break
      }
    }
    return streak
  }

  const { avgSleep, avgStress, avgWater, avgExercise } = calculateAverages()
  const wellnessScore = getWellnessScore()
  const streak = getStreakCount()

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Wellness Tracker</h2>
          <p className="text-gray-600 mt-1">Monitor your mental health and well-being</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowHistoryModal(true)}
            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>History</span>
          </button>
          <button
            onClick={() => setShowInsightsModal(true)}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2">
            <BarChart3 className="w-5 h-5" />
            <span>Insights</span>
          </button>
        </div>
      </div>

      {/* Wellness Score & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/80">Wellness Score</span>
            <TrendingUp className="w-5 h-5" />
          </div>
          <p className="text-3xl font-bold">{wellnessScore}%</p>
          <p className="text-white/80 text-sm">
            {wellnessScore >= 80 ? 'Excellent' : wellnessScore >= 60 ? 'Good' : 'Needs Attention'}
          </p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-700 font-medium">Current Streak</span>
            <Award className="w-5 h-5 text-yellow-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{streak} days</p>
          <p className="text-gray-500 text-sm">Good mood streak</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-700 font-medium">Avg Sleep</span>
            <Moon className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{avgSleep.toFixed(1)}h</p>
          <p className="text-gray-500 text-sm">Last 7 days</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-700 font-medium">Stress Level</span>
            <Brain className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{avgStress.toFixed(1)}/10</p>
          <p className="text-gray-500 text-sm">
            {avgStress <= 3 ? 'Low' : avgStress <= 6 ? 'Moderate' : 'High'}
          </p>
        </div>
      </div>

      {/* Today's Check-in */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Daily Check-in</h3>
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
          />
        </div>
        
        {/* Mood Selection */}
        <div className="mb-6">
          <h4 className="text-md font-medium text-gray-800 mb-3">How are you feeling?</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {moods.map((mood) => {
              const Icon = mood.icon
              return (
                <button
                  key={mood.id}
                  onClick={() => setSelectedMood(mood.id)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedMood === mood.id 
                      ? 'border-indigo-500 bg-indigo-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Icon className={`w-12 h-12 mx-auto mb-2 ${mood.color}`} />
                  <p className="text-sm font-medium text-gray-700">{mood.label}</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Health Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Moon className="w-4 h-4 inline mr-1" />
              Sleep Hours
            </label>
            <input 
              type="number" 
              min="0" 
              max="24" 
              step="0.5"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Brain className="w-4 h-4 inline mr-1" />
              Stress Level (1-10)
            </label>
            <input 
              type="number" 
              min="1" 
              max="10"
              value={stressLevel}
              onChange={(e) => setStressLevel(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Droplets className="w-4 h-4 inline mr-1" />
              Water Intake (glasses)
            </label>
            <input 
              type="number" 
              min="0" 
              max="20"
              value={waterIntake}
              onChange={(e) => setWaterIntake(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Activity className="w-4 h-4 inline mr-1" />
              Exercise (minutes)
            </label>
            <input 
              type="number" 
              min="0" 
              max="300"
              value={exerciseMinutes}
              onChange={(e) => setExerciseMinutes(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How was your day? Any specific events affecting your mood?"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            rows={3}
          />
        </div>

        <button
          onClick={handleSaveEntry}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center space-x-2">
          <Save className="w-5 h-5" />
          <span>Save Entry</span>
        </button>
      </div>

      {/* Goals Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Wellness Goals</h3>
          <button
            onClick={() => setShowGoalModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Add Goal</span>
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((goal) => {
            const progress = (goal.current / goal.target) * 100
            const isCompleted = goal.current >= goal.target
            
            return (
              <div key={goal.id} className="border border-gray-200 rounded-lg p-4 relative">
                <button
                  onClick={() => deleteGoal(goal.id)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-600 transition-colors">
                  <X className="w-4 h-4" />
                </button>
                
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{goal.title}</h4>
                  {isCompleted && <Award className="w-5 h-5 text-yellow-500" />}
                </div>
                
                <div className="mb-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>{goal.current} / {goal.target} {goal.unit}</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all ${
                        isCompleted ? 'bg-green-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Due: {goal.deadline}</span>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => updateGoalProgress(goal.id, goal.current + 1)}
                      className="text-green-600 hover:text-green-700 text-sm">
                      +1
                    </button>
                    <button
                      onClick={() => updateGoalProgress(goal.id, Math.max(0, goal.current - 1))}
                      className="text-red-600 hover:text-red-700 text-sm">
                      -1
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Weekly Overview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Overview</h3>
        
        <div className="grid grid-cols-7 gap-2 mb-6">
          {entries.slice(0, 7).reverse().map((entry, index) => (
            <div key={entry.date} className="text-center">
              <p className="text-sm text-gray-600 mb-2">
                {new Date(entry.date).toLocaleDateString('en-US', { weekday: 'short' })}
              </p>
              <div className={`w-12 h-12 rounded-full ${getMoodColor(entry.mood)} mx-auto mb-2 flex items-center justify-center`}>
                <span className="text-white text-xs font-bold">
                  {entry.mood === 'great' ? '😊' : entry.mood === 'good' ? '🙂' : entry.mood === 'okay' ? '😐' : '😔'}
                </span>
              </div>
              <p className="text-xs text-gray-500">{entry.sleep}h sleep</p>
              <p className="text-xs text-gray-500">{entry.water} glasses</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-green-700 font-medium">Avg Water</span>
              <Droplets className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-green-900">{avgWater.toFixed(1)}</p>
            <p className="text-green-700 text-sm">glasses/day</p>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-blue-700 font-medium">Avg Sleep</span>
              <Moon className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-blue-900">{avgSleep.toFixed(1)} hrs</p>
            <p className="text-blue-700 text-sm">per night</p>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-purple-700 font-medium">Avg Exercise</span>
              <Activity className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-purple-900">{avgExercise.toFixed(0)} min</p>
            <p className="text-purple-700 text-sm">per day</p>
          </div>
          
          <div className="bg-red-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-red-700 font-medium">Stress Level</span>
              <Brain className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-2xl font-bold text-red-900">{avgStress.toFixed(1)}/10</p>
            <p className="text-red-700 text-sm">
              {avgStress <= 3 ? 'Low' : avgStress <= 6 ? 'Moderate' : 'High'}
            </p>
          </div>
        </div>
      </div>

      {/* Add Goal Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Add New Goal</h3>
            
            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="Goal Title"
                value={newGoal.title}
                onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="number" 
                  placeholder="Target"
                  value={newGoal.target}
                  onChange={(e) => setNewGoal({...newGoal, target: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <input 
                  type="text" 
                  placeholder="Unit (e.g., hours, glasses)"
                  value={newGoal.unit}
                  onChange={(e) => setNewGoal({...newGoal, unit: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              
              <select 
                value={newGoal.category}
                onChange={(e) => setNewGoal({...newGoal, category: e.target.value as Goal['category']})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                <option value="sleep">Sleep</option>
                <option value="water">Water</option>
                <option value="exercise">Exercise</option>
                <option value="meditation">Meditation</option>
              </select>
              
              <input 
                type="date" 
                value={newGoal.deadline}
                onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button 
                onClick={() => setShowGoalModal(false)}
                className="px-4 py-2 text-gray-700 hover:text-gray-900"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddGoal}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Add Goal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Insights Modal */}
      {showInsightsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Wellness Insights</h3>
              <button onClick={() => setShowInsightsModal(false)}>
                <X className="w-6 h-6 text-gray-400 hover:text-gray-600" />
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-indigo-600" />
                  Overall Wellness Trend
                </h4>
                <p className="text-gray-700">
                  Your wellness score is <strong>{wellnessScore}%</strong>. 
                  {wellnessScore >= 80 ? ' Excellent work! Keep maintaining your healthy habits.' :
                   wellnessScore >= 60 ? ' Good progress! Focus on improving sleep and reducing stress.' :
                   ' There\'s room for improvement. Consider setting smaller, achievable goals.'}
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-2">Sleep Analysis</h5>
                  <p className="text-sm text-gray-600">
                    Average: {avgSleep.toFixed(1)} hours/night<br/>
                    {avgSleep >= 7 ? '✅ Good sleep duration' : '⚠️ Consider getting more sleep'}
                  </p>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-2">Stress Management</h5>
                  <p className="text-sm text-gray-600">
                    Average: {avgStress.toFixed(1)}/10<br/>
                    {avgStress <= 4 ? '✅ Well managed stress' : '⚠️ Consider stress reduction techniques'}
                  </p>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-2">Hydration</h5>
                  <p className="text-sm text-gray-600">
                    Average: {avgWater.toFixed(1)} glasses/day<br/>
                    {avgWater >= 8 ? '✅ Great hydration!' : '💧 Try to drink more water'}
                  </p>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-2">Physical Activity</h5>
                  <p className="text-sm text-gray-600">
                    Average: {avgExercise.toFixed(0)} minutes/day<br/>
                    {avgExercise >= 30 ? '✅ Meeting exercise goals' : '🏃‍♀️ Consider more physical activity'}
                  </p>
                </div>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h5 className="font-medium text-gray-900 mb-2 flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2 text-yellow-600" />
                  Recommendations
                </h5>
                <ul className="text-sm text-gray-700 space-y-1">
                  {avgSleep < 7 && <li>• Aim for 7-9 hours of sleep per night</li>}
                  {avgStress > 5 && <li>• Try meditation or deep breathing exercises</li>}
                  {avgWater < 8 && <li>• Increase water intake to 8+ glasses daily</li>}
                  {avgExercise < 30 && <li>• Add 30 minutes of physical activity daily</li>}
                  <li>• Maintain consistent daily check-ins for better tracking</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Wellness History</h3>
              <button onClick={() => setShowHistoryModal(false)}>
                <X className="w-6 h-6 text-gray-400 hover:text-gray-600" />
              </button>
            </div>
            
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.date} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full ${getMoodColor(entry.mood)} flex items-center justify-center`}>
                        <span className="text-white text-sm">
                          {entry.mood === 'great' ? '😊' : entry.mood === 'good' ? '🙂' : entry.mood === 'okay' ? '😐' : '😔'}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {new Date(entry.date).toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </h4>
                        <p className="text-sm text-gray-600 capitalize">{entry.mood} mood</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    <div className="text-center">
                      <Moon className="w-4 h-4 mx-auto mb-1 text-blue-500" />
                      <p className="text-sm font-medium">{entry.sleep}h</p>
                      <p className="text-xs text-gray-500">Sleep</p>
                    </div>
                    <div className="text-center">
                      <Brain className="w-4 h-4 mx-auto mb-1 text-red-500" />
                      <p className="text-sm font-medium">{entry.stress}/10</p>
                      <p className="text-xs text-gray-500">Stress</p>
                    </div>
                    <div className="text-center">
                      <Droplets className="w-4 h-4 mx-auto mb-1 text-blue-400" />
                      <p className="text-sm font-medium">{entry.water}</p>
                      <p className="text-xs text-gray-500">Water</p>
                    </div>
                    <div className="text-center">
                      <Activity className="w-4 h-4 mx-auto mb-1 text-green-500" />
                      <p className="text-sm font-medium">{entry.exercise}m</p>
                      <p className="text-xs text-gray-500">Exercise</p>
                    </div>
                  </div>
                  
                  {entry.notes && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm text-gray-700">{entry.notes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default WellnessTracker
