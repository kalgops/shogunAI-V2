# Google OAuth Setup Guide

## ✅ Implementation Complete

All Google OAuth with JWT authentication has been implemented in NewFrontend.

## 📋 What Was Implemented

### 1. Package Installation
- ✅ `@react-oauth/google@latest` installed

### 2. Files Created
- ✅ `.env.local` - Environment variables (needs your Google Client ID)
- ✅ `components/GoogleOAuthProvider.tsx` - OAuth provider wrapper
- ✅ `components/GoogleLoginButton.tsx` - Login button component

### 3. Files Modified
- ✅ `app/layout.tsx` - Wrapped with GoogleOAuthProvider
- ✅ `components/AvatarChatLayout.tsx` - Added complete authentication system

## 🔧 Setup Steps

### Step 1: Get Google Client ID

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable **Google Sign-In API**:
   - Navigate to "APIs & Services" → "Library"
   - Search for "Google+ API" or "Google Identity"
   - Click "Enable"

4. Create OAuth 2.0 Credentials:
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - Application type: **Web application**
   - Name: "SHOgun Frontend" (or any name)
   
5. Configure Authorized Origins:
   ```
   Authorized JavaScript origins:
   - http://localhost:3000
   - http://127.0.0.1:3000
   ```

6. Configure Redirect URIs:
   ```
   Authorized redirect URIs:
   - http://localhost:3000
   - http://127.0.0.1:3000
   ```

7. Click "Create" and copy the **Client ID**

### Step 2: Update .env.local

Open `NewFrontend/.env.local` and replace the placeholder:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=YOUR_ACTUAL_CLIENT_ID_HERE
```

Example:
```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
```

### Step 3: Restart Frontend

```bash
cd NewFrontend
npm run dev
```

The frontend must be restarted for environment variables to take effect.

## 🎯 Features Implemented

### Authentication Flow
1. **Login Screen**: Shows when user is not authenticated
   - Google Sign-In button
   - Clean, modern UI
   - Instructions for users

2. **Token Storage**: JWT token stored in `localStorage` under key `"token"`

3. **Auto-Check**: Checks authentication status:
   - On component mount
   - Every 500ms (for same-tab updates)
   - On storage events (for cross-tab updates)

4. **Protected Chat**: Chat only accessible after login
   - Sends JWT token in `Authorization: Bearer <token>` header
   - Validates token before each message
   - Redirects to login if token missing

### UI Features
1. **Token Display** (for testing):
   - Toggle button: "🔓 Show Token" / "🔒 Hide Token"
   - Copy to clipboard button
   - Shows full JWT token
   - Explains it's sent with each request

2. **Sign Out**:
   - Removes token from localStorage
   - Resets authentication state
   - Returns to login screen

3. **Seamless Integration**:
   - Works with existing emotion system
   - Works with facial detection
   - Works with voice controls
   - Maintains all chat features

## 🧪 Testing

### Test Authentication
1. Navigate to `http://localhost:3000`
2. Click "Enter the Realm" → goes to `/chat`
3. Should see Google login screen
4. Click "Sign in with Google"
5. Select your Google account
6. Should see chat interface

### Test Token
1. In chat, click "🔓 Show Token"
2. Verify JWT token is displayed
3. Click "📋 Copy" to copy token
4. Click "🔒 Hide Token" to hide

### Test Chat with Token
1. Send a message
2. Check browser DevTools → Network tab
3. Find the `/chat` request
4. Check Headers → Should see:
   ```
   Authorization: Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6...
   ```

### Test Sign Out
1. Click "Sign Out" button
2. Should return to login screen
3. Token should be removed from localStorage

## 🔐 Security Notes

1. **Client-Side Only**: Token is stored in localStorage (client-side)
2. **HTTPS in Production**: Always use HTTPS in production
3. **Token Validation**: Backend should validate the JWT token
4. **Expiration**: Google tokens expire after 1 hour
5. **Refresh**: Currently no auto-refresh (user must re-login)

## 🐛 Troubleshooting

### "NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set"
- Check `.env.local` exists in `NewFrontend/` folder
- Check the variable name is exactly `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- Restart the dev server after changing `.env.local`

### "Login Failed" or "Popup closed"
- Check Google Client ID is correct
- Check authorized origins include `http://localhost:3000`
- Check browser allows popups
- Try clearing browser cache

### Token not sent to backend
- Check browser DevTools → Network → Request Headers
- Verify `Authorization: Bearer ...` header exists
- Check token exists in localStorage (DevTools → Application → Local Storage)

### "Invalid Client" error
- Google Client ID is incorrect
- Project not properly configured in Google Cloud Console
- Authorized origins don't match your URL

## 📝 Backend Integration (Optional)

If you want to verify/decode the JWT token in your backend:

### Python (FastAPI) Example

```python
from fastapi import FastAPI, HTTPException, Request
from google.oauth2 import id_token
from google.auth.transport import requests

@app.post("/chat")
async def chat_endpoint(request: Request, chat_request: ChatRequest):
    # Extract JWT token
    authorization = request.headers.get("Authorization")
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="No token provided")
    
    token = authorization.split(" ")[1]
    
    # Verify and decode token
    try:
        idinfo = id_token.verify_oauth2_token(
            token, 
            requests.Request(), 
            "YOUR_GOOGLE_CLIENT_ID"
        )
        
        # Token is valid
        user_email = idinfo['email']
        user_id = idinfo['sub']
        
        print(f"Authenticated user: {user_email}")
        
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Continue with chat logic...
```

Install required package:
```bash
pip install google-auth
```

## ✅ Checklist

- [ ] Google Cloud project created
- [ ] Google Sign-In API enabled
- [ ] OAuth 2.0 credentials created
- [ ] Authorized origins configured
- [ ] Client ID copied to `.env.local`
- [ ] Frontend restarted
- [ ] Login screen appears
- [ ] Google sign-in works
- [ ] Token is stored
- [ ] Token is sent with requests
- [ ] Sign out works

## 🎉 Success Criteria

When everything works:
1. ✅ Login screen shows on `/chat` when not authenticated
2. ✅ Google Sign-In button works
3. ✅ After login, chat interface appears
4. ✅ Token is visible when clicking "Show Token"
5. ✅ Messages send successfully with token in header
6. ✅ Sign out returns to login screen

## 📚 Resources

- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [@react-oauth/google Documentation](https://www.npmjs.com/package/@react-oauth/google)
- [Google Cloud Console](https://console.cloud.google.com/)
