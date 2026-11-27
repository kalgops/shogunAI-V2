'use client'

import { GoogleOAuthProvider as GoogleProvider } from '@react-oauth/google'

export default function GoogleOAuthProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID

  if (!clientId) {
    console.warn('NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set in .env.local')
    return <>{children}</>
  }

  return <GoogleProvider clientId={clientId}>{children}</GoogleProvider>
}

