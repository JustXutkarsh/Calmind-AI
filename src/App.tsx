import React, { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { Session } from '@supabase/supabase-js'
import AuthPage from './components/AuthPage'
import ProfileSetup from './components/ProfileSetup'
import MainDashboard from './components/MainDashboard'
import { useSessionManager } from './lib/sessionManager'

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [userProfile, setUserProfile] = useState<{ name: string; location: string } | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const sessionManager = useSessionManager()

  // Handle app close/refresh - move current sessions to history
  useEffect(() => {
    const handleBeforeUnload = () => {
      // This will trigger moving current sessions to history
      sessionManager.clearAllSessions()
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      handleBeforeUnload() // Also clear on component unmount
    }
  }, [])
  const fetchUserProfile = async (userId: string) => {
    setProfileLoading(true)
    try {
      // Check if Supabase is properly configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
      
      if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder') || supabaseKey.includes('placeholder')) {
        console.warn('Supabase not configured. Please connect to Supabase using the "Connect to Supabase" button.')
        setUserProfile(null)
        setProfileLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('name, location')
        .eq('id', userId)
        .maybeSingle()

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching profile:', error)
        return
      }

      setUserProfile(data)
    } catch (error) {
      console.warn('Unable to fetch profile. Please ensure Supabase is connected:', error)
    } finally {
      setProfileLoading(false)
    }
  }

  const handleProfileComplete = () => {
    if (session?.user?.id) {
      fetchUserProfile(session.user.id)
    }
  }
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session?.user?.id) {
        fetchUserProfile(session.user.id)
      }
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session?.user?.id) {
        fetchUserProfile(session.user.id)
      } else {
        setUserProfile(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading || profileLoading) {
    return (
      <div className="min-h-screen bg-slate-800 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  // Show profile setup if user is authenticated but has no profile
  if (session && !userProfile) {
    return <ProfileSetup session={session} onProfileComplete={handleProfileComplete} />
  }

  return (
    <div className="App">
      {!session ? <AuthPage /> : <MainDashboard session={session} userProfile={userProfile} />}
    </div>
  )
}

export default App