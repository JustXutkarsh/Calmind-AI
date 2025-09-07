import React, { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Loader2, Zap, Settings, HelpCircle } from 'lucide-react';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';

interface VoiceAssistantProps {
  onVoiceCommand: (command: { action: string; target?: string }) => void;
  onVoiceMessage: (message: string) => void;
  isAIResponding: boolean;
  currentResponse?: string;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ 
  onVoiceCommand, 
  onVoiceMessage, 
  isAIResponding,
  currentResponse 
}) => {
  const [showHelp, setShowHelp] = useState(false);
  const [voiceState, voiceActions] = useVoiceAssistant(onVoiceCommand, onVoiceMessage);

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {/* Voice Assistant Panel */}
      <div className="glass-card rounded-xl p-3 w-[280px] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-purple-500" />
            <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
              Voice Assistant
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHelp(!showHelp)}
              className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
              style={{ color: 'var(--text-secondary)' }}
              title="Voice commands help"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={voiceActions.toggleVoiceMode}
              className={`p-1.5 rounded-lg transition-colors ${
                voiceState.voiceEnabled ? 'text-green-500 hover:bg-green-500/20' : 'text-red-500 hover:bg-red-500/20'
              }`}
              title={voiceState.voiceEnabled ? 'Disable voice' : 'Enable voice'}
            >
              {voiceState.voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Status Display */}
        <div className="mb-3">
          {voiceState.isListening && (
            <div className="flex items-center gap-2 text-green-500 mb-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs">Listening...</span>
            </div>
          )}
          
          {voiceState.isProcessing && (
            <div className="flex items-center gap-2 text-blue-500 mb-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span className="text-xs">Processing...</span>
            </div>
          )}
          
          {voiceState.isSpeaking && (
            <div className="flex items-center gap-2 text-purple-500 mb-2">
              <Volume2 className="w-3.5 h-3.5 animate-pulse" />
              <span className="text-xs">Speaking...</span>
            </div>
          )}
          
          {isAIResponding && (
            <div className="flex items-center gap-2 text-orange-500 mb-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span className="text-xs">AI thinking...</span>
            </div>
          )}

          {voiceState.error && (
            <div className="text-red-500 text-xs mb-2">
              {voiceState.error}
              <button
                onClick={voiceActions.clearError}
                className="ml-2 text-xs underline hover:no-underline"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Live Transcript */}
        {voiceState.liveTranscript && (
          <div className="glass-card p-2 rounded-lg mb-3 border border-purple-500/30">
            <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Live Transcript:</p>
            <p className="text-xs" style={{ color: 'var(--text-primary)' }}>
              "{voiceState.liveTranscript}"
            </p>
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-1.5">
          <button
            onClick={voiceState.isListening ? voiceActions.stopListening : voiceActions.startListening}
            disabled={!voiceState.voiceEnabled || voiceState.isProcessing}
            className={`flex-1 py-2 px-3 rounded-lg font-medium transition-all flex items-center justify-center gap-1.5 text-sm ${
              voiceState.isListening 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'btn-primary'
            } disabled:opacity-50`}
          >
            {voiceState.isProcessing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : voiceState.isListening ? (
              <MicOff className="w-3.5 h-3.5" />
            ) : (
              <Mic className="w-3.5 h-3.5" />
            )}
            {voiceState.isListening ? 'Stop' : 'Listen'}
          </button>
          
          <button
            onClick={voiceActions.toggleContinuousMode}
            disabled={!voiceState.voiceEnabled}
            className={`px-3 py-2 rounded-lg font-medium transition-all text-sm ${
              voiceState.continuousMode 
                ? 'bg-green-500 hover:bg-green-600 text-white' 
                : 'btn-secondary'
            } disabled:opacity-50`}
            title={voiceState.continuousMode ? 'Disable continuous listening' : 'Enable continuous listening'}
          >
            {voiceState.continuousMode ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Voice Commands Help - Collapsible */}
        {showHelp && (
          <div className="mt-3 pt-3 border-t border-white/20">
            <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-primary)' }}>Available Voice Commands:</p>
            <div className="text-xs space-y-1.5" style={{ color: 'var(--text-secondary)' }}>
              <div>
                <p className="font-medium text-purple-400 mb-0.5">Navigation:</p>
                <p>• "Open chat" / "Go to chat"</p>
                <p>• "Open journal" / "Write journal"</p>
                <p>• "Open wellness" / "Mood tracker"</p>
                <p>• "Open mindfulness" / "Meditation"</p>
                <p>• "Open support" / "Help"</p>
              </div>
              <div>
                <p className="font-medium text-blue-400 mb-0.5">Chat Controls:</p>
                <p>• "New chat" / "Start new chat"</p>
                <p>• "Show history" / "Chat history"</p>
              </div>
              <div>
                <p className="font-medium text-green-400 mb-0.5">Settings:</p>
                <p>• "Dark mode" / "Light mode"</p>
                <p>• "Sign out" / "Log out"</p>
              </div>
              <div>
                <p className="font-medium text-orange-400 mb-0.5">General:</p>
                <p>• Speak naturally to chat with AI</p>
                <p>• AI responses are automatically spoken</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceAssistant;