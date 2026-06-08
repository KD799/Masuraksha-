# Firebase Authentication Integration - MaaSuraksha

## Overview

Firebase Authentication has been successfully integrated into the MaaSuraksha project. This provides secure, cloud-based user authentication with email/password support.

## What's New

### Frontend Changes

#### 1. **Firebase Configuration Files**
   - `js/firebase-config.js` - Firebase initialization module
   - `js/firebase-auth.js` - Firebase authentication helper functions

#### 2. **Updated Login Page**
   - `login.html` - Now uses Firebase Authentication
   - Login and registration flow goes through Firebase
   - Users can create accounts and login with email/password
   - Demo credentials have been updated to use email format

#### 3. **Demo Credentials**
   ```
   Patient:  patient@example.com / patient123
   Doctor:   doctor@example.com / doctor123
   ASHA:     asha@example.com / asha123
   ```

### Backend Changes

#### 1. **Firebase Token Verification**
   - `backend/firebase-verify.js` - Verifies Firebase ID tokens
   - No external SDK dependency (uses Google's public certificates)
   - Automatic caching of certificates for performance

#### 2. **Updated Authentication Middleware**
   - `backend/auth.js` - Now supports both JWT and Firebase tokens
   - `requireAuth` middleware accepts Firebase tokens transparently

#### 3. **New Firebase Endpoints**
   - `POST /api/auth/firebase-login` - Handle Firebase user login with role assignment
   - `POST /api/auth/firebase-register` - Register new Firebase users
   - `GET /api/auth/user-info` - Retrieve user info with role from Firebase token

#### 4. **Database Integration**
   - Firebase users are created in the database with their email as username
   - Supports role assignment (patient, doctor, asha)
   - Patient records are automatically created for patient users

## Firebase Configuration

The project uses the following Firebase configuration:
```javascript
{
  apiKey: "AIzaSyDVgjNSjjSNprraBjI0Cd85v257VIWkieo",
  authDomain: "maasuraksha-60acd.firebaseapp.com",
  projectId: "maasuraksha-60acd",
  storageBucket: "maasuraksha-60acd.firebasestorage.app",
  messagingSenderId: "576949534776",
  appId: "1:576949534776:web:0c79591b4ab2a701b3a6cd"
}
```

## How to Use

### Running Locally

1. **Start the Backend**
   ```bash
   cd MAASURAKSHA/backend
   npm install
   npm start
   ```
   The backend will run on `http://localhost:3001`

2. **Open Login Page**
   - Open `MAASURAKSHA/login.html` in your browser
   - Or serve via a simple HTTP server:
     ```bash
     python -m http.server 8000
     # Then visit http://localhost:8000/MAASURAKSHA/login.html
     ```

3. **Login or Register**
   - Click "Register" to create a new account
   - Enter email, password, and select your role (Patient/Doctor/ASHA)
   - Or use demo credentials in the "Show demo credentials" section

### API Integration

#### Frontend to Firebase
The login page uses Firebase's Web SDK directly:
```javascript
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

// Login
const userCredential = await signInWithEmailAndPassword(auth, email, password);
const token = await userCredential.user.getIdToken();
```

#### Frontend to Backend
After Firebase authentication, the frontend:
1. Gets a Firebase ID Token
2. Sends it to the backend with the user's role
3. Backend verifies the token and creates/retrieves user from database

```javascript
fetch('http://localhost:3001/api/auth/firebase-login', {
    method: 'POST',
    headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({ role: 'patient' })
});
```

#### Backend Token Verification
The backend verifies Firebase tokens without needing Firebase Admin SDK:
- Fetches Google's public certificates
- Verifies token signature
- Checks token expiration and issuer
- Returns user data with role

```javascript
const firebaseUser = await getFirebaseUser(token);
// firebaseUser = { uid, email, emailVerified, displayName }
```

## Authentication Flow

### Login Flow
```
1. User enters email/password in login.html
2. Firebase authenticates the user
3. Firebase returns ID Token
4. Frontend sends token to /api/auth/firebase-login with role
5. Backend verifies token and retrieves/creates user in database
6. Backend returns JWT for future API calls
7. Frontend stores both tokens in localStorage
8. User is redirected to appropriate dashboard
```

### Registration Flow
```
1. User fills registration form with email, password, name, role
2. Firebase creates user account
3. Frontend sends Firebase token to /api/auth/firebase-register
4. Backend verifies token and creates user in database
5. Patient record created if role is 'patient'
6. JWT returned for session
7. Frontend stores tokens and redirects
```

## Local Testing

### Test Firebase Authentication Locally

1. **Create a test account** via registration form
   - Email: `test@example.com`
   - Password: `test123456`
   - Role: Patient

2. **Login to verify**
   - Use same credentials on login page
   - Check that you're redirected to patient dashboard

3. **Check backend logs**
   - Backend logs show: `[AUTH] ✅ Firebase Login: test@example.com (patient)`
   - User is created with role assignment

### Test with Demo Accounts

Use the "Show demo credentials" section:
- Patient: `patient@example.com` / `patient123`
- Doctor: `doctor@example.com` / `doctor123`
- ASHA: `asha@example.com` / `asha123`

**Note**: These accounts must be pre-created in Firebase Console under the maasuraksha-60acd project, or users must register first.

## Backend Requirements

The backend must have the following files:
- `firebase-verify.js` - Token verification module
- Updated `auth.js` - With Firebase support
- Updated `server.js` - With Firebase endpoints

## Dual Authentication Support

The system supports **both** old password-based and new Firebase authentication:

### Old System (Still Works)
```javascript
// POST /api/auth/login
// Body: { username: "...", password: "..." }
```

### New Firebase System
```javascript
// POST /api/auth/firebase-login
// Header: Authorization: Bearer {FIREBASE_TOKEN}
// Body: { role: "patient|doctor|asha" }
```

Users can switch between systems, and the backend recognizes both token types.

## Frontend Files Overview

### firebase-config.js
- Initializes Firebase app
- Exports `auth` instance
- Loads Firebase SDK from CDN

### firebase-auth.js
- Login: `firebaseLogin(email, password)`
- Register: `firebaseRegister(email, password, fullName, role)`
- Logout: `firebaseLogout()`
- Get current user: `getCurrentUser()`
- Get valid token: `getValidToken()`
- Send reset email: `sendResetEmail(email)`
- Setup listener: `setupAuthListener(callback)`

### login.html
- Entire authentication flow via Firebase
- Demo credentials for testing
- Role selection UI
- Error handling with Firebase error codes
- Module-based loading of Firebase SDK

## Backend Files Overview

### firebase-verify.js
- `verifyFirebaseToken(idToken)` - Verify and decode Firebase token
- `getFirebaseUser(idToken)` - Extract user info from token
- Automatic certificate caching
- No external dependencies

### auth.js
- Updated `requireAuth()` - Supports Firebase + JWT
- Maintains backward compatibility with JWT
- All other functions unchanged

### server.js
- `/api/auth/firebase-login` - POST endpoint for Firebase login
- `/api/auth/firebase-register` - POST endpoint for Firebase registration
- `/api/auth/user-info` - GET endpoint for user info with role
- All new endpoints before the general `app.use('/api', requireAuth)` middleware

## Security Notes

1. **Firebase Project**: Ensure your Firebase project's rules are properly configured
2. **API Keys**: The public API key in the code is intentionally public (it's for web clients)
3. **Token Verification**: Backend verifies tokens cryptographically with Google's certificates
4. **CORS**: Backend accepts requests from the frontend domain
5. **Database**: User roles are stored securely in the backend database

## Troubleshooting

### "Cannot reach server" Error
- Ensure backend is running: `npm start` in `backend` folder
- Check CORS configuration in `server.js`
- Default: `http://localhost:3001`

### Firebase Authentication Failed
- Check Firebase project ID matches: `maasuraksha-60acd`
- Ensure user exists in Firebase project
- Check browser console for specific error codes

### Token Verification Fails
- Firebase token may have expired (24 hour expiry)
- Try logging out and back in
- Check server logs for specific error

### User Not Found in Database
- Backend should auto-create users from Firebase tokens
- Check that POST endpoints (`firebase-login`, `firebase-register`) are receiving requests
- Verify role is being passed correctly

## Future Enhancements

1. **Email Verification** - Require email verification before access
2. **Social Login** - Add Google/GitHub login via Firebase
3. **Two-Factor Authentication** - Add 2FA support
4. **Profile Management** - Allow users to update their profiles after login
5. **Password Reset** - Implement password reset via email
6. **Session Management** - Add logout from all devices
7. **OAuth Integration** - Connect Firebase with other providers

## Files Modified

- `MAASURAKSHA/login.html` - Complete Firebase integration
- `MAASURAKSHA/backend/auth.js` - Added Firebase token support
- `MAASURAKSHA/backend/server.js` - Added Firebase endpoints

## Files Created

- `MAASURAKSHA/js/firebase-config.js` - Firebase initialization
- `MAASURAKSHA/js/firebase-auth.js` - Firebase helpers (for future use)
- `MAASURAKSHA/backend/firebase-verify.js` - Token verification

## Support

For issues or questions:
1. Check browser console for error messages
2. Check backend logs: `npm start` output
3. Verify Firebase project configuration
4. Ensure all files are in correct locations
