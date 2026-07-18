import { createClient } from '@/lib/supabase/server'

export async function getCurrentUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

export async function getCurrentUserWithProfile() {
  const user = await getCurrentUser()
  if (!user) return null

  const supabase = await createClient()
  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  return {
    ...user,
    profile,
  }
}

export async function isAdmin() {
  const userWithProfile = await getCurrentUserWithProfile()
  return userWithProfile?.profile?.role === 'ADMIN'
}

export async function signOut() {
  const supabase = await createClient()
  return await supabase.auth.signOut()
}
