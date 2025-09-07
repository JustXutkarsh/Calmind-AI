import React, { useState, useEffect } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Heart, Target, Plus, Calendar, TrendingUp, Award, Edit3, Trash2 } from 'lucide-react';
import { format, subDays, startOfWeek, endOfWeek } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface WellnessProps {
  session: Session;
  userProfile: { name: string; location: string } | null;
}

interface MoodEntry {
  id: string;
  mood_score: number;
  mood_tags: string[];
  notes: string;
  date: string;
  created_at: string;
}

interface Goal {
  id: string;
  title: string;
  description: string;
  target_date: string;
  status: 'active' | 'completed' | 'paused';
  created_at: string;
}

const Wellness: React.FC<WellnessProps> = ({ session, userProfile }) => {
  const [activeTab, setActiveTab] = useState<'mood' | 'goals'>('mood');
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showMoodForm, setShowMoodForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const [moodForm, setMoodForm] = useState({
    mood_score: 5,
    mood_tags: [] as string[],
    notes: '',
    date: format(new Date(), 'yyyy-MM-dd')
  });

  const [goalForm, setGoalForm] = useState({
    title: '',
    description: '',
    target_date: '',
    status: 'active' as const
  });

  const moodTags = [
    { value: 'happy', label: 'Happy', emoji: '😊', color: 'bg-yellow-500' },
    { value: 'sad', label: 'Sad', emoji: '😢', color: 'bg-blue-500' },
    { value: 'anxious', label: 'Anxious', emoji: '😰', color: 'bg-orange-500' },
    { value: 'angry', label: 'Angry', emoji: '😠', color: 'bg-red-500' },
    { value: 'peaceful', label: 'Peaceful', emoji: '😌', color: 'bg-green-500' },
    { value: 'excited', label: 'Excited', emoji: '🤩', color: 'bg-purple-500' },
    { value: 'tired', label: 'Tired', emoji: '😴', color: 'bg-gray-500' },
    { value: 'motivated', label: 'Motivated', emoji: '💪', color: 'bg-pink-500' },
    { value: 'stressed', label: 'Stressed', emoji: '😵', color: 'bg-red-600' },
    { value: 'grateful', label: 'Grateful', emoji: '🙏', color: 'bg-indigo-500' }
  ];

  useEffect(() => {
    loadMoodEntries();
    loadGoals();
  }, []);

  const loadMoodEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', session.user.id)
        .order('date', { ascending: false })
        .limit(30);

      if (error) throw error;
      setMoodEntries(data || []);
    } catch (error) {
      console.error('Error loading mood entries:', error);
    }
  };

  const loadGoals = async () => {
    try {
      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setGoals(data || []);
    } catch (error) {
      console.error('Error loading goals:', error);
    }
  };

  const handleMoodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Check if entry exists for this date
      const { data: existing } = await supabase
        .from('mood_entries')
        .select('id')
        .eq('user_id', session.user.id)
        .eq('date', moodForm.date)
        .maybeSingle();

      if (existing) {
        // Update existing entry
        const { error } = await supabase
          .from('mood_entries')
          .update({
            mood_score: moodForm.mood_score,
            mood_tags: moodForm.mood_tags,
            notes: moodForm.notes
          })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Create new entry
        const { error } = await supabase
          .from('mood_entries')
          .insert({
            user_id: session.user.id,
            mood_score: moodForm.mood_score,
            mood_tags: moodForm.mood_tags,
            notes: moodForm.notes,
            date: moodForm.date
          });

        if (error) throw error;
      }

      setMoodForm({
        mood_score: 5,
        mood_tags: [],
        notes: '',
        date: format(new Date(), 'yyyy-MM-dd')
      });
      setShowMoodForm(false);
      loadMoodEntries();
    } catch (error) {
      console.error('Error saving mood entry:', error);
    }
  };

  const handleGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingGoal) {
        const { error } = await supabase
          .from('goals')
          .update(goalForm)
          .eq('id', editingGoal.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('goals')
          .insert({
            user_id: session.user.id,
            ...goalForm
          });

        if (error) throw error;
      }

      setGoalForm({ title: '', description: '', target_date: '', status: 'active' });
      setShowGoalForm(false);
      setEditingGoal(null);
      loadGoals();
    } catch (error) {
      console.error('Error saving goal:', error);
    }
  };

  const toggleMoodTag = (tag: string) => {
    setMoodForm(prev => ({
      ...prev,
      mood_tags: prev.mood_tags.includes(tag)
        ? prev.mood_tags.filter(t => t !== tag)
        : [...prev.mood_tags, tag]
    }));
  };

  const getMoodChartData = () => {
    return moodEntries
      .slice(0, 7)
      .reverse()
      .map(entry => ({
        date: format(new Date(entry.date), 'MMM dd'),
        mood: entry.mood_score
      }));
  };

  const getAverageMood = () => {
    if (moodEntries.length === 0) return 0;
    const sum = moodEntries.reduce((acc, entry) => acc + entry.mood_score, 0);
    return (sum / moodEntries.length).toFixed(1);
  };

  const getWeeklyMoodTrend = () => {
    const thisWeek = moodEntries.filter(entry => {
      const entryDate = new Date(entry.date);
      const weekStart = startOfWeek(new Date());
      const weekEnd = endOfWeek(new Date());
      return entryDate >= weekStart && entryDate <= weekEnd;
    });

    const lastWeek = moodEntries.filter(entry => {
      const entryDate = new Date(entry.date);
      const weekStart = startOfWeek(subDays(new Date(), 7));
      const weekEnd = endOfWeek(subDays(new Date(), 7));
      return entryDate >= weekStart && entryDate <= weekEnd;
    });

    const thisWeekAvg = thisWeek.length > 0 ? thisWeek.reduce((acc, entry) => acc + entry.mood_score, 0) / thisWeek.length : 0;
    const lastWeekAvg = lastWeek.length > 0 ? lastWeek.reduce((acc, entry) => acc + entry.mood_score, 0) / lastWeek.length : 0;

    return thisWeekAvg - lastWeekAvg;
  };

  const deleteGoal = async (id: string) => {
    if (!confirm('Are you sure you want to delete this goal?')) return;

    try {
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadGoals();
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const deleteMoodEntry = async (id: string) => {
    if (!confirm('Are you sure you want to delete this mood entry?')) return;

    try {
      const { error } = await supabase
        .from('mood_entries')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadMoodEntries();
    } catch (error) {
      console.error('Error deleting mood entry:', error);
    }
  };

  const updateGoalStatus = async (id: string, status: Goal['status']) => {
    try {
      const { error } = await supabase
        .from('goals')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      loadGoals();
    } catch (error) {
      console.error('Error updating goal status:', error);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <div className="glass-card border-b border-white/20 p-4 flex items-center justify-between">
        <div>
          <h2 className="text-title font-semibold" style={{ color: 'var(--text-primary)' }}>
            Wellness Dashboard
          </h2>
          <p className="text-small" style={{ color: 'var(--text-secondary)' }}>
            Track your mood and set wellness goals
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="p-4 border-b border-white/20">
        <div className="glass-card rounded-2xl p-1 flex">
          <button
            onClick={() => setActiveTab('mood')}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
              activeTab === 'mood'
                ? 'btn-primary text-white shadow-lg'
                : 'hover:bg-white/10'
            }`}
            style={{ color: activeTab === 'mood' ? 'white' : 'var(--text-primary)' }}
          >
            <Heart className="w-4 h-4" />
            Mood Tracker
          </button>
          <button
            onClick={() => setActiveTab('goals')}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
              activeTab === 'goals'
                ? 'btn-primary text-white shadow-lg'
                : 'hover:bg-white/10'
            }`}
            style={{ color: activeTab === 'goals' ? 'white' : 'var(--text-primary)' }}
          >
            <Target className="w-4 h-4" />
            Goals
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'mood' && (
          <div className="space-y-6">
            {/* Mood Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="glass-card p-6 hover-lift">
                <div className="flex items-center gap-3 mb-2">
                  <Heart className="w-6 h-6 text-pink-500" />
                  <h3 className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>Average Mood</h3>
                </div>
                <p className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{getAverageMood()}/10</p>
                <p className="text-small" style={{ color: 'var(--text-secondary)' }}>Last 30 days</p>
              </div>

              <div className="glass-card p-6 hover-lift">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-6 h-6 text-green-500" />
                  <h3 className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>Weekly Trend</h3>
                </div>
                <p className={`text-3xl font-bold ${getWeeklyMoodTrend() >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {getWeeklyMoodTrend() >= 0 ? '+' : ''}{getWeeklyMoodTrend().toFixed(1)}
                </p>
                <p className="text-small" style={{ color: 'var(--text-secondary)' }}>vs last week</p>
              </div>

              <div className="glass-card p-6 hover-lift">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="w-6 h-6 text-blue-500" />
                  <h3 className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>Entries</h3>
                </div>
                <p className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{moodEntries.length}</p>
                <p className="text-small" style={{ color: 'var(--text-secondary)' }}>Total recorded</p>
              </div>
            </div>

            {/* Mood Chart */}
            {moodEntries.length > 0 && (
              <div className="glass-card p-6 hover-lift">
                <h3 className="text-menu font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Mood Trend (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={getMoodChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(189, 160, 243, 0.2)" />
                    <XAxis dataKey="date" stroke="var(--text-secondary)" />
                    <YAxis domain={[1, 10]} stroke="var(--text-secondary)" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'var(--card-bg)', 
                        border: '1px solid var(--border-color)',
                        borderRadius: '12px',
                        backdropFilter: 'blur(20px)',
                        color: 'var(--text-primary)'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="mood" 
                      stroke="#BDA0F3" 
                      strokeWidth={3}
                      dot={{ fill: '#BDA0F3', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Add Mood Button */}
            <button
              onClick={() => setShowMoodForm(true)}
              className="w-full btn-primary py-4 rounded-2xl flex items-center justify-center gap-2 transition-all hover-lift text-chat font-semibold"
            >
              <Plus className="w-5 h-5" />
              Record Today's Mood
            </button>

            {/* Recent Mood Entries */}
            <div className="space-y-3">
              <h3 className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>Recent Entries</h3>
              {moodEntries.slice(0, 5).map((entry) => (
                <div key={entry.id} className="glass-card p-4 hover-lift">
                  <div className="flex items-center justify-between mb-2 group relative">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                        {entry.mood_score}
                      </div>
                      <span className="text-menu font-medium" style={{ color: 'var(--text-primary)' }}>
                        {format(new Date(entry.date), 'MMM dd, yyyy')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => deleteMoodEntry(entry.id)}
                        className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-400 transition-all p-2 rounded-lg hover:bg-red-500/10"
                        title="Delete mood entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {entry.mood_tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {entry.mood_tags.map((tag) => {
                        const tagObj = moodTags.find(t => t.value === tag);
                        return tagObj ? (
                          <span key={tag} className={`px-2 py-1 rounded-full text-xs text-white ${tagObj.color}`}>
                            {tagObj.emoji} {tagObj.label}
                          </span>
                        ) : null;
                      })}
                    </div>
                  )}
                  {entry.notes && (
                    <p className="text-small" style={{ color: 'var(--text-secondary)' }}>{entry.notes}</p>
                  )}
                </div>
              ))}
              
              {moodEntries.length > 5 && (
                <div className="text-center pt-4">
                  <p className="text-small" style={{ color: 'var(--text-secondary)' }}>
                    Showing recent 5 entries. Total: {moodEntries.length} entries
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'goals' && (
          <div className="space-y-6">
            {/* Goals Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="glass-card p-6 hover-lift">
                <div className="flex items-center gap-3 mb-2">
                  <Target className="w-6 h-6 text-blue-500" />
                  <h3 className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>Active Goals</h3>
                </div>
                <p className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {goals.filter(g => g.status === 'active').length}
                </p>
              </div>

              <div className="glass-card p-6 hover-lift">
                <div className="flex items-center gap-3 mb-2">
                  <Award className="w-6 h-6 text-green-500" />
                  <h3 className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>Completed</h3>
                </div>
                <p className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {goals.filter(g => g.status === 'completed').length}
                </p>
              </div>

              <div className="glass-card p-6 hover-lift">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="w-6 h-6 text-purple-500" />
                  <h3 className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>Total Goals</h3>
                </div>
                <p className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{goals.length}</p>
              </div>
            </div>

            {/* Add Goal Button */}
            <button
              onClick={() => setShowGoalForm(true)}
              className="w-full btn-primary py-4 rounded-2xl flex items-center justify-center gap-2 transition-all hover-lift text-chat font-semibold"
            >
              <Plus className="w-5 h-5" />
              Set New Goal
            </button>

            {/* Goals List */}
            <div className="space-y-3">
              {goals.map((goal) => (
                <div key={goal.id} className="glass-card p-6 hover-lift group">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-menu font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{goal.title}</h3>
                      {goal.description && (
                        <p className="text-small mb-3" style={{ color: 'var(--text-secondary)' }}>{goal.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-small" style={{ color: 'var(--text-secondary)' }}>
                        {goal.target_date && (
                          <span>Target: {format(new Date(goal.target_date), 'MMM dd, yyyy')}</span>
                        )}
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          goal.status === 'completed' ? 'bg-green-500 text-white' :
                          goal.status === 'paused' ? 'bg-yellow-500 text-white' :
                          'bg-blue-500 text-white'
                        }`}>
                          {goal.status.charAt(0).toUpperCase() + goal.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {goal.status === 'active' && (
                        <button
                          onClick={() => updateGoalStatus(goal.id, 'completed')}
                          className="text-green-500 hover:text-green-400 transition-colors p-1 rounded hover:bg-green-500/10"
                          title="Mark as completed"
                        >
                          <Award className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setEditingGoal(goal);
                          setGoalForm({
                            title: goal.title,
                            description: goal.description || '',
                            target_date: goal.target_date || '',
                            status: goal.status
                          });
                          setShowGoalForm(true);
                        }}
                        className="hover:opacity-70 transition-colors p-1 rounded hover:bg-white/10"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="text-red-500 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {goals.length === 0 && (
                <div className="text-center py-12">
                  <Target className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--text-secondary)' }} />
                  <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Set Your First Goal</h3>
                  <p className="max-w-md mx-auto text-small" style={{ color: 'var(--text-secondary)' }}>
                    Goals help you stay focused on your wellness journey. Start by setting a small, achievable goal.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mood Form Modal */}
      {showMoodForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-menu font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Record Your Mood</h3>
            <form onSubmit={handleMoodSubmit} className="space-y-4">
              <div>
                <label className="block font-medium mb-2 text-small" style={{ color: 'var(--text-primary)' }}>Date</label>
                <input
                  type="date"
                  value={moodForm.date}
                  onChange={(e) => setMoodForm(prev => ({ ...prev, date: e.target.value }))}
                  className="input-field w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 text-chat"
                  style={{ '--tw-ring-color': 'var(--accent-color)' }}
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-2 text-small" style={{ color: 'var(--text-primary)' }}>
                  Mood Score: {moodForm.mood_score}/10
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={moodForm.mood_score}
                  onChange={(e) => setMoodForm(prev => ({ ...prev, mood_score: parseInt(e.target.value) }))}
                  className="w-full accent-purple-500"
                />
                <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  <span>Very Bad</span>
                  <span>Excellent</span>
                </div>
              </div>

              <div>
                <label className="block font-medium mb-2 text-small" style={{ color: 'var(--text-primary)' }}>How are you feeling?</label>
                <div className="flex flex-wrap gap-2">
                  {moodTags.map(tag => (
                    <button
                      key={tag.value}
                      type="button"
                      onClick={() => toggleMoodTag(tag.value)}
                      className={`px-3 py-1 rounded-full text-sm transition-colors ${
                        moodForm.mood_tags.includes(tag.value)
                          ? `${tag.color} text-white`
                          : 'btn-secondary hover:bg-white/20'
                      }`}
                    >
                      {tag.emoji} {tag.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-medium mb-2 text-small" style={{ color: 'var(--text-primary)' }}>Notes (optional)</label>
                <textarea
                  value={moodForm.notes}
                  onChange={(e) => setMoodForm(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any additional thoughts about your mood today..."
                  className="input-field w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 resize-none text-chat"
                  style={{ '--tw-ring-color': 'var(--accent-color)' }}
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowMoodForm(false)}
                  className="flex-1 btn-secondary py-3 rounded-xl transition-colors text-chat font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary py-3 rounded-xl transition-colors text-chat font-medium"
                >
                  Save Mood
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Goal Form Modal */}
      {showGoalForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-menu font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
              {editingGoal ? 'Edit Goal' : 'Set New Goal'}
            </h3>
            <form onSubmit={handleGoalSubmit} className="space-y-4">
              <div>
                <label className="block font-medium mb-2 text-small" style={{ color: 'var(--text-primary)' }}>Goal Title</label>
                <input
                  type="text"
                  value={goalForm.title}
                  onChange={(e) => setGoalForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Exercise 3 times a week"
                  className="input-field w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 text-chat"
                  style={{ '--tw-ring-color': 'var(--accent-color)' }}
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-2 text-small" style={{ color: 'var(--text-primary)' }}>Description (optional)</label>
                <textarea
                  value={goalForm.description}
                  onChange={(e) => setGoalForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your goal in more detail..."
                  className="input-field w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 resize-none text-chat"
                  style={{ '--tw-ring-color': 'var(--accent-color)' }}
                  rows={3}
                />
              </div>

              <div>
                <label className="block font-medium mb-2 text-small" style={{ color: 'var(--text-primary)' }}>Target Date (optional)</label>
                <input
                  type="date"
                  value={goalForm.target_date}
                  onChange={(e) => setGoalForm(prev => ({ ...prev, target_date: e.target.value }))}
                  className="input-field w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 text-chat"
                  style={{ '--tw-ring-color': 'var(--accent-color)' }}
                />
              </div>

              {editingGoal && (
                <div>
                  <label className="block font-medium mb-2 text-small" style={{ color: 'var(--text-primary)' }}>Status</label>
                  <select
                    value={goalForm.status}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, status: e.target.value as Goal['status'] }))}
                    className="input-field w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 text-chat"
                    style={{ '--tw-ring-color': 'var(--accent-color)' }}
                  >
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowGoalForm(false);
                    setEditingGoal(null);
                    setGoalForm({ title: '', description: '', target_date: '', status: 'active' });
                  }}
                  className="flex-1 btn-secondary py-3 rounded-xl transition-colors text-chat font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary py-3 rounded-xl transition-colors text-chat font-medium"
                >
                  {editingGoal ? 'Update Goal' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wellness;