import React, { useState, useEffect } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { 
  MessageCircle, 
  Heart, 
  BookOpen, 
  Flower2, 
  Phone, 
  Sun, 
  Moon,
  User,
  LogOut,
  ChevronDown
} from 'lucide-react';
import AIChat from './AIChat';
import Journal from './Journal';
import Wellness from './Wellness';
import Mindfulness from './Mindfulness';
import Support from './Support';
import VoiceAssistant from './VoiceAssistant';
import VoiceIndicator from './VoiceIndicator';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';

interface MainDashboardProps {
  session: Session;
  userProfile: { name: string; location: string } | null;
}

const MainDashboard: React.FC<MainDashboardProps> = ({ session, userProfile }) => {
  const [activeSection, setActiveSection] = useState<'chat' | 'wellness' | 'journal' | 'mindfulness' | 'support'>('chat');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('calmind-theme');
    return saved ? saved === 'dark' : false; // Default to light theme
  });
  const [isAIResponding, setIsAIResponding] = useState(false);
  const [currentAIResponse, setCurrentAIResponse] = useState<string>('');
  const chatRef = React.useRef<any>(null);

  // Voice Assistant Integration
  const [voiceState, voiceActions] = useVoiceAssistant(
    (command) => handleVoiceCommand(command),
    (message) => handleVoiceMessage(message)
  );

  // Apply theme on component mount
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('calmind-theme', newTheme ? 'dark' : 'light');
    
    // Apply theme to document
    if (newTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleVoiceCommand = (command: { action: string; target?: string }) => {
    switch (command.action) {
      case 'navigate':
        if (command.target) {
          setActiveSection(command.target as any);
        }
        break;
      case 'new_chat':
        if (activeSection === 'chat' && chatRef.current) {
          chatRef.current.startNewSession();
        } else {
          setActiveSection('chat');
          setTimeout(() => {
            if (chatRef.current) chatRef.current.startNewSession();
          }, 100);
        }
        break;
      case 'show_history':
        if (activeSection === 'chat' && chatRef.current) {
          chatRef.current.showHistory();
        } else {
          setActiveSection('chat');
          setTimeout(() => {
            if (chatRef.current) chatRef.current.showHistory();
          }, 100);
        }
        break;
      case 'toggle_theme':
        if (command.target === 'dark' && !isDarkMode) {
          toggleTheme();
        } else if (command.target === 'light' && isDarkMode) {
          toggleTheme();
        } else {
          // Toggle if no specific target
          toggleTheme();
        }
        break;
      case 'sign_out':
        handleSignOut();
        break;
    }
  };

  const handleVoiceMessage = (message: string) => {
    // Switch to chat if not already there
    if (activeSection !== 'chat') {
      setActiveSection('chat');
    }
    
    // Send message to chat component
    if (chatRef) {
      chatRef.handleVoiceMessage(message);
    }
  };
  const displayName = userProfile?.name || session.user.email?.split('@')[0] || 'User';

  const sidebarItems = [
    {
      id: 'chat' as const,
      icon: MessageCircle,
      title: 'AI Chat',
      subtitle: 'Talk to Calmind',
      color: '#BDA0F3'
    },
    {
      id: 'wellness' as const,
      icon: Heart,
      title: 'Wellness',
      subtitle: 'Track mood & goals',
      color: '#F8C9C2'
    },
    {
      id: 'journal' as const,
      icon: BookOpen,
      title: 'Journal',
      subtitle: 'Write your thoughts',
      color: '#D4DAF5'
    },
    {
      id: 'mindfulness' as const,
      icon: Flower2,
      title: 'Mindfulness',
      subtitle: 'Breathing & meditation',
      color: '#C7EDE6'
    },
    {
      id: 'support' as const,
      icon: Phone,
      title: 'Support',
      subtitle: 'Crisis resources',
      color: '#F8C9C2'
    }
  ];

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'chat':
        return (
          <AIChat 
            session={session} 
            userProfile={userProfile} 
            ref={chatRef}
            onAIResponseStart={() => setIsAIResponding(true)}
            onAIResponseEnd={(response) => {
              setIsAIResponding(false);
              setCurrentAIResponse(response);
            }}
          />
        );
      case 'wellness':
        return <Wellness session={session} userProfile={userProfile} />;
      case 'journal':
        return <Journal session={session} userProfile={userProfile} />;
      case 'mindfulness':
        return <Mindfulness session={session} userProfile={userProfile} />;
      case 'support':
        return <Support session={session} userProfile={userProfile} />;
      default:
        return <AIChat session={session} userProfile={userProfile} />;
    }
  };

  return (
    <div className="h-screen flex flex-col lg:flex-row">
      {/* Sidebar */}
      <div className="w-full lg:w-80 glass-sidebar flex flex-col lg:h-full h-auto">
        {/* Header */}
        <div className="p-6 border-b border-white/20">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#BDA0F3' }}>
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-title" style={{ color: 'var(--text-primary)' }}>
                  Calmind
                </h1>
                <p className="text-small" style={{ color: 'var(--text-secondary)' }}>
                  Mental Wellness
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            style={{ color: 'var(--text-secondary)' }}
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 p-4 space-y-2 lg:block hidden">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full p-4 rounded-2xl transition-all duration-200 text-left hover-lift ${
                activeSection === item.id
                  ? 'glass-card hover-glow'
                  : 'hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-4">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: item.color }}
                >
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-menu" style={{ color: 'var(--text-primary)' }}>
                    {item.title}
                  </h3>
                  <p className="text-small" style={{ color: 'var(--text-secondary)' }}>
                    {item.subtitle}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Mobile Navigation */}
        <div className="lg:hidden flex overflow-x-auto p-4 space-x-3 emotion-carousel">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`flex-shrink-0 p-3 rounded-2xl transition-all duration-200 hover-lift ${
                activeSection === item.id
                  ? 'glass-card hover-glow'
                  : 'hover:bg-white/10'
              }`}
            >
              <div className="flex flex-col items-center gap-2 min-w-[80px]">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: item.color }}
                >
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-small font-medium" style={{ color: 'var(--text-primary)' }}>
                  {item.title}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* User Profile Card - Desktop Only */}
        <div className="p-4 border-t border-white/20 lg:block hidden">
          <button
            onClick={handleSignOut}
            className="w-full glass-card p-4 hover-lift transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden" style={{ backgroundColor: '#BDA0F3' }}>
                <div className="w-full h-full flex items-center justify-center text-white font-semibold">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              </div>
              <div className="flex-1">
                <p className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {displayName}
                </p>
                <p className="text-small" style={{ color: 'var(--text-secondary)' }}>
                  {session.user.email}
                </p>
              </div>
              <LogOut className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
            </div>
          </button>
        </div>
      </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {renderActiveSection()}
      </div>

      {/* Voice Assistant */}
      <VoiceAssistant
        onVoiceCommand={handleVoiceCommand}
        onVoiceMessage={handleVoiceMessage}
        isAIResponding={isAIResponding}
        currentResponse={currentAIResponse}
      />

      {/* Voice Status Indicator */}
      <VoiceIndicator
        isListening={voiceState.isListening}
        isProcessing={voiceState.isProcessing}
        isSpeaking={voiceState.isSpeaking}
        isAIResponding={isAIResponding}
        voiceEnabled={voiceState.voiceEnabled}
        liveTranscript={voiceState.liveTranscript}
        error={voiceState.error}
      />
    </div>
  );
};

export default MainDashboard;