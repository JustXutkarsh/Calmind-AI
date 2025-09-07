import React from 'react';
import { Session } from '@supabase/supabase-js';
import { Phone, MessageCircle, Globe, Heart, AlertTriangle, Clock, MapPin, ExternalLink } from 'lucide-react';

interface SupportProps {
  session: Session;
  userProfile: { name: string; location: string } | null;
}

const Support: React.FC<SupportProps> = ({ session, userProfile }) => {
  const userName = userProfile?.name || 'User';

  const crisisResources = [
    {
      name: 'National Suicide Prevention Lifeline',
      phone: '988',
      description: '24/7 free and confidential support for people in distress',
      country: 'USA',
      available: '24/7'
    },
    {
      name: 'Crisis Text Line',
      phone: 'Text HOME to 741741',
      description: 'Free, 24/7 support via text message',
      country: 'USA',
      available: '24/7'
    },
    {
      name: 'SAMHSA National Helpline',
      phone: '1-800-662-4357',
      description: 'Treatment referral and information service',
      country: 'USA',
      available: '24/7'
    },
    {
      name: 'International Association for Suicide Prevention',
      phone: 'Visit website for local numbers',
      description: 'Global directory of crisis centers',
      country: 'International',
      available: 'Varies by location',
      website: 'https://www.iasp.info/resources/Crisis_Centres/'
    }
  ];

  const mentalHealthResources = [
    // Indian Mental Health Resources
    {
      title: 'National Institute of Mental Health (NIMHANS)',
      description: 'Premier mental health institute providing treatment, research and training',
      website: 'https://nimhans.ac.in',
      icon: Heart
    },
    {
      title: 'Mpower - The Centre',
      description: 'Mental health initiative providing counselling and awareness programs',
      website: 'https://mpowerminds.com',
      icon: Heart
    },
    {
      title: 'YourDOST',
      description: 'Online counselling and emotional wellness platform for Indians',
      website: 'https://yourdost.com',
      icon: MessageCircle
    },
    {
      title: 'Manastha',
      description: 'Mental health platform connecting users with qualified therapists',
      website: 'https://manastha.com',
      icon: MessageCircle
    },
    // International Mental Health Resources
    {
      title: 'Psychology Today',
      description: 'Find therapists, psychiatrists, and support groups in your area',
      website: 'https://www.psychologytoday.com',
      icon: MapPin
    },
    {
      title: 'BetterHelp',
      description: 'Online counseling and therapy services',
      website: 'https://www.betterhelp.com',
      icon: MessageCircle
    },
    {
      title: 'Talkspace',
      description: 'Text-based therapy and counseling',
      website: 'https://www.talkspace.com',
      icon: MessageCircle
    },
    {
      title: 'NAMI (National Alliance on Mental Illness)',
      description: 'Mental health education, support, and advocacy',
      website: 'https://www.nami.org',
      icon: Heart
    }
  ];

  const selfCareStrategies = [
    {
      title: 'Grounding Techniques',
      strategies: [
        '5-4-3-2-1 technique: Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste',
        'Hold an ice cube or splash cold water on your face',
        'Focus on your breathing for 2-3 minutes',
        'Progressive muscle relaxation'
      ]
    },
    {
      title: 'Immediate Coping Skills',
      strategies: [
        'Call a trusted friend or family member',
        'Take a warm bath or shower',
        'Listen to calming music',
        'Write in a journal about your feelings',
        'Go for a walk or do light exercise',
        'Practice mindfulness or meditation'
      ]
    },
    {
      title: 'Building Support',
      strategies: [
        'Join a support group (online or in-person)',
        'Maintain regular contact with friends and family',
        'Consider professional counseling or therapy',
        'Build a routine that includes self-care activities',
        'Identify your personal warning signs and triggers'
      ]
    }
  ];

  const warningSignsData = [
    'Persistent sadness or hopelessness',
    'Loss of interest in activities you once enjoyed',
    'Significant changes in sleep or appetite',
    'Difficulty concentrating or making decisions',
    'Thoughts of self-harm or suicide',
    'Increased use of alcohol or drugs',
    'Withdrawal from friends and family',
    'Extreme mood swings',
    'Feeling overwhelmed or unable to cope'
  ];

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <div className="glass-card border-b border-white/20 p-4">
        <div>
          <h2 className="text-title font-semibold" style={{ color: 'var(--text-primary)' }}>Crisis Support & Resources</h2>
          <p className="text-small" style={{ color: 'var(--text-secondary)' }}>Professional help and emergency resources when you need them most</p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Emergency Notice */}
        <div className="glass-card rounded-xl p-6 mb-8 bg-red-500/20 border border-red-500/50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-red-400 font-semibold text-menu mb-2">If You're in Crisis</h3>
              <p className="text-red-300 mb-4 text-chat">
                If you're having thoughts of self-harm or suicide, please reach out for help immediately. You are not alone, and there are people who want to help you.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="tel:988"
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors hover-lift text-chat font-medium"
                >
                  <Phone className="w-4 h-4" />
                  Call 988
                </a>
                <a
                  href="sms:741741"
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors hover-lift text-chat font-medium"
                >
                  <MessageCircle className="w-4 h-4" />
                  Text 741741
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Message */}
        <div className="glass-card rounded-xl p-6 mb-8 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30">
          <h3 className="font-semibold text-xl mb-2" style={{ color: 'var(--text-primary)' }}>
            {userName}, Your Mental Health Matters
          </h3>
          <p className="text-chat" style={{ color: 'var(--text-secondary)' }}>
            Remember that seeking help is a sign of strength, not weakness. Professional support can provide you with tools and strategies that complement your journey with Calmind. You deserve care, support, and healing.
          </p>
        </div>

        {/* Crisis Resources */}
        <div className="mb-8">
          <h3 className="font-semibold text-xl mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Phone className="w-6 h-6 text-red-400" />
            Crisis Hotlines & Resources
          </h3>
          <div className="grid gap-4">
            {crisisResources.map((resource, index) => (
              <div key={index} className="glass-card rounded-xl p-6 hover-lift">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-menu" style={{ color: 'var(--text-primary)' }}>{resource.name}</h4>
                    <p className="text-small mb-2" style={{ color: 'var(--text-secondary)' }}>{resource.description}</p>
                    <div className="flex items-center gap-4 text-small" style={{ color: 'var(--text-secondary)' }}>
                      <span className="flex items-center gap-1">
                        <Globe className="w-4 h-4" />
                        {resource.country}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {resource.available}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="glass-card px-4 py-2 rounded-lg">
                    <span className="font-mono text-menu" style={{ color: 'var(--text-primary)' }}>{resource.phone}</span>
                  </div>
                  {resource.website && (
                    <a
                      href={resource.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:text-blue-400 flex items-center gap-1 transition-colors text-small"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Website
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mental Health Resources */}
        <div className="mb-8">
          <h3 className="font-semibold text-xl mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Heart className="w-6 h-6 text-pink-400" />
            Professional Mental Health Resources
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mentalHealthResources.map((resource, index) => (
              <div key={index} className="glass-card rounded-xl p-6 hover-lift transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <resource.icon className="w-6 h-6 text-purple-400" />
                  <h4 className="font-semibold text-menu" style={{ color: 'var(--text-primary)' }}>{resource.title}</h4>
                </div>
                <p className="text-small mb-4" style={{ color: 'var(--text-secondary)' }}>{resource.description}</p>
                <a
                  href={resource.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary px-4 py-2 rounded-lg flex items-center gap-2 transition-colors w-fit hover-lift text-chat font-medium"
                >
                  <ExternalLink className="w-4 h-4" />
                  Visit Website
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Warning Signs */}
        <div className="mb-8">
          <h3 className="font-semibold text-xl mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <AlertTriangle className="w-6 h-6 text-yellow-400" />
            When to Seek Professional Help
          </h3>
          <div className="glass-card rounded-xl p-6">
            <p className="mb-4 text-chat" style={{ color: 'var(--text-secondary)' }}>
              Consider reaching out to a mental health professional if you experience any of these warning signs:
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {warningSignsData.map((sign, index) => (
                <li key={index} className="text-small flex items-start gap-2" style={{ color: 'var(--text-secondary)' }}>
                  <span className="text-yellow-400 mt-1">•</span>
                  {sign}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Self-Care Strategies */}
        <div>
          <h3 className="font-semibold text-xl mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Heart className="w-6 h-6 text-green-400" />
            Immediate Self-Care Strategies
          </h3>
          <div className="grid gap-6">
            {selfCareStrategies.map((category, index) => (
              <div key={index} className="glass-card rounded-xl p-6">
                <h4 className="font-semibold text-menu mb-4" style={{ color: 'var(--text-primary)' }}>{category.title}</h4>
                <ul className="space-y-2">
                  {category.strategies.map((strategy, strategyIndex) => (
                    <li key={strategyIndex} className="text-small flex items-start gap-2" style={{ color: 'var(--text-secondary)' }}>
                      <span className="text-green-400 mt-1">•</span>
                      {strategy}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 glass-card rounded-xl p-6">
          <h4 className="font-semibold mb-3 text-menu" style={{ color: 'var(--text-primary)' }}>Important Disclaimer</h4>
          <p className="text-small leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Calmind is designed to provide emotional support and wellness tools, but it is not a substitute for professional mental health treatment. If you're experiencing a mental health crisis or persistent symptoms, please consult with a qualified mental health professional or contact emergency services.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Support;