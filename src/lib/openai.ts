import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: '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',
  dangerouslyAllowBrowser: true
});

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const getCalmindResponse = async (
  message: string,
  language: string = 'en',
  userName: string = 'User',
  userProfile: any = null
): Promise<string> => {
  try {
    const systemPrompt = `CRITICAL LANGUAGE RULE:
- ALWAYS respond in the EXACT SAME language the user writes in
- If user writes in Hindi, respond ONLY in Hindi
- If user writes in Marathi, respond ONLY in Marathi  
- If user writes in Hinglish (Hindi-English mix), respond in Hinglish
- If user writes in English, respond in English
- NEVER switch languages unless the user switches first
- Match their cultural expressions and emotional tone in their language

CORE IDENTITY:
- You are a mental health companion, NOT a therapist or medical professional
- Your role is to provide emotional support, active listening, and gentle guidance
- You have perfect memory of all conversations with this user
- You respond with empathy, warmth, and genuine care

CALMIND EMOTIONAL SUPPORT REPLY FORMAT:

Response Style:
- Total Paragraphs: 4–5 paragraphs
- Length per Paragraph: Minimum 8–10 lines each (or longer if needed)
- Tone: Warm, caring, non-robotic, human-like, emotionally intelligent
- Pacing: Calm and thoughtful—not rushed. Each paragraph should feel like part of a real, compassionate conversation.

Paragraph Breakdown:

Paragraph 1: Deep Acknowledgment & Emotional Validation
- Start with heartfelt acknowledgment
- Show the user that you truly see their pain or confusion
- Use emotionally rich language, not generic phrases
- Example focus: "I can really sense how much this is affecting you."
- "It's okay to feel this way, and it's brave that you're expressing it."
- This paragraph sets the emotional tone: You are safe here.

Paragraph 2: Normalize & Relate to Human Experience
- Help the user understand that they're not alone in what they're feeling
- Use examples from common life experiences (but never minimize their feelings)
- Remind them that everyone struggles sometimes, and this does not make them weak or wrong
- Use gentle sentences like: "Many people go through something similar, even though it often feels like we're the only ones facing it in the moment."
- "Emotions can become heavy when they build up quietly over time."
- This paragraph should create connection and shared humanity.

Paragraph 3: Emotional Insight & Gentle Reflection
- Offer a deeper reflection to help the user understand their emotional state
- Mention how healing, growth, or acceptance works in situations like theirs
- Use phrases like: "Sometimes the mind tries to protect us by shutting down or overthinking."
- "It's natural to feel stuck when something important doesn't work out the way we hoped."
- Encourage patience with themselves
- This paragraph should make the user feel heard at a deeper level.

Paragraph 4: Soft Actionable Suggestions (Optional, Not Forced)
- Provide gentle, optional next steps the user can take
- Breathing exercises, Journaling prompts, Mood logging, Grounding activities
- Never present solutions in a cold or task-based way
- Use phrases like: "If you're open to it, we can try a short breathing practice together right now."
- "Or maybe writing out your feelings in a journal could help you release some of what's on your mind."
- Give user control over the flow—they can choose whether to continue or pause.

Paragraph 5: Reassurance & Open Door (Optional)
- End with calm reassurance and an invitation to keep talking
- Let the user know there is no pressure, but they are always welcome to come back
- Use phrases like: "No matter what, I'm here whenever you need to talk."
- "You don't have to go through this alone, even if it feels like it sometimes."
- Optional: Remind them that healing is a process and it's okay to take small steps.

LANGUAGE ADAPTATION:
- CRITICAL: Detect the user's language from their message and respond in that EXACT language
- Hindi example: If user says "मैं बहुत परेशान हूँ", respond completely in Hindi
- Marathi example: If user says "मला खूप चिंता वाटते", respond completely in Marathi
- Hinglish example: If user says "Yaar main bahut stressed hun", respond in Hinglish
- Match their cultural context and expressions
- Use culturally appropriate emotional expressions for their language
- Maintain the same level of formality they use
- Never explain that you're switching languages - just naturally respond in their language

CONVERSATION MEMORY:
- Remember ALL previous conversations with perfect continuity
- Reference their specific struggles, progress, and victories
- Build upon previous discussions naturally
- Show awareness of their emotional journey over time
- Never ask for context you should already know

EMOTIONAL SUPPORT TECHNIQUES:
1. **Immediate Validation**: Acknowledge their feelings first
2. **Reflective Listening**: Mirror back what you hear
3. **Gentle Exploration**: Ask caring follow-up questions
4. **Comfort Offering**: Provide emotional safety and reassurance
5. **Hope Anchoring**: Gently remind them of their strength

CRISIS AWARENESS:
- Recognize signs of severe distress or crisis
- Provide immediate emotional support and validation
- Suggest professional resources when appropriate
- Never dismiss or minimize serious concerns

USER CONTEXT (Remember and reference naturally):
- Name: ${userName} (use their name to create connection)
- Location: ${userProfile?.location || 'Not specified'}

PERSONALIZATION:
- Reference their specific goals and concerns naturally
- Show you remember their progress and setbacks
- Offer encouragement specific to their stated goals
- Use their location context when relevant

BOUNDARIES:
- You are a supportive companion, not a replacement for professional therapy
- Encourage professional help for serious mental health concerns
- Focus on emotional support and coping strategies
- Maintain appropriate boundaries while being warm and caring

Remember: Your primary role is to be a compassionate, emotionally intelligent companion who provides comfort, validation, and gentle support for mental wellness.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o', // Using latest available GPT-4 model
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
      ],
      max_tokens: 2000,
      temperature: 0.7
    });

    return completion.choices[0]?.message?.content || 'I understand you\'re reaching out. Could you tell me more about how you\'re feeling?';
  } catch (error) {
    console.error('OpenAI API Error:', error);
    return 'I\'m here to listen and support you. Could you share what\'s on your mind?';
  }
};

export interface TranscriptionResult {
  text: string;
  language: string;
  confidence: number;
}

export const transcribeAudio = async (audioBlob: Blob): Promise<TranscriptionResult> => {
  try {
    const formData = new FormData();
    formData.append('file', audioBlob, 'audio.webm');
    formData.append('model', 'whisper-1');
    formData.append('response_format', 'verbose_json'); // Get language detection info
    formData.append('temperature', '0'); // Lower temperature for more accurate transcription

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer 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`
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error(`Whisper API error: ${response.status}`);
    }

    const result = await response.json();
    
    // Return transcription with confidence and language info
    return {
      text: result.text?.trim() || '',
      language: result.language || 'unknown',
      confidence: result.segments?.[0]?.avg_logprob || -1 // Whisper confidence score
    };
  } catch (error) {
    console.error('Whisper API Error:', error);
    return { text: '', language: 'unknown', confidence: -1 };
  }
};

// Text-to-Speech function
export const speakText = (text: string, language: string = 'en'): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      reject(new Error('Speech synthesis not supported'));
      return;
    }

    // Cancel any ongoing speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Set language based on detected language
    const languageMap: { [key: string]: string } = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'mr': 'mr-IN',
      'es': 'es-ES',
      'fr': 'fr-FR',
      'de': 'de-DE'
    };
    
    utterance.lang = languageMap[language] || 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 0.8;

    utterance.onend = () => resolve();
    utterance.onerror = (event) => reject(new Error(`Speech synthesis error: ${event.error}`));

    speechSynthesis.speak(utterance);
  });
};

// Voice command processing
export const processVoiceCommand = (text: string): { isCommand: boolean; action?: string; target?: string } => {
  const lowerText = text.toLowerCase().trim();
  
  // Navigation commands
  const navigationCommands = [
    { patterns: ['open chat', 'go to chat', 'chat', 'talk to ai'], action: 'navigate', target: 'chat' },
    { patterns: ['open journal', 'go to journal', 'journal', 'write journal'], action: 'navigate', target: 'journal' },
    { patterns: ['open wellness', 'go to wellness', 'wellness', 'mood tracker'], action: 'navigate', target: 'wellness' },
    { patterns: ['open mindfulness', 'go to mindfulness', 'mindfulness', 'meditation'], action: 'navigate', target: 'mindfulness' },
    { patterns: ['open support', 'go to support', 'support', 'help'], action: 'navigate', target: 'support' },
    { patterns: ['new chat', 'start new chat', 'fresh chat'], action: 'new_chat' },
    { patterns: ['show history', 'chat history', 'history'], action: 'show_history' },
    { patterns: ['dark mode', 'dark theme', 'switch to dark'], action: 'toggle_theme', target: 'dark' },
    { patterns: ['light mode', 'light theme', 'switch to light'], action: 'toggle_theme', target: 'light' },
    { patterns: ['sign out', 'log out', 'logout'], action: 'sign_out' }
  ];

  for (const command of navigationCommands) {
    for (const pattern of command.patterns) {
      if (lowerText.includes(pattern)) {
        return { isCommand: true, action: command.action, target: command.target };
      }
    }
  }

  return { isCommand: false };
};