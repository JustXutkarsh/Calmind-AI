import React, { useState } from 'react'
import { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { Heart, User, MapPin, Loader2 } from 'lucide-react'

interface ProfileSetupProps {
  session: Session
  onProfileComplete: () => void
}

interface ProfileData {
  name: string
  location: string
}

const ProfileSetup: React.FC<ProfileSetupProps> = ({ session, onProfileComplete }) => {
  const [profileData, setProfileData] = useState<ProfileData>({
    name: '',
    location: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error when user starts typing
    if (error) setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: session.user.id,
          name: profileData.name.trim(),
          location: profileData.location.trim()
        })

      if (error) throw error

      onProfileComplete()
    } catch (err: any) {
      setError(err.message || 'Failed to save profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="w-20 h-20 rounded-full flex items-center justify-center animate-float" style={{ backgroundColor: '#BDA0F3' }}>
              <Heart className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-title font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
            Welcome to Calmind
          </h1>
          <p className="text-chat" style={{ color: 'var(--text-secondary)' }}>
            Let's set up your profile to get started
          </p>
        </div>

        {/* Profile Setup Form */}
        <div className="glass-card p-8 hover-lift">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name Field */}
            <div>
              <label className="flex items-center gap-2 font-medium mb-3 text-small" style={{ color: 'var(--text-primary)' }}>
                <User className="w-4 h-4" />
                What should we call you?
              </label>
              <input
                type="text"
                name="name"
                value={profileData.name}
                onChange={handleInputChange}
                className="input-field w-full px-4 py-4 rounded-2xl focus:outline-none focus:ring-2 transition-all duration-200 text-chat"
                style={{ 
                  '--tw-ring-color': 'var(--accent-color)'
                }}
                placeholder="Enter your name"
                required
              />
            </div>

            {/* Location Field */}
            <div>
              <label className="flex items-center gap-2 font-medium mb-3 text-small" style={{ color: 'var(--text-primary)' }}>
                <MapPin className="w-4 h-4" />
                Where are you located?
              </label>
              <input
                type="text"
                name="location"
                value={profileData.location}
                onChange={handleInputChange}
                className="input-field w-full px-4 py-4 rounded-2xl focus:outline-none focus:ring-2 transition-all duration-200 text-chat"
                style={{ 
                  '--tw-ring-color': 'var(--accent-color)'
                }}
                placeholder="Enter your location"
                required
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="glass-card border-2 border-red-400/30 p-4">
                <p className="text-red-400 text-small">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !profileData.name.trim() || !profileData.location.trim()}
              className="btn-primary w-full font-semibold py-4 rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 hover-lift text-chat mt-8 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 animate-spin rounded-full border-b-2 border-white" />
                  Setting up...
                </>
              ) : (
                'Complete Setup'
              )}
            </button>
          </form>

          {/* Privacy Message */}
          <div className="mt-6 text-center">
            <p className="text-small leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              This information helps us personalize your experience. You can
              update it anytime in settings.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileSetup