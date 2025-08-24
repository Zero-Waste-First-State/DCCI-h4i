import { createClient } from '@/lib/supabase/client'

export interface EmailData {
  to: string
  subject: string
  html: string
  from?: string
}

export async function sendEmail(emailData: EmailData) {
  const supabase = createClient()
  
  const { data, error } = await supabase.functions.invoke('send-email', {
    body: emailData
  })

  if (error) {
    console.error('Email sending error:', error)
    throw new Error(`Failed to send email: ${error.message}`)
  }

  return data
}
