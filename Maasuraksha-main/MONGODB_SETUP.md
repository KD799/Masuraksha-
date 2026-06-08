# MongoDB Setup Guide for MaaSuraksha

## Installation (Windows)

### Option 1: Download MongoDB Installer (Recommended)

1. **Download MongoDB Community Edition**
   - Go to: https://www.mongodb.com/try/download/community
   - Select Version: **Latest (6.x or 7.x)**
   - Platform: **Windows x64**
   - Package: **MSI**
   - Click **Download**

2. **Run the Installer**
   - Double-click the downloaded `.msi` file
   - Follow the installation wizard
   - Choose **"Install MongoDB as a Service"** (recommended)
   - Note the installation path (usually `C:\Program Files\MongoDB\Server\6.0`)

3. **Verify Installation**
   ```bash
   mongod --version
   ```

### Option 2: Using Windows Package Manager (Faster)

If you have Windows Package Manager installed:

```bash
winget install MongoDB.Server
```

### Option 3: Local MongoDB Server (No Installation)

Download MongoDB portable version from: https://fastdl.mongodb.org/windows/mongodb-windows-x86_64-7.0.4-signed.msi

---

## Starting MongoDB

### If installed as a Service
MongoDB should start automatically. Check status:
```bash
# Check if running (Windows Task Manager → Services)
# Or use MongoDB Compass (installed with MongoDB)
```

### If running locally (manual)
Open PowerShell and run:
```bash
mongod
```

Should output:
```
[initandlisten] Listening on http://127.0.0.1:27017
```

**⚠️ Keep this terminal open!**

---

## Verify MongoDB is Running

### Method 1: Using MongoDB Shell
```bash
mongosh
```

Should connect successfully. Then:
```javascript
db.version()
```

Should show MongoDB version.

### Method 2: Check Logs
MongoDB listens on: `mongodb://localhost:27017`

If you see errors, MongoDB is not running.

---

## Setup MaaSuraksha with MongoDB

### 1. **Kill the Python HTTP server if running**
   In the terminal with Python server, press `Ctrl+C`

### 2. **Start Backend with MongoDB**
   ```bash
   cd MAASURAKSHA\backend
   npm start
   ```

   Should show:
   ```
   ✅ Connected to MongoDB
   ✅ Collections and indexes initialized
   📊 Database ready
   🚀 MaaSuraksha API → http://localhost:3001
   ```

### 3. **Start HTTP Server (in new terminal)**
   ```bash
   cd "C:\Users\LENOVO\OneDrive\Documents\Desktop\Projects\Maasuraksha-main\Maasuraksha-main"
   python -m http.server 8000
   ```

### 4. **Open Login Page**
   Open browser: `http://localhost:8000/MAASURAKSHA/login.html`

---

## Test Registration & Login

### Register a New Account
1. Click **"Register"** tab
2. Fill in:
   - **Full Name**: Your name
   - **Email**: `kdas65925@gmail.com` (or any email)
   - **Password**: `password123` (min 6 chars)
   - **Role**: Patient
   - **Phone**: Optional
   - **Village**: Optional
   - **District**: Optional
3. Click **"Create Account"**

You should be redirected to Patient Dashboard! ✅

### Login Again
1. Click **"Sign In"** tab
2. Enter:
   - **Email**: Same email from registration
   - **Password**: Same password
3. Click **"Sign In"**

Should login successfully ✅

---

## Connection String

The app uses MongoDB at:
```
mongodb://localhost:27017/maasuraksha
```

Change in `.env`:
```
MONGO_URI=mongodb://localhost:27017
DB_NAME=maasuraksha
```

---

## Database Collections

MongoDB automatically creates these collections when app starts:

```
maasuraksha/
├── users              (user accounts with hashed passwords)
├── patients           (patient records linked to users)
├── vitals             (vital sign readings)
├── alerts            (health alerts)
└── checkins          (health checkup records)
```

---

## Security Features Enabled

✅ **Input Validation**
- Email format validation
- Password length (min 6 chars)
- Role validation (patient/doctor/asha only)

✅ **Input Sanitization**
- Removes dangerous characters `<>\"'`
- Limits input to 255 characters
- Converts emails to lowercase

✅ **Unique Constraints**
- Email must be unique
- Prevents duplicate registrations

✅ **Password Hashing**
- Uses bcryptjs with salt rounds 10
- Never stored in plain text

✅ **NoSQL/MongoDB Injection Prevention**
- No string concatenation
- Parameterized queries using MongoDB driver
- Input validation before database operations

---

## Troubleshooting

### "Failed to connect to MongoDB"
- Ensure MongoDB is running: `mongod`
- Check MongoDB is on `localhost:27017`
- Try: `mongosh` to verify connection

### "Email already registered"
- Email must be unique
- Use a different email for testing

### "Password must be at least 6 characters"
- Password must be 6+ characters
- Spaces count as characters

### "Cannot reach server"
- Start backend: `npm start` in `backend` folder
- Backend must run on `http://localhost:3001`

### "Authentication failed"
- Check that you registered the email first
- Verify password matches registration
- Check browser console (F12) for specific Firebase errors

---

## Accessing MongoDB Data

### Using MongoDB Compass (GUI)
1. Download: https://www.mongodb.com/products/tools/compass
2. Connect to: `mongodb://localhost:27017`
3. Browse `maasuraksha` database
4. View users, patients, etc.

### Using MongoDB Shell
```bash
mongosh

# Switch database
use maasuraksha

# View users
db.users.find()

# View specific user
db.users.findOne({ email: "kdas65925@gmail.com" })

# View patient records
db.patients.find()

# Exit
exit
```

---

## Next Steps

The system now has:

✅ MongoDB database with proper indexes
✅ Email-based registration and login  
✅ Input validation and sanitization
✅ SQL/NoSQL injection prevention
✅ Password hashing with bcryptjs
✅ Firebase authentication support
✅ Proper role management (patient/doctor/asha)

Ready to:
- Add more features
- Deploy to production
- Scale horizontally

---

## Support

If you encounter issues:

1. Check MongoDB is running: `mongod`
2. Check backend logs: `npm start` output
3. Check browser console: F12 → Console tab
4. Verify `.env` has correct `MONGO_URI` and `DB_NAME`

Happy testing! 🚀
