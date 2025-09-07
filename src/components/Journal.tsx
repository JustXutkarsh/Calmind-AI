import React, { useState, useEffect } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Plus, Edit3, Trash2, Calendar, Search, BookOpen, Flame, Trophy, Sparkles, Target } from 'lucide-react';
import { format, differenceInDays, parseISO, startOfDay, isToday } from 'date-fns';

interface JournalProps {
  session: Session;
  userProfile: { name: string; location: string } | null;
}

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood: string;
  created_at: string;
  updated_at: string;
}

interface Vision {
  id: string;
  goal_text: string;
  time_tag: 'soon' | 'this_year' | 'long_term';
  created_at: string;
  updated_at: string;
}

const Journal: React.FC<JournalProps> = ({ session, userProfile }) => {
  const [activeTab, setActiveTab] = useState<'journal' | 'vision'>('journal');
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [visions, setVisions] = useState<Vision[]>([]);
  const [isWriting, setIsWriting] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMood, setSelectedMood] = useState('');
  const [showVisionModal, setShowVisionModal] = useState(false);
  const [editingVision, setEditingVision] = useState<Vision | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    mood: ''
  });
  const [visionForm, setVisionForm] = useState({
    goal_text: '',
    time_tag: 'soon' as const
  });
  const [loading, setLoading] = useState(false);

  const moods = [
    { value: 'happy', label: 'Happy', emoji: '😊', color: 'text-yellow-500' },
    { value: 'sad', label: 'Sad', emoji: '😢', color: 'text-blue-500' },
    { value: 'anxious', label: 'Anxious', emoji: '😰', color: 'text-orange-500' },
    { value: 'angry', label: 'Angry', emoji: '😠', color: 'text-red-500' },
    { value: 'peaceful', label: 'Peaceful', emoji: '😌', color: 'text-green-500' },
    { value: 'excited', label: 'Excited', emoji: '🤩', color: 'text-purple-500' },
    { value: 'confused', label: 'Confused', emoji: '😕', color: 'text-gray-500' },
    { value: 'grateful', label: 'Grateful', emoji: '🙏', color: 'text-pink-500' }
  ];

  const timeTagOptions = [
    { value: 'soon', label: 'Soon', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
    { value: 'this_year', label: 'This Year', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
    { value: 'long_term', label: 'Long-Term', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' }
  ];

  const journalPrompts = [
    "What am I grateful for today?",
    "How did I handle stress today?",
    "What emotions did I experience today?",
    "What challenged me today and how did I overcome it?",
    "What made me smile today?",
    "What would I like to improve about today?",
    "How did I show kindness to myself or others?",
    "What did I learn about myself today?"
  ];

  useEffect(() => {
    loadEntries();
    loadVisions();
  }, []);

  const loadEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEntries(data || []);
    } catch (error) {
      console.error('Error loading journal entries:', error);
    }
  };

  const loadVisions = async () => {
    try {
      const { data, error } = await supabase
        .from('vision_board')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVisions(data || []);
    } catch (error) {
      console.error('Error loading visions:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) return;

    setLoading(true);
    try {
      if (editingEntry) {
        const { error } = await supabase
          .from('journal_entries')
          .update({
            title: formData.title,
            content: formData.content,
            mood: formData.mood,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingEntry.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('journal_entries')
          .insert({
            user_id: session.user.id,
            title: formData.title,
            content: formData.content,
            mood: formData.mood
          });

        if (error) throw error;
      }

      setFormData({ title: '', content: '', mood: '' });
      setIsWriting(false);
      setEditingEntry(null);
      loadEntries();
    } catch (error) {
      console.error('Error saving journal entry:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visionForm.goal_text.trim()) return;

    setLoading(true);
    try {
      if (editingVision) {
        const { error } = await supabase
          .from('vision_board')
          .update({
            goal_text: visionForm.goal_text,
            time_tag: visionForm.time_tag,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingVision.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('vision_board')
          .insert({
            user_id: session.user.id,
            goal_text: visionForm.goal_text,
            time_tag: visionForm.time_tag
          });

        if (error) throw error;
      }

      setVisionForm({ goal_text: '', time_tag: 'soon' });
      setShowVisionModal(false);
      setEditingVision(null);
      loadVisions();
    } catch (error) {
      console.error('Error saving vision:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setFormData({
      title: entry.title,
      content: entry.content,
      mood: entry.mood
    });
    setIsWriting(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this journal entry?')) return;

    try {
      const { error } = await supabase
        .from('journal_entries')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadEntries();
    } catch (error) {
      console.error('Error deleting journal entry:', error);
    }
  };

  const handleEditVision = (vision: Vision) => {
    setEditingVision(vision);
    setVisionForm({
      goal_text: vision.goal_text,
      time_tag: vision.time_tag
    });
    setShowVisionModal(true);
  };

  const handleDeleteVision = async (id: string) => {
    if (!confirm('Are you sure you want to delete this vision?')) return;

    try {
      const { error } = await supabase
        .from('vision_board')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadVisions();
    } catch (error) {
      console.error('Error deleting vision:', error);
    }
  };

  const filteredEntries = entries.filter(entry => {
    const matchesSearch = entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         entry.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMood = !selectedMood || entry.mood === selectedMood;
    return matchesSearch && matchesMood;
  });

  const getMoodEmoji = (mood: string) => {
    const moodObj = moods.find(m => m.value === mood);
    return moodObj ? moodObj.emoji : '📝';
  };

  const getTimeTagStyle = (timeTag: string) => {
    const option = timeTagOptions.find(opt => opt.value === timeTag);
    return option ? option.color : 'bg-gray-100 text-gray-800';
  };

  const getTimeTagLabel = (timeTag: string) => {
    const option = timeTagOptions.find(opt => opt.value === timeTag);
    return option ? option.label : timeTag;
  };

  // Calculate streak
  const calculateStreak = () => {
    if (entries.length === 0) return 0;
    
    const sortedEntries = entries
      .map(entry => startOfDay(parseISO(entry.created_at)))
      .sort((a, b) => b.getTime() - a.getTime());
    
    let streak = 0;
    let currentDate = startOfDay(new Date());
    
    // Check if there's an entry today
    if (!isToday(sortedEntries[0])) {
      // If no entry today, check if there was one yesterday
      const yesterday = new Date(currentDate);
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (sortedEntries[0] && sortedEntries[0].getTime() === yesterday.getTime()) {
        currentDate = yesterday;
      } else {
        return 0; // No recent entries
      }
    }
    
    // Count consecutive days
    for (const entryDate of sortedEntries) {
      if (entryDate.getTime() === currentDate.getTime()) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  };

  const currentStreak = calculateStreak();

  if (isWriting) {
    return (
      <div className="flex-1 flex flex-col h-full">
        <div className="glass-card border-b border-white/20 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-title font-semibold" style={{ color: 'var(--text-primary)' }}>
              {editingEntry ? 'Edit Journal Entry' : 'New Journal Entry'}
            </h2>
            <button
              onClick={() => {
                setIsWriting(false);
                setEditingEntry(null);
                setFormData({ title: '', content: '', mood: '' });
              }}
              className="hover:opacity-70 transition-colors"
              style={{ color: 'var(--text-secondary)' }}
            >
              Cancel
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col p-6">
          <div className="space-y-4 mb-6">
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Entry title..."
              className="input-field w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 text-lg font-semibold"
              style={{ '--tw-ring-color': 'var(--accent-color)' }}
              required
            />

            <div className="flex flex-wrap gap-2">
              <span className="text-small" style={{ color: 'var(--text-secondary)' }}>How are you feeling?</span>
              {moods.map(mood => (
                <button
                  key={mood.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, mood: mood.value }))}
                  className={`px-3 py-1 rounded-full text-sm transition-colors ${
                    formData.mood === mood.value
                      ? 'btn-primary text-white'
                      : 'btn-secondary hover:bg-white/20'
                  }`}
                >
                  {mood.emoji} {mood.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            placeholder="Write your thoughts and feelings here..."
            className="flex-1 input-field p-4 rounded-xl focus:outline-none focus:ring-2 resize-none text-chat"
            style={{ '--tw-ring-color': 'var(--accent-color)' }}
            required
          />

          <div className="mt-6 flex justify-between items-center">
            <div className="text-small" style={{ color: 'var(--text-secondary)' }}>
              {formData.content.length} characters
            </div>
            <button
              type="submit"
              disabled={loading || !formData.title.trim() || !formData.content.trim()}
              className="btn-primary px-6 py-3 rounded-xl transition-colors font-semibold text-chat disabled:opacity-50"
            >
              {loading ? 'Saving...' : editingEntry ? 'Update Entry' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <div className="glass-card border-b border-white/20 p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-title font-semibold" style={{ color: 'var(--text-primary)' }}>Personal Journal</h2>
            <p className="text-small" style={{ color: 'var(--text-secondary)' }}>Reflect on your daily emotions and create your vision board</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="glass-card rounded-2xl p-1 flex mb-4">
          <button
            onClick={() => setActiveTab('journal')}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
              activeTab === 'journal'
                ? 'btn-primary text-white shadow-lg'
                : 'hover:bg-white/10'
            }`}
            style={{ color: activeTab === 'journal' ? 'white' : 'var(--text-primary)' }}
          >
            <BookOpen className="w-4 h-4" />
            Journal
          </button>
          <button
            onClick={() => setActiveTab('vision')}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
              activeTab === 'vision'
                ? 'btn-primary text-white shadow-lg'
                : 'hover:bg-white/10'
            }`}
            style={{ color: activeTab === 'vision' ? 'white' : 'var(--text-primary)' }}
          >
            <Sparkles className="w-4 h-4" />
            Vision Board
          </button>
        </div>

        {activeTab === 'journal' && (
          <>
            {/* Streak Display */}
            <div className="glass-card p-4 mb-4 bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Flame className="w-6 h-6 text-orange-500" />
                  <span className="text-2xl font-bold text-orange-500">{currentStreak}</span>
                </div>
                <div>
                  <h3 className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {currentStreak === 0 ? 'Start Your Streak!' : 
                     currentStreak === 1 ? 'Day Streak' : 'Days Streak'}
                  </h3>
                  <p className="text-small" style={{ color: 'var(--text-secondary)' }}>
                    {currentStreak === 0 ? 'Write your first entry today' :
                     currentStreak === 1 ? 'Great start! Keep it going' :
                     `Amazing! You've been journaling for ${currentStreak} days`}
                  </p>
                </div>
                {currentStreak >= 7 && (
                  <Trophy className="w-6 h-6 text-yellow-500 ml-auto" />
                )}
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={() => setIsWriting(true)}
              className="w-full btn-primary py-3 rounded-xl flex items-center justify-center gap-2 transition-colors hover-lift text-chat font-medium mb-4"
            >
              <Plus className="w-4 h-4" />
              New Entry
            </button>

            {/* Search and Filter */}
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search entries..."
                  className="input-field w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2 text-chat"
                  style={{ '--tw-ring-color': 'var(--accent-color)' }}
                />
              </div>
              <select
                value={selectedMood}
                onChange={(e) => setSelectedMood(e.target.value)}
                className="input-field px-3 py-2 rounded-lg focus:outline-none focus:ring-2 text-chat"
                style={{ '--tw-ring-color': 'var(--accent-color)' }}
              >
                <option value="">All Moods</option>
                {moods.map(mood => (
                  <option key={mood.value} value={mood.value}>
                    {mood.emoji} {mood.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {activeTab === 'vision' && (
          <button
            onClick={() => setShowVisionModal(true)}
            className="w-full btn-primary py-3 rounded-xl flex items-center justify-center gap-2 transition-colors hover-lift text-chat font-medium"
          >
            <Sparkles className="w-4 h-4" />
            🌱 Plant a Vision
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'journal' && (
          <>
            {entries.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--text-secondary)' }} />
                <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Start Your Journal Journey</h3>
                <p className="mb-6 max-w-md mx-auto text-small" style={{ color: 'var(--text-secondary)' }}>
                  Begin reflecting on your emotions and experiences. Journaling can help you understand your feelings and track your mental wellness journey.
                </p>
                <div className="glass-card rounded-xl p-6 max-w-2xl mx-auto">
                  <h4 className="font-semibold mb-4 text-menu" style={{ color: 'var(--text-primary)' }}>Journal Prompts to Get Started:</h4>
                  <div className="grid gap-2">
                    {journalPrompts.map((prompt, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setFormData(prev => ({ ...prev, content: prompt + '\n\n' }));
                          setIsWriting(true);
                        }}
                        className="text-left p-2 rounded hover:bg-white/10 transition-colors text-small"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        • {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredEntries.map((entry) => (
                  <div key={entry.id} className="glass-card rounded-xl p-6 hover-lift">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{getMoodEmoji(entry.mood)}</span>
                        <div>
                          <h3 className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>{entry.title}</h3>
                          <div className="flex items-center gap-2 text-small" style={{ color: 'var(--text-secondary)' }}>
                            <Calendar className="w-4 h-4" />
                            {format(new Date(entry.created_at), 'MMM dd, yyyy • h:mm a')}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(entry)}
                          className="hover:opacity-70 transition-colors"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className="text-red-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="leading-relaxed line-clamp-3 text-chat" style={{ color: 'var(--text-secondary)' }}>
                      {entry.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'vision' && (
          <>
            {visions.length === 0 ? (
              <div className="text-center py-12">
                <Target className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--text-secondary)' }} />
                <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Create Your Vision Board</h3>
                <p className="mb-6 max-w-md mx-auto text-small" style={{ color: 'var(--text-secondary)' }}>
                  Visualize your goals and dreams. Plant your first vision to start manifesting your future.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {visions.map((vision) => (
                  <div key={vision.id} className="glass-card rounded-xl p-6 hover-lift relative group">
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <button
                        onClick={() => handleEditVision(vision)}
                        className="p-1 rounded hover:bg-white/20 transition-colors"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteVision(vision.id)}
                        className="p-1 rounded hover:bg-white/20 transition-colors text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="mb-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getTimeTagStyle(vision.time_tag)}`}>
                        {getTimeTagLabel(vision.time_tag)}
                      </span>
                    </div>
                    
                    <p className="text-chat font-medium leading-relaxed mb-4" style={{ color: 'var(--text-primary)' }}>
                      {vision.goal_text}
                    </p>
                    
                    <div className="text-small" style={{ color: 'var(--text-secondary)' }}>
                      {format(new Date(vision.created_at), 'MMM dd, yyyy')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Vision Modal */}
      {showVisionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-menu font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
              {editingVision ? 'Edit Vision' : '🌱 Plant a Vision'}
            </h3>
            <form onSubmit={handleVisionSubmit} className="space-y-4">
              <div>
                <label className="block font-medium mb-2 text-small" style={{ color: 'var(--text-primary)' }}>
                  Your Vision or Goal
                </label>
                <textarea
                  value={visionForm.goal_text}
                  onChange={(e) => setVisionForm(prev => ({ ...prev, goal_text: e.target.value }))}
                  placeholder="e.g., Focus on self-care and mindfulness daily"
                  className="input-field w-full px-3 py-3 rounded-lg focus:outline-none focus:ring-2 resize-none text-chat"
                  style={{ '--tw-ring-color': 'var(--accent-color)' }}
                  rows={3}
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-2 text-small" style={{ color: 'var(--text-primary)' }}>
                  Time Frame
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {timeTagOptions.map(option => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setVisionForm(prev => ({ ...prev, time_tag: option.value as any }))}
                      className={`p-3 rounded-lg text-small font-medium transition-colors ${
                        visionForm.time_tag === option.value
                          ? 'btn-primary text-white'
                          : 'btn-secondary hover:bg-white/20'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowVisionModal(false);
                    setEditingVision(null);
                    setVisionForm({ goal_text: '', time_tag: 'soon' });
                  }}
                  className="flex-1 btn-secondary py-3 rounded-xl transition-colors text-chat font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !visionForm.goal_text.trim()}
                  className="flex-1 btn-primary py-3 rounded-xl transition-colors text-chat font-medium disabled:opacity-50"
                >
                  {loading ? 'Saving...' : editingVision ? 'Update Vision' : 'Plant Vision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Journal;