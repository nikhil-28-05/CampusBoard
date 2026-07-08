import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../supabaseClient'

export function useNotices() {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchNotices = useCallback(async () => {
    setLoading(true)
    const { data: noticesData, error: noticesError } = await supabase
      .from('notices')
      .select('*')
      .order('created_at', { ascending: false })

    if (!noticesError && noticesData) {
      const userIds = [...new Set(noticesData.map((n) => n.user_id))].filter(Boolean)
      if (userIds.length > 0) {
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url')
          .in('id', userIds)

        if (!profilesError && profilesData) {
          const profileMap = {}
          profilesData.forEach((p) => {
            profileMap[p.id] = p
          })
          const noticesWithProfiles = noticesData.map((n) => ({
            ...n,
            profiles: profileMap[n.user_id] || null,
          }))
          setNotices(noticesWithProfiles)
          setLoading(false)
          return
        }
      }
      setNotices(noticesData)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchNotices()
  }, [fetchNotices])

  const addNotice = async (title, content, userId) => {
    const { error } = await supabase
      .from('notices')
      .insert({ title, content, user_id: userId })
    return { error }
  }

  const deleteNotice = async (id) => {
    const { error } = await supabase.from('notices').delete().eq('id', id)
    return { error }
  }

  const updateNotice = async (id, fields) => {
    const { error } = await supabase.from('notices').update(fields).eq('id', id)
    return { error }
  }

  return { notices, setNotices, loading, addNotice, deleteNotice, updateNotice, refetch: fetchNotices }
}
