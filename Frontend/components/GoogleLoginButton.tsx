'use client'

import { GoogleLogin, CredentialResponse } from '@react-oauth/google'

interface GoogleLoginButtonProps {
  onLoginSuccess?: (token: string) => void
}

export default function GoogleLoginButton({ onLoginSuccess }: GoogleLoginButtonProps) {
  const handleSuccess = async (credentialResponse: CredentialResponse) => {
    if (credentialResponse.credential) {
      try {
        // Store the JWT token (credential) in localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', credentialResponse.credential)
          
          // Pre-verify and cache the token on the backend
          try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
            console.log('🔑 Verifying session with backend...')
            const verifyResponse = await fetch(`${apiUrl}/auth/verify-session`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${credentialResponse.credential}`
              }
            })
            
            if (verifyResponse.ok) {
              const sessionData = await verifyResponse.json()
              console.log('✅ Session verified and cached:', sessionData)
              console.log(`⏱️  Verification took: ${sessionData.verification_time?.toFixed(3)}s`)
              console.log(`📅 Token expires at: ${new Date(sessionData.expires_at * 1000).toLocaleString()}`)
            } else {
              console.warn('⚠️  Session verification failed, but continuing with login')
            }
          } catch (verifyError) {
            console.error('❌ Error verifying session:', verifyError)
            // Don't block login if verification fails
          }
          
          onLoginSuccess?.(credentialResponse.credential)
        }
      } catch (error) {
        console.error('Error storing token in localStorage:', error)
        // Still call onLoginSuccess even if storage fails
        onLoginSuccess?.(credentialResponse.credential)
      }
    }
  }

  const handleError = () => {
    console.error('Login Failed')
  }

  return (
    <div className="flex items-center justify-center">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        useOneTap={false}
        theme="outline"
        size="large"
        text="signin_with"
        shape="rectangular"
        logo_alignment="left"
      />
    </div>
  )
}

