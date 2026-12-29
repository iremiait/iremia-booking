import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const popupService = {
  async getActivePopup() {
    const { data, error } = await supabase
      .from('popup_config')
      .select('*')
      .eq('is_active', true)
      .single()
    if (error && error.code !== 'PGRST116') return null
    return data
  },

  async getAllPopups() {
    const { data, error } = await supabase
      .from('popup_config')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) return []
    return data
  },

  async createPopup(popupData) {
    const { data, error } = await supabase
      .from('popup_config')
      .insert([popupData])
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updatePopup(id, popupData) {
    const { data, error } = await supabase
      .from('popup_config')
      .update(popupData)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deletePopup(id) {
    const { error } = await supabase
      .from('popup_config')
      .delete()
      .eq('id', id)
    if (error) throw error
  }
}

export const authService = {
  async login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  },

  async logout() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getSession() {
    const { data: { session }, error } = await supabase.auth.getSession()
    if (error) throw error
    return session
  },

  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange((_event, session) => {
      callback(session)
    })
  }
}
