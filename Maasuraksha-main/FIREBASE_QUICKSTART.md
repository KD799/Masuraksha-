# Firebase Authentication - Quick Start Guide

## 🚀 What's Been Added

Your MaaSuraksha project now has **Firebase Authentication** fully integrated! No additional npm packages needed—everything uses Firebase's Web SDK loaded from CDN.

## ⚡ Quick Setup (2 minutes)

### 1. Start the Backend
```bash
cd MAASURAKSHA/backend
npm install    # if not already done
npm start
```
Backend runs on: `http://localhost:3001`

### 2. Open Login Page
Navigate to `MAASURAKSHA/login.html` in your browser, or serve locally:
```bash
# In project root
python -m http.server 8000
# Then visit: http://localhost:8000/MAASURAKSHA/login.html
```

### 3. Test Registration
- Click **"Register"** tab
- Enter any email and password (min 6 chars)
- Select your role (Patient/Doctor/ASHA)
- Click **"Create Account"**
- You'll be logged in and redirected to your dashboard

### 4. Test Login
- Click **"Sign In"** tab
- Use the credentials you just created
- Or click "**Show demo credentials**" and use pre-filled accounts

## 🔑 Demo Test Accounts

Click **"Show demo credentials"** on the login page to auto-fill:

| Role | Email | Password |
|------|-------|----------|
| 👤 Patient | `patient@example.com` | `patient123` |
| 🩺 Doctor | `doctor@example.com` | `doctor123` |
| 🏘️ ASHA | `asha@example.com` | `asha123` |

**👉 Note**: These accounts need to exist in Firebase first. Either:
- Register them first via the registration form, OR
- Create them manually in Firebase Console at https://console.firebase.google.com

## 📁 Files Added/Modified

### ✨ New Files
- `MAASURAKSHA/js/firebase-config.js` - Firebase app initialization
- `MAASURAKSHA/js/firebase-auth.js` - Auth helper functions (for future use)
- `MAASURAKSHA/backend/firebase-verify.js` - Token verification on backend

### 🔄 Modified Files
- `MAASURAKSHA/login.html` - Now uses Firebase authentication
- `MAASURAKSHA/backend/auth.js` - Added Firebase token support
- `MAASURAKSHA/backend/server.js` - Added 3 new Firebase endpoints

## 🔐 How It Works

```
User registers/logs in → Firebase validates email/password
                     ↓
Firebase returns ID Token → Frontend sends to backend with role
                     ↓
Backend verifies token using Google certificates
                     ↓
Backend creates/retrieves user in database
                     ↓
User redirected to their dashboard (patient/doctor/asha)
```

**No passwords stored in your database!** Firebase handles all authentication.

## 🧪 Test It Now

1. **Register a new account**
   - Fill form with your email, password, name, and role
   - Create account
   - You should be logged in immediately

2. **Check backend logs**
   - You should see: `[AUTH] 🆕 Firebase Register: your-email@example.com (patient)`

3. **Logout and login again**
   - Click logout on dashboard
   - Use your registered email/password to login

4. **Check the browser's localStorage**
   - Open DevTools (F12) → Application → LocalStorage
   - You'll see:
     - `ms_auth_token` - Your auth token
     - `ms_auth_user` - Your user info with role

## ⚙️ Firebase Configuration

The project uses:
```javascript
projectId: "maasuraksha-60acd"
authDomain: "maasuraksha-60acd.firebaseapp.com"
```

This Firebase project is already set up and ready to use!

## 🛠️ Creating Demo Accounts in Firebase

To create the demo accounts (`patient@example.com`, `doctor@example.com`, `asha@example.com`):

1. Go to https://console.firebase.google.com
2. Select project: **maasuraksha-60acd**
3. Go to **Authentication** → **Users**
4. Click **Add user**
5. Enter email and password (e.g., `patient@example.com` / `patient123`)
6. Repeat for doctor and ASHA

OR just register them via the login page form!

## 🚨 Backend Errors?

If you see "Cannot reach server" error:

1. Make sure backend is running:
   ```bash
   cd MAASURAKSHA/backend
   npm start
   ```
   Should show: `⚡ Server running on http://localhost:3001`

2. Check that CORS is enabled (it is by default)

3. Restart backend if you made code changes

## 📱 What Still Works

The old **username/password** login system still works! So you have:

- ✅ **Firebase Email/Password** (new, recommended)
- ✅ **Database Username/Password** (old system, still supported)

Both systems can coexist. Users can switch between them.

## 🎯 Next Steps

After testing:

1. **Deploy Firebase functions** (optional) - Add server-side logic
2. **Add email verification** - Require users to verify email
3. **Add social login** - Later add Google/GitHub sign-in
4. **Add password reset** - Email-based password recovery

## 📖 Full Documentation

For detailed info about:
- API endpoints
- Token structure
- Troubleshooting
- Future enhancements

👉 See: **FIREBASE_SETUP.md** in the project root

## 🎉 You're All Set!

Your project now has production-ready Firebase authentication!

```
✅ Email/password authentication
✅ Role-based access (patient/doctor/asha)
✅ Secure token verification
✅ Automatic database user creation
✅ Compatible with existing system
```

**Open `login.html` and start testing!** 🚀
