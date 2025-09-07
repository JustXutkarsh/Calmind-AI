import React from 'react';
import { Mic, MicOff, Volume2, VolumeX, Loader2, Zap, Waves } from 'lucide-react';

interface VoiceIndicatorProps {
  isListening: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  isAIResponding: boolean;
  voiceEnabled: boolean;
  liveTranscript: string;
  error: string;
}

const VoiceIndicator: React.FC<VoiceIndicatorProps> = ({
  isListening,
  isProcessing,
  isSpeaking,
  isAIResponding,
  voiceEnabled,
  liveTranscript,
  error
}) => {
  const getStatusColor = () => {
    if (error) return 'text-red-500';
    if (isListening) return 'text-green-500';
    if (isProcessing || isAIResponding) return 'text-blue-500';
    if (isSpeaking) return 'text-purple-500';
    return 'text-gray-500';
  };

  const getStatusText = () => {
    if (error) return 'Error';
    if (isListening) return 'Listening...';
    if (isProcessing) return 'Processing...';
    if (isAIResponding) return 'AI Thinking...';
    if (isSpeaking) return 'Speaking...';
    return 'Ready';
  };

  const getStatusIcon = () => {
    if (error) return <MicOff className="w-4 h-4" />;
    if (isListening) return <Waves className="w-4 h-4 animate-pulse" />;
    if (isProcessing || isAIResponding) return <Loader2 className="w-4 h-4 animate-spin" />;
    if (isSpeaking) return <Volume2 className="w-4 h-4 animate-pulse" />;
    return voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />;
  };

  if (!voiceEnabled) return null;

  return (
    <div className="fixed top-4 right-4 z-40">
      <div className="glass-card rounded-xl p-3 flex items-center gap-3 shadow-lg">
        <div className={`${getStatusColor()} transition-colors`}>
          {getStatusIcon()}
        </div>
        
        <div className="flex flex-col">
          <span className={`text-sm font-medium ${getStatusColor()}`}>
            {getStatusText()}
          </span>
          
          {liveTranscript && (
            <span className="text-xs max-w-[200px] truncate" style={{ color: 'var(--text-secondary)' }}>
              "{liveTranscript}"
            </span>
          )}
          
          {error && (
            <span className="text-xs text-red-400 max-w-[200px] truncate">
              {error}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoiceIndicator;