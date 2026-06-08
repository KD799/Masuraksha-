# Quick Start - MaaSuraksha with MongoDB

## 5-Second Setup

### Terminal 1: Start MongoDB
```bash
mongod
```
Keep running. Should show: `Listening on http://127.0.0.1:27017`

### Terminal 2: Start Backend
```bash
cd "C:\Users\LENOVO\OneDrive\Documents\Desktop\Projects\Maasuraksha-main\Maasuraksha-main\MAASURAKSHA\backend"
npm start
```
Should show: `✅ Connected to MongoDB` and `🚀 MaaSuraksha API → http://localhost:3001`

### Terminal 3: Start HTTP Server
```bash
cd "C:\Users\LENOVO\OneDrive\Documents\Desktop\Projects\Maasuraksha-main\Maasuraksha-main"
python -m http.server 8000
```

### Browser: Open Login
```
http://localhost:8000/MAASURAKSHA/login.html
```

---

## Test Workflow

### Step 1: Register
- Click **Register** tab
- **Email**: `test123@example.com`
- **Password**: `password123`
- **Name**: Your Name
- **Role**: Patient
- Click **Create Account**

### Step 2: Auto Login
- You should automatically login and go to Patient Dashboard

### Step 3: Logout & Re-Login
- Click **Logout** button
- Go back to login page
- Click **Sign In** tab
- Use same email/password
- Should login successfully

### Step 4: Multiple Roles
Register with different roles:
- `patient@test.com` → Patient role → Patient Dashboard
- `doctor@test.com` → Doctor role → Doctor Dashboard  
- `asha@test.com` → ASHA role → ASHA Dashboard

---

## What's Fixed

✅ **Removed branding panel** from login page
✅ **Switched from SQLite to MongoDB** - proper database
✅ **Added email field** to registration (was username)
✅ **Added input validation** - prevents invalid data
✅ **Added sanitization** - removes dangerous characters
✅ **Added unique constraints** - prevents duplicate emails
✅ **Proper password hashing** - bcryptjs with salt
✅ **NoSQL injection prevention** - parameterized queries

---

## Verify It Works

### Check MongoDB has data:
```bash
mongosh
use maasuraksha
db.users.find()
```

Should show registered users with encrypted passwords.

### Check Backend Logs:
```
[AUTH] 🆕 Register: test123@example.com (patient)
[AUTH] ✅ Login: test123@example.com (patient)
```

### Check Browser Network:
F12 → Network tab during login
- Request to `firebase...` should succeed
- Request to `/api/auth/firebase-register` should return 201
- `ms_auth_token` saved in LocalStorage

---

## Commands Reference

```bash
# Start MongoDB (keep running)
mongod

# Connect to MongoDB shell
mongosh

# Databases
use maasuraksha               # Switch to database
db.collections()             # List all collections

# Users
db.users.findOne({ email: "test@example.com" })
db.users.deleteMany({})      # Clear all users (test only!)

# Count
db.users.countDocuments()
db.patients.countDocuments()
```

---

## Stop Services

To stop properly:

1. **Ctrl+C** in mongod terminal
2. **Ctrl+C** in HTTP server terminal  
3. **Ctrl+C** in backend terminal

Or kill process:
```bash
# Kill mongod
taskkill /F /IM mongod.exe

# Kill node
taskkill /F /IM node.exe
```

---

## Troubleshooting

| Error | Solution |
|-------|----------|
| `Cannot reach server` | Start backend: `npm start` |
| `Connected to MongoDB` doesn't show | Start mongod first |
| `Email already registered` | Use different email |
| `Authentication failed` | Register first, then login |
| Port 3001 in use | Kill existing: `taskkill /F /IM node.exe` |
| Port 27017 in use | Kill mongod: `taskkill /F /IM mongod.exe` |

---

## Next Test

Try these features:
- ✅ Register with Firebase
- ✅ Login with username/password
- ✅ Different roles (patient/doctor/asha)
- ✅ Invalid email rejection
- ✅ Duplicate email prevention
- ✅ Password strength validation

Everything should work now! 🚀
