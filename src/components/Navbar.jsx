import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import NotificationBell from './NotificationBell'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    if (!user) return
    const fetchProfile = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('avatar_url, full_name')
        .eq('id', user.id)
        .maybeSingle()
      if (data) setProfile(data)
    }
    fetchProfile()

    // Realtime listen for user profile updates
    const channel = supabase
      .channel('navbar-profile-' + user.id)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` },
        (payload) => {
          setProfile(payload.new)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user])

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        CampusBoard
      </Link>

      {user && (
        <div className="navbar-right">
          <NotificationBell userId={user.id} />
          <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Profile" className="navbar-user-avatar" />
            ) : (
              <div className="navbar-user-avatar" style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--accent-soft)',
                color: 'var(--accent-light)',
                fontWeight: 'bold',
                fontSize: '0.8rem',
                border: '1px solid var(--accent)'
              }}>
                {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
            <span>Profile</span>
          </Link>
          <button onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  )
}
