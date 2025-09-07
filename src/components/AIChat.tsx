import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { getCalmindResponse, transcribeAudio, TranscriptionResult } from '../lib/openai';
import { Send, Mic, Square, Volume2, Pause, Play, History, User, LogOut, ChevronDown, Trash2, MessageCircle } from 'lucide-react';
import { format, isToday, isYesterday, startOfDay } from 'date-fns';

interface AIChatProps {
  session: Session;
  userProfile: { name: string; location: string } | null;
  onAIResponseStart?: () => void;
  onAIResponseEnd?: (response: string) => void;
}

export interface AIChatRef {
  startNewSession: () => void;
  showHistory: () => void;
  handleVoiceMessage: (message: string) => void;
}

interface ChatMessage {
  id: string;
  message: string;
  response: string;
  timestamp: Date;
  language: string;
}

const AIChat = React.forwardRef<AIChatRef, AIChatProps>(({ 
  session, 
  userProfile, 
  onAIResponseStart, 
  onAIResponseEnd 
}, ref) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [detectedLanguage, setDetectedLanguage] = useState('');
  const [transcriptionConfidence, setTranscriptionConfidence] = useState(1);
  const [transcriptionError, setTranscriptionError] = useState('');
  const [showLanguageOverride, setShowLanguageOverride] = useState(false);
  const [language, setLanguage] = useState('en');
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [speaking, setSpeaking] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ [key: string]: ChatMessage[] }>({});
  const [currentSessionMessages, setCurrentSessionMessages] = useState<ChatMessage[]>([]);

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    startNewSession: () => {
      setMessages([]);
      setCurrentSessionMessages([]);
      setShowHistory(false);
    },
    showHistory: () => {
      setShowHistory(true);
    },
    handleVoiceMessage: (message: string) => {
      handleSendMessage(message);
    }
  }));

  const userName = userProfile?.name || 'User';
  const displayName = userProfile?.name || session.user.email?.split('@')[0] || 'User';

  const emotionButtons = [
    { text: "I'm feeling anxious 😰", class: "emotion-anxious" },
    { text: "Work is overwhelming me 😵", class: "emotion-overwhelmed" },
    { text: "I feel lonely today 😔", class: "emotion-lonely" },
    { text: "I'm stressed about money 💸", class: "emotion-stressed" },
    { text: "I need motivation 💪", class: "emotion-motivation" },
    { text: "I'm going through a breakup 💔", class: "emotion-breakup" },
    { text: "I feel depressed 😞", class: "emotion-depressed" },
    { text: "I'm angry about something 😠", class: "emotion-angry" }
  ];

  useEffect(() => {
    loadAllChatHistory();
    // Always start with fresh session and welcome message
    startNewSession();
  }, []);

  const startNewSession = () => {
    setMessages([]);
    setCurrentSessionMessages([]);
    setShowHistory(false);
    setShowProfileMenu(false);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadAllChatHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Group messages by date
      const groupedHistory: { [key: string]: ChatMessage[] } = {};
      
      data.forEach(msg => {
        const messageDate = startOfDay(new Date(msg.created_at)).toISOString();
        if (!groupedHistory[messageDate]) {
          groupedHistory[messageDate] = [];
        }
        groupedHistory[messageDate].push({
          id: msg.id,
          message: msg.message,
          response: msg.response,
          timestamp: new Date(msg.created_at),
          language: msg.language
        });
      });

      setChatHistory(groupedHistory);
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const saveChatMessage = async (message: string, response: string) => {
    try {
      await supabase
        .from('chat_messages')
        .insert({
          user_id: session.user.id,
          message,
          response,
          language
        });
      loadAllChatHistory(); // Refresh history after saving
    } catch (error) {
      console.error('Error saving chat message:', error);
    }
  };

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || currentMessage.trim();
    if (!textToSend || isLoading) return;

    // Notify parent that AI is responding
    onAIResponseStart?.();

    setIsLoading(true);
    setCurrentMessage('');

    try {
      const response = await getCalmindResponse(textToSend, language, userName, userProfile);
      
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        message: textToSend,
        response,
        timestamp: new Date(),
        language
      };

      setMessages(prev => [...prev, newMessage]);
      setCurrentSessionMessages(prev => [...prev, newMessage]);
      await saveChatMessage(textToSend, response);
      
      // Notify parent with the response
      onAIResponseEnd?.(response);
    } catch (error) {
      console.error('Error sending message:', error);
      onAIResponseEnd?.('');
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000
        }
      });
      
      const recorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          setAudioChunks(prev => [...prev, event.data]);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setLiveTranscript('');
      setDetectedLanguage('');
      setTranscriptionError('');
      setTranscriptionConfidence(1);
    } catch (error) {
      console.error('Error starting recording:', error);
      setTranscriptionError('Microphone access denied. Please allow microphone access and try again.');
    }
  };

  const stopRecording = async () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
      setIsTranscribing(true);
      setTranscriptionError('');
      
      // Process transcription with real Whisper API
      try {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        
        if (audioBlob.size < 1000) { // Less than 1KB indicates very short recording
          setTranscriptionError('Recording too short. Please speak for at least 1-2 seconds.');
          setIsTranscribing(false);
          // Don't clear audio chunks here - let retry use them
          return;
        }
        
        const result = await transcribeAudio(audioBlob);
        
        // Handle TranscriptionResult type properly
        const transcriptionText = typeof result === 'string' ? result : result.text;
        const transcriptionLang = typeof result === 'string' ? 'en' : result.language;
        const transcriptionConf = typeof result === 'string' ? 1 : result.confidence;
        
        if (!transcriptionText || transcriptionText.trim().length === 0) {
          setTranscriptionError('Sorry, I didn\'t catch that. Could you say it again?');
        } else if (transcriptionConf < -0.8) {
          setLiveTranscript(transcriptionText);
          setDetectedLanguage(transcriptionLang);
          setTranscriptionConfidence(transcriptionConf);
          setTranscriptionError('This transcription might not be accurate. Tap to retry if it doesn\'t look correct.');
        } else {
          setLiveTranscript(transcriptionText);
          setDetectedLanguage(transcriptionLang);
          setTranscriptionConfidence(transcriptionConf);
        }
      } catch (error) {
        console.error('Error transcribing audio:', error);
        setTranscriptionError('Transcription failed. Please check your connection and try again.');
      } finally {
        // Only clear audio chunks on successful transcription or final error
        if (!transcriptionError) {
          setAudioChunks([]);
        }
        setIsTranscribing(false);
      }
    }
  };

  const sendVoiceMessage = async () => {
    if (liveTranscript.trim()) {
      await handleSendMessage(liveTranscript);
      setLiveTranscript('');
      setDetectedLanguage('');
      setAudioChunks([]); // Clear chunks after successful send
    }
  };

  const clearVoiceMessage = () => {
    setLiveTranscript('');
    setDetectedLanguage('');
    setTranscriptionError('');
    setTranscriptionConfidence(1);
    setAudioChunks([]); // Clear chunks when user cancels
  };

  const retryTranscription = () => {
    // Clear previous transcription state but keep audio chunks for retry
    setLiveTranscript('');
    setDetectedLanguage('');
    setTranscriptionError('');
    setTranscriptionConfidence(1);
    
    // Retry with existing audio chunks if available
    if (audioChunks.length > 0) {
      setIsTranscribing(true);
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      
      // Retry transcription with existing audio
      transcribeAudio(audioBlob).then(result => {
        const transcriptionText = typeof result === 'string' ? result : result.text;
        const transcriptionLang = typeof result === 'string' ? 'en' : result.language;
        const transcriptionConf = typeof result === 'string' ? 1 : result.confidence;
        
        if (!transcriptionText || transcriptionText.trim().length === 0) {
          setTranscriptionError('Sorry, I didn\'t catch that. Could you say it again?');
        } else if (transcriptionConf < -0.8) {
          setLiveTranscript(transcriptionText);
          setDetectedLanguage(transcriptionLang);
          setTranscriptionConfidence(transcriptionConf);
          setTranscriptionError('This transcription might not be accurate. Tap to retry if it doesn\'t look correct.');
        } else {
          setLiveTranscript(transcriptionText);
          setDetectedLanguage(transcriptionLang);
          setTranscriptionConfidence(transcriptionConf);
        }
        setIsTranscribing(false);
      }).catch(error => {
        console.error('Retry transcription error:', error);
        setTranscriptionError('Transcription failed. Please try recording again.');
        setIsTranscribing(false);
        setAudioChunks([]); // Clear chunks on final failure
      });
    } else {
      // No audio chunks available, start new recording
      startRecording();
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      speechSynthesis.speak(utterance);
    }
  };

  const cancel = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      setSpeaking(false);
    }
  };

  const handleSpeakResponse = (text: string) => {
    if (speaking) {
      cancel();
    } else {
      speak(text);
    }
  };

  const formatHistoryDate = (dateString: string) => {
    const date = new Date(dateString);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMM dd, yyyy');
  };

  const loadHistoryDate = (dateString: string) => {
    const historyMessages = chatHistory[dateString] || [];
    setMessages(historyMessages);
    setCurrentSessionMessages([]);
    setShowHistory(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="flex-1 flex flex-col h-full relative">
      {/* Header */}
      <div className="glass-card border-b border-white/20 p-4 flex items-center justify-between relative z-10">
        <div>
          <h2 className="text-title font-semibold" style={{ color: 'var(--text-primary)' }}>
            AI Chat
          </h2>
          <p className="text-small" style={{ color: 'var(--text-secondary)' }}>
            Talk to Calmind
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* History Button */}
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="p-3 rounded-2xl glass-card hover-lift transition-colors relative"
            title="Chat History"
          >
            <History className="w-5 h-5" style={{ color: 'var(--text-primary)' }} />
          </button>
          
          {/* New Chat Button */}
          <button
            onClick={() => startNewSession()}
            className="p-3 rounded-2xl glass-card hover-lift transition-colors relative"
            title="Start New Chat"
          >
            <MessageCircle className="w-5 h-5" style={{ color: 'var(--text-primary)' }} />
          </button>
          
          {/* Profile Button */}
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 glass-card px-4 py-3 rounded-2xl hover-lift transition-colors relative"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden" style={{ backgroundColor: '#BDA0F3' }}>
              <div className="w-full h-full flex items-center justify-center text-white font-semibold text-sm">
                {displayName.charAt(0).toUpperCase()}
              </div>
            </div>
            <span className="text-menu font-medium hidden sm:block" style={{ color: 'var(--text-primary)' }}>
              {displayName}
            </span>
            <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
          </button>
        </div>
      </div>

      {/* History Dropdown */}
      {showHistory && (
        <div className="absolute top-20 right-4 w-80 glass-card rounded-2xl shadow-lg z-20 max-h-96 overflow-y-auto">
          <div className="p-4 border-b border-white/20">
            <h3 className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>
              Chat History
            </h3>
          </div>
          <div className="p-2">
            {Object.keys(chatHistory).length === 0 ? (
              <p className="text-small text-center py-4" style={{ color: 'var(--text-secondary)' }}>
                No chat history yet
              </p>
            ) : (
              Object.keys(chatHistory)
                .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
                .map(dateString => (
                  <button
                    key={dateString}
                    onClick={() => loadHistoryDate(dateString)}
                    className="w-full text-left p-3 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-menu font-medium" style={{ color: 'var(--text-primary)' }}>
                        {formatHistoryDate(dateString)}
                      </span>
                      <span className="text-small" style={{ color: 'var(--text-secondary)' }}>
                        {chatHistory[dateString].length} messages
                      </span>
                    </div>
                    <p className="text-small mt-1 truncate" style={{ color: 'var(--text-secondary)' }}>
                      {chatHistory[dateString][0]?.message || 'No messages'}
                    </p>
                  </button>
                ))
            )}
          </div>
        </div>
      )}

      {/* Profile Dropdown */}
      {showProfileMenu && (
        <div className="absolute top-20 right-4 w-64 glass-card rounded-2xl shadow-lg z-20">
          <div className="p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full overflow-hidden" style={{ backgroundColor: '#BDA0F3' }}>
                <div className="w-full h-full flex items-center justify-center text-white font-semibold">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              </div>
              <div>
                <p className="text-menu font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {displayName}
                </p>
                <p className="text-small" style={{ color: 'var(--text-secondary)' }}>
                  {session.user.email}
                </p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/10 transition-colors text-left"
            >
              <LogOut className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
              <span className="text-menu" style={{ color: 'var(--text-primary)' }}>
                Sign Out
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6" onClick={() => {
        setShowHistory(false);
        setShowProfileMenu(false);
      }}>
        {/* Welcome Message */}
        <div className="flex justify-start">
          <div className="glass-card p-4 sm:p-6 max-w-full sm:max-w-2xl hover-lift">
            <p className="text-chat leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              Hey {userName}! 🌸 I'm Calmind, your emotional support companion. I'm here to listen, understand, and support you through any emotions or challenges you're facing. How are you feeling today?
            </p>
            <div className="flex items-center gap-3 mt-4">
              <span className="text-small" style={{ color: 'var(--text-secondary)' }}>
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <button
                onClick={() => handleSpeakResponse(`Hey ${userName}! I'm Calmind, your emotional support companion. I'm here to listen, understand, and support you through any emotions or challenges you're facing. How are you feeling today?`)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                style={{ color: 'var(--text-secondary)' }}
              >
                {speaking ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        {messages.map((msg) => (
          <div key={msg.id} className="space-y-4">
            {/* User Message */}
            <div className="flex justify-end">
              <div className="chat-bubble-user p-4 rounded-2xl max-w-[85%] sm:max-w-2xl hover-lift">
                <p className="text-chat break-words text-white">{msg.message}</p>
                <span className="text-small text-white/80 mt-2 block">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            {/* AI Response */}
            <div className="flex justify-start">
              <div className="chat-bubble-ai p-4 sm:p-6 rounded-2xl max-w-full sm:max-w-2xl hover-lift">
                <p className="text-chat leading-relaxed" style={{ color: 'var(--text-primary)' }}>{msg.response}</p>
                <div className="flex items-center gap-3 mt-4">
                  <span className="text-small" style={{ color: 'var(--text-secondary)' }}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <button
                    onClick={() => handleSpeakResponse(msg.response)}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {speaking ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Loading Message */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="chat-bubble-ai p-4 sm:p-6 rounded-2xl max-w-full sm:max-w-2xl">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2" style={{ borderColor: 'var(--accent-color)' }}></div>
                <p style={{ color: 'var(--text-secondary)' }}>Calmind is thinking...</p>
              </div>
            </div>
          </div>
        )}

        {/* Live Transcription Display */}
        {(isRecording || isTranscribing || liveTranscript || transcriptionError) && (
          <div className="flex justify-end">
            <div className={`glass-card p-4 sm:p-6 max-w-full sm:max-w-2xl border-2 ${
              transcriptionError ? 'border-red-400' : 
              transcriptionConfidence < -0.8 ? 'border-yellow-400' : 
              'border-dashed'
            }`} style={{ 
              borderColor: transcriptionError ? '#f87171' : 
                          transcriptionConfidence < -0.8 ? '#fbbf24' : 
                          'var(--accent-color)' 
            }}>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  {isRecording && (
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse-soft"></div>
                      <span className="text-red-500 text-small font-medium">Recording</span>
                    </div>
                  )}
                  {isTranscribing && (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2" style={{ borderColor: 'var(--accent-color)' }}></div>
                      <span className="text-small font-medium" style={{ color: 'var(--accent-color)' }}>Processing</span>
                    </div>
                  )}
                  {transcriptionError && (
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-red-500 text-small font-medium">Error</span>
                    </div>
                  )}
                  {!isRecording && !isTranscribing && !transcriptionError && liveTranscript && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className={`w-3 h-3 rounded-full ${transcriptionConfidence < -0.8 ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
                      <span className={`text-small font-medium ${transcriptionConfidence < -0.8 ? 'text-yellow-500' : 'text-green-500'}`}>
                        {transcriptionConfidence < -0.8 ? 'Low confidence' : 'Ready to send'}
                      </span>
                      {detectedLanguage && detectedLanguage !== 'unknown' && (
                        <div className="flex items-center gap-1">
                          <span className="text-blue-500 text-small font-medium">
                            Detected: {detectedLanguage.toUpperCase()}
                          </span>
                          <button
                            onClick={() => setShowLanguageOverride(!showLanguageOverride)}
                            className="text-blue-500 hover:text-blue-400 text-xs underline"
                          >
                            Change?
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  {/* Error message */}
                  {transcriptionError && (
                    <p className="text-chat text-red-500 mb-2">
                      {transcriptionError}
                    </p>
                  )}
                  
                  {/* Recording status or transcription */}
                  <p className={`text-chat ${
                    isRecording ? 'animate-pulse-soft' : 
                    transcriptionConfidence < -0.8 ? 'text-yellow-600' : ''
                  }`} style={{ 
                    color: isRecording ? 'var(--text-secondary)' : 'var(--text-primary)' 
                  }}>
                    {isRecording ? 'Listening...' : liveTranscript}
                  </p>
                </div>
              </div>
              
              {/* Language Override Options */}
              {showLanguageOverride && !isRecording && !isTranscribing && (
                <div className="mt-4 pt-4 border-t border-white/20">
                  <p className="text-small mb-2" style={{ color: 'var(--text-secondary)' }}>Select correct language:</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { code: 'en', name: 'English' },
                      { code: 'hi', name: 'Hindi' },
                      { code: 'mr', name: 'Marathi' },
                      { code: 'es', name: 'Spanish' },
                      { code: 'fr', name: 'French' },
                      { code: 'de', name: 'German' }
                    ].map(lang => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setDetectedLanguage(lang.code);
                          setShowLanguageOverride(false);
                        }}
                        className={`px-3 py-1 rounded-lg text-small transition-colors ${
                          detectedLanguage === lang.code
                            ? 'btn-primary text-white'
                            : 'btn-secondary hover:bg-white/20'
                        }`}
                      >
                        {lang.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Voice Message Controls */}
              {!isRecording && !isTranscribing && (liveTranscript || transcriptionError) && (
                <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/20">
                  {transcriptionError && (
                    <button
                      onClick={retryTranscription}
                      className="btn-primary px-4 py-2 rounded-xl text-small transition-colors hover-lift flex items-center gap-2"
                    >
                      <Mic className="w-4 h-4" />
                      Try Again
                    </button>
                  )}
                  {liveTranscript && !transcriptionError && (
                    <>
                      {transcriptionConfidence < -0.8 && (
                        <button
                          onClick={retryTranscription}
                          className="btn-secondary px-4 py-2 rounded-xl text-small transition-colors hover-lift flex items-center gap-2"
                        >
                          <Mic className="w-4 h-4" />
                          Retry
                        </button>
                      )}
                      <button
                        onClick={clearVoiceMessage}
                        className="btn-secondary px-4 py-2 rounded-xl text-small transition-colors hover-lift"
                      >
                        Clear
                      </button>
                      <button
                        onClick={sendVoiceMessage}
                        className="btn-primary px-4 py-2 rounded-xl text-small transition-colors hover-lift flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        Send to AI
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Emotion Buttons */}
      <div className="p-4 border-t border-white/20">
        <div className="flex overflow-x-auto space-x-3 pb-4 emotion-carousel">
          {emotionButtons.map((emotion, index) => (
            <button
              key={index}
              onClick={() => handleSendMessage(emotion.text)}
              className={`flex-shrink-0 px-4 py-3 rounded-2xl text-small font-medium transition-all hover-lift ${emotion.class}`}
              disabled={isLoading}
              style={{ minWidth: 'fit-content' }}
            >
              {emotion.text}
            </button>
          ))}
        </div>

        {/* Message Input */}
        <div className="flex items-end gap-3 mt-4">
          <div className="flex-1 relative">
            <input
              type="text"
              value={currentMessage}
              onChange={(e) => setCurrentMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Share what's on your mind..."
              className="input-field w-full px-4 py-3 rounded-2xl focus:outline-none focus:ring-2 text-chat"
              style={{ 
                focusRingColor: 'var(--accent-color)',
                '--tw-ring-color': 'var(--accent-color)'
              }}
              disabled={isLoading}
            />
          </div>
          
          {/* Voice Recording Button */}
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isTranscribing}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all hover-lift ${
              isRecording 
                ? 'recording-indicator' 
                : isTranscribing
                ? 'btn-secondary cursor-not-allowed'
                : 'btn-primary'
            }`}
            title={isRecording ? "Stop recording" : isTranscribing ? "Processing..." : "Record voice message"}
          >
            {isTranscribing ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : isRecording ? (
              <Square className="w-5 h-5 text-white" />
            ) : (
              <Mic className="w-5 h-5 text-white" />
            )}
          </button>
          
          {/* Send Button */}
          <button
            onClick={() => handleSendMessage()}
            disabled={!currentMessage.trim() || isLoading}
            className="btn-primary w-12 h-12 rounded-2xl flex items-center justify-center transition-all hover-lift disabled:opacity-50"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
});

AIChat.displayName = 'AIChat';

export default AIChat;