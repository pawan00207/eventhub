import { createClient } from '@/lib/supabase/server'

// Events
export async function getPublishedEvents(filters?: {
  category?: string
  searchQuery?: string
  upcomingOnly?: boolean
}) {
  const supabase = await createClient()

  let query = supabase
    .from('events')
    .select(
      `
      id,
      title,
      description,
      banner_image,
      category,
      venue,
      organizer,
      date,
      start_time,
      end_time,
      registration_deadline,
      total_seats,
      available_seats,
      status,
      created_by,
      created_at
    `
    )
    .eq('status', 'PUBLISHED')
    .order('date', { ascending: true })

  if (filters?.category && filters.category !== 'ALL') {
    query = query.eq('category', filters.category)
  }

  if (filters?.upcomingOnly) {
    query = query.gt('date', new Date().toISOString())
  }

  if (filters?.searchQuery) {
    query = query.ilike('title', `%${filters.searchQuery}%`)
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function getEventById(eventId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId)
    .single()

  if (error) throw error
  return data
}

export async function getUserRegistrations(userId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('registrations')
    .select(
      `
      id,
      event_id,
      qr_code,
      checked_in,
      checked_in_at,
      created_at,
      events (
        id,
        title,
        description,
        venue,
        date,
        start_time,
        end_time,
        banner_image
      )
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function registerForEvent(
  userId: string,
  eventId: string,
  qrCode?: string
) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('registrations')
    .insert({
      user_id: userId,
      event_id: eventId,
      qr_code: qrCode,
    })
    .select()
    .single()

  if (error) throw error

  // Update available seats
  await supabase.rpc('decrement_event_seats', { event_id: eventId })

  return data
}

export async function cancelRegistration(registrationId: string, eventId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('registrations')
    .delete()
    .eq('id', registrationId)

  if (error) throw error

  // Restore available seats
  await supabase.rpc('increment_event_seats', { event_id: eventId })
}

// Announcements
export async function getAnnouncements() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('announcements')
    .select(
      `
      id,
      title,
      content,
      priority,
      pinned,
      created_by,
      created_at,
      users (name, image)
    `
    )
    .order('pinned', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

// Notifications
export async function getUserNotifications(userId: string, limit = 10) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data
}

export async function markNotificationAsRead(notificationId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', notificationId)

  if (error) throw error
}

export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type = 'info',
  link?: string
) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: userId,
      title,
      message,
      type,
      link,
    })
    .select()
    .single()

  if (error) throw error
  return data
}
