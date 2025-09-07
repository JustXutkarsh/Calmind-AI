import React, { useState } from 'react'
import { Mail, Lock, Eye, EyeOff, Loader2, Brain, Heart } from 'lucide-react'
import { supabase } from '../lib/supabase'

interface AuthFormData {
  email: string
  password: string
}

const AuthPage: React.FC = () => {
  const [isSignIn, setIsSignIn] = useState(true)
  const [formData, setFormData] = useState<AuthFormData>({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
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

    // Check if Supabase is properly configured
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
    
    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder') || supabaseKey.includes('placeholder')) {
      setError('Please connect to Supabase using the "Connect to Supabase" button in the top right corner to enable authentication.')
      setLoading(false)
      return
    }

    try {
      if (isSignIn) {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password
        })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password
        })
        if (error) throw error
        
        // Show success message for sign up
        setError(null)
        alert('Account created successfully! Please sign in to continue.')
        
        // Switch to sign in mode
        setIsSignIn(true)
        setFormData({ email: formData.email, password: '' })
        setLoading(false)
        return
      }
    } catch (err: any) {
      if (err.message.includes('Failed to fetch') || err.message.includes('fetch')) {
        setError('Unable to connect to authentication service. Please check your connection and try again.')
      } else if (err.message.includes('over_email_send_rate_limit')) {
        setError('Too many requests. Please wait a moment before trying again for security purposes.')
      } else if (err.message.includes('invalid_credentials')) {
        setError('Invalid email or password. Please check your credentials and try again.')
      } else if (err.message.includes('Email not confirmed')) {
        setError('Please check your email and click the confirmation link before signing in.')
      } else if (err.message.includes('User already registered')) {
        setError('An account with this email already exists. Please sign in instead.')
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  const toggleAuthMode = (signIn: boolean) => {
    setIsSignIn(signIn)
    setError(null)
    setFormData({ email: '', password: '' })
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 rounded-full flex items-center justify-center animate-float" style={{ backgroundColor: '#BDA0F3' }}>
              <Heart className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-title font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
            Welcome to Calmind
          </h1>
          <p className="text-chat" style={{ color: 'var(--text-secondary)' }}>
            Your compassionate AI companion for mental wellness
          </p>
        </div>

        {/* Auth Form Container */}
        <div className="glass-card p-8 hover-lift">
          {/* Toggle Buttons */}
          <div className="flex glass-card rounded-2xl p-1 mb-8">
            <button
              onClick={() => toggleAuthMode(true)}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-200 ${
                isSignIn
                  ? 'btn-primary text-white shadow-lg'
                  : 'hover:bg-white/10'
              }`}
              style={{ color: isSignIn ? 'white' : 'var(--text-primary)' }}
            >
              Sign In
            </button>
            <button
              onClick={() => toggleAuthMode(false)}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-200 ${
                !isSignIn
                  ? 'btn-primary text-white shadow-lg'
                  : 'hover:bg-white/10'
              }`}
              style={{ color: !isSignIn ? 'white' : 'var(--text-primary)' }}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label className="block font-medium mb-3 text-small" style={{ color: 'var(--text-primary)' }}>
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field w-full pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:ring-2 transition-all duration-200 text-chat"
                  style={{ 
                    '--tw-ring-color': 'var(--accent-color)'
                  }}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block font-medium mb-3 text-small" style={{ color: 'var(--text-primary)' }}>
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="input-field w-full pl-12 pr-12 py-4 rounded-2xl focus:outline-none focus:ring-2 transition-all duration-200 text-chat"
                  style={{ 
                    '--tw-ring-color': 'var(--accent-color)'
                  }}
                  placeholder="••••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 transition-colors hover:opacity-70"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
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
              disabled={loading}
              className="btn-primary w-full font-semibold py-4 rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 hover-lift text-chat mt-8 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 animate-spin rounded-full border-b-2 border-white" />
                  {isSignIn ? 'Signing In...' : 'Signing Up...'}
                </>
              ) : (
                isSignIn ? 'Sign In' : 'Sign Up'
              )}
            </button>
          </form>

          {/* Privacy Message */}
          <div className="mt-8 text-center">
            <p className="text-small leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Your privacy and data security are our top priorities. All your
              personal information and conversations are encrypted and stored
              securely.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuthPage