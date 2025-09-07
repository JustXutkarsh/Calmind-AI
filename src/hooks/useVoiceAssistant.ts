import { useState, useRef, useEffect } from 'react';
import { transcribeAudio, speakText, processVoiceCommand, TranscriptionResult } from '../lib/openai';

export interface VoiceAssistantState {
  isListening: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  liveTranscript: string;
  error: string;
  voiceEnabled: boolean;
  continuousMode: boolean;
}

export interface VoiceAssistantActions {
  startListening: () => Promise<void>;
  stopListening: () => void;
  toggleVoiceMode: () => void;
  toggleContinuousMode: () => void;
  speakText: (text: string, language?: string) => Promise<void>;
  clearError: () => void;
}

export const useVoiceAssistant = (
  onVoiceCommand: (command: { action: string; target?: string }) => void,
  onVoiceMessage: (message: string) => void
): [VoiceAssistantState, VoiceAssistantActions] => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [error, setError] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [continuousMode, setContinuousMode] = useState(false);

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        setLiveTranscript(finalTranscript || interimTranscript);
        
        // Process final transcript
        if (finalTranscript.trim()) {
          handleTranscriptionComplete(finalTranscript.trim());
        }
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setError(`Speech recognition error: ${event.error}`);
        setIsListening(false);
      };
      
      recognition.onend = () => {
        setIsListening(false);
        if (continuousMode && voiceEnabled) {
          // Restart recognition in continuous mode after a short delay
          setTimeout(() => {
            if (voiceEnabled && continuousMode) {
              startListening();
            }
          }, 1000);
        }
      };
      
      recognitionRef.current = recognition;
    }

    return () => {
      cleanup();
    };
  }, [continuousMode, voiceEnabled]);

  const cleanup = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    speechSynthesis.cancel();
  };

  const startListening = async (): Promise<void> => {
    if (!voiceEnabled) return;
    
    setError('');
    setLiveTranscript('');
    audioChunksRef.current = [];
    
    try {
      // Start Web Speech API for live transcription
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setIsListening(true);
      }
      
      // Start MediaRecorder for backup Whisper transcription
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000
        }
      });
      
      streamRef.current = stream;
      
      const recorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      recorder.start();
      mediaRecorderRef.current = recorder;
      
    } catch (error) {
      console.error('Error starting voice recognition:', error);
      setError('Microphone access denied. Please allow microphone access.');
    }
  };

  const stopListening = (): void => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    setIsListening(false);
  };

  const handleTranscriptionComplete = async (transcript: string): Promise<void> => {
    if (!transcript.trim()) return;
    
    setIsProcessing(true);
    
    try {
      // Check if it's a voice command
      const commandResult = processVoiceCommand(transcript);
      
      if (commandResult.isCommand && commandResult.action) {
        // Execute voice command
        onVoiceCommand({ action: commandResult.action, target: commandResult.target });
        setLiveTranscript('');
        
        // Provide voice feedback for commands
        if (voiceEnabled) {
          let feedback = '';
          switch (commandResult.action) {
            case 'navigate':
              feedback = `Opening ${commandResult.target}`;
              break;
            case 'new_chat':
              feedback = 'Starting new chat';
              break;
            case 'show_history':
              feedback = 'Showing chat history';
              break;
            case 'toggle_theme':
              feedback = `Switching to ${commandResult.target} mode`;
              break;
            case 'sign_out':
              feedback = 'Signing out';
              break;
            default:
              feedback = 'Command executed';
          }
          await speakTextAction(feedback);
        }
      } else {
        // Send as regular message to AI
        onVoiceMessage(transcript);
        setLiveTranscript('');
      }
    } catch (error) {
      console.error('Error processing voice input:', error);
      setError('Failed to process voice input');
    } finally {
      setIsProcessing(false);
      audioChunksRef.current = [];
    }
  };

  const speakTextAction = async (text: string, language: string = 'en'): Promise<void> => {
    if (!voiceEnabled || isSpeaking) return;
    
    setIsSpeaking(true);
    try {
      await speakText(text, language);
    } catch (error) {
      console.error('Error speaking text:', error);
      setError('Failed to speak text');
    } finally {
      setIsSpeaking(false);
    }
  };

  const toggleVoiceMode = (): void => {
    const newVoiceEnabled = !voiceEnabled;
    setVoiceEnabled(newVoiceEnabled);
    
    if (!newVoiceEnabled) {
      // Disable voice - stop everything
      stopListening();
      speechSynthesis.cancel();
      setIsSpeaking(false);
      setContinuousMode(false);
    }
  };

  const toggleContinuousMode = (): void => {
    const newMode = !continuousMode;
    setContinuousMode(newMode);
    
    if (newMode && voiceEnabled) {
      startListening();
    } else {
      stopListening();
    }
  };

  const clearError = (): void => {
    setError('');
  };

  const state: VoiceAssistantState = {
    isListening,
    isProcessing,
    isSpeaking,
    liveTranscript,
    error,
    voiceEnabled,
    continuousMode
  };

  const actions: VoiceAssistantActions = {
    startListening,
    stopListening,
    toggleVoiceMode,
    toggleContinuousMode,
    speakText: speakTextAction,
    clearError
  };

  return [state, actions];
};