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

interface AlertFormData {
  siteName: string
  firstName: string
  lastName: string
  email: string
  hasContamination?: boolean
  hasIssue?: boolean
  contaminationDetails?: string
  issueDetails?: string
}

export async function sendAlertEmails(formData: AlertFormData) {
  const alerts = []
  
  // Check for contamination
  if (formData.hasContamination) {
    alerts.push({
      type: 'contamination',
      emailData: {
        to: 'manuelmena8@gmail.com', // Staff email
        subject: `🚨 CONTAMINATION ALERT - ${formData.siteName}`,
        html: createContaminationAlertEmail(formData).html
      }
    })
  }
  
  // Check for issues
  if (formData.hasIssue) {
    alerts.push({
      type: 'issue',
      emailData: {
        to: 'manuelmena8@gmail.com', // Staff email
        subject: `⚠️ ISSUE ALERT - ${formData.siteName}`,
        html: createIssueAlertEmail(formData).html
      }
    })
  }
  
  // Send all alerts
  const results = []
  for (const alert of alerts) {
    try {
      const result = await sendEmail(alert.emailData)
      results.push({ type: alert.type, success: true, result })
    } catch (error) {
      console.error(`Failed to send ${alert.type} alert:`, error)
      results.push({ type: alert.type, success: false, error })
    }
  }
  
  return results
}

// Import the email template functions
import { createContaminationAlertEmail, createIssueAlertEmail } from './email-templates'
