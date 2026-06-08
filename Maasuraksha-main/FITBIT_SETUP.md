# Fitbit API Integration — Setup Guide

## Overview

MaaSuraksha now includes real-time Fitbit integration to monitor maternal health metrics including:
- Heart rate (resting and activity zones)
- Daily steps
- Sleep data (duration, stages, efficiency)
- Activity summary (calories burned, active minutes, distance)

## Prerequisites

1. Fitbit Developer Account: https://dev.fitbit.com/
2. A registered Fitbit app in your Developer Dashboard
3. Fitbit Client ID and Client Secret

## Step 1: Register a Fitbit App

1. Go to https://dev.fitbit.com/build/reference/web-api/
2. Sign in with your Fitbit account
3. Click "Register an App"
4. Fill in the application details:
   - **Application Name**: MaaSuraksha
   - **Description**: Health monitoring system for pregnant women
   - **Application Website**: http://localhost:3001 (or your domain)
   - **OAuth 2.0 Redirect URI**: http://localhost:3001/api/fitbit/callback
   - **Application Type**: Web
5. Accept the Fitbit Terms of Service
6. Click "Create"

## Step 2: Configure Environment Variables

Add these to `backend/.env`:

```env
# ── Fitbit API ─────────────────────────────────────────────────
FITBIT_CLIENT_ID=your_fitbit_client_id_here
FITBIT_CLIENT_SECRET=your_fitbit_client_secret_here
FITBIT_REDIRECT_URI=http://localhost:3001/api/fitbit/callback
FITBIT_API_URL=https://api.fitbit.com
```

Replace `your_fitbit_client_id_here` and `your_fitbit_client_secret_here` with your credentials from the Fitbit app.

## Step 3: Test the Integration

### Frontend Integration

Add a button to start Fitbit OAuth flow:

```html
<a href="http://localhost:3001/api/fitbit/auth" class="btn btn-primary">
  Connect Fitbit
</a>
```

### API Endpoints

#### 1. Start OAuth Flow
```
GET /api/fitbit/auth
Redirects user to Fitbit login
```

#### 2. OAuth Callback (Automatic)
```
GET /api/fitbit/callback?code=AUTH_CODE&state=STATE
Automatically exchanges code for access token
Stores token in user profile
Redirects to frontend dashboard
```

#### 3. Get Today's Real-Time Data
```
GET /api/fitbit/data
Headers: Authorization: Bearer <jwt_token>

Response:
{
  "success": true,
  "data": {
    "timestamp": "2026-04-10T12:30:00.000Z",
    "heart_rate": {
      "date": "2026-04-10",
      "resting_hr": 65,
      "activities": [...]
    },
    "steps": {
      "date": "2026-04-10",
      "steps": 8420
    },
    "sleep": {
      "date": "2026-04-09",
      "duration_minutes": 450,
      "start_time": "23:00:00",
      "end_time": "07:30:00",
      "efficiency": 85,
      "stages": {...}
    },
    "activity": {
      "calories_burned": 2150,
      "active_minutes": 45,
      "distance": 6.5,
      "elevation": 120,
      "steps": 8420,
      "heart_rate_avg": 72
    }
  }
}
```

#### 4. Check Fitbit Connection Status
```
GET /api/fitbit/status
Headers: Authorization: Bearer <jwt_token>

Response:
{
  "success": true,
  "connected": true,
  "fitbit_user_id": "FITBIT_USER_ID",
  "connected_at": "2026-04-10T10:00:00Z",
  "scopes": "heartrate sleep steps activity"
}
```

#### 5. Get Historical Data
```
GET /api/fitbit/history?days=7&limit=30
Headers: Authorization: Bearer <jwt_token>

Parameters:
- days: Number of days to look back (default: 7)
- limit: Maximum records to return (default: 30)

Response:
{
  "success": true,
  "data": [
    {
      "user_id": "USER_ID",
      "timestamp": "2026-04-10T12:30:00.000Z",
      "heart_rate": {...},
      "steps": {...},
      "sleep": {...},
      "activity": {...},
      "_created_at": "2026-04-10T12:30:00.000Z"
    },
    ...
  ],
  "count": 5
}
```

#### 6. Disconnect Fitbit
```
POST /api/fitbit/disconnect
Headers: Authorization: Bearer <jwt_token>

Response:
{
  "success": true,
  "message": "Fitbit account disconnected successfully"
}
```

## Frontend Implementation Example

### Connect Fitbit Button

```html
<button onclick="window.location.href='http://localhost:3001/api/fitbit/auth'">
  🔗 Connect Your Fitbit
</button>
```

### Fetch Real-Time Data

```javascript
async function fetchFitbitData() {
  const token = localStorage.getItem('auth_token');
  
  try {
    const response = await fetch('http://localhost:3001/api/fitbit/data', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('Heart Rate:', result.data.heart_rate.resting_hr, 'bpm');
      console.log('Steps:', result.data.steps.steps);
      console.log('Sleep:', result.data.sleep.duration_minutes, 'minutes');
      console.log('Calories:', result.data.activity.calories_burned);
    }
  } catch (error) {
    console.error('Error fetching Fitbit data:', error);
  }
}
```

### Check Connection Status

```javascript
async function checkFitbitStatus() {
  const token = localStorage.getItem('auth_token');
  
  const response = await fetch('http://localhost:3001/api/fitbit/status', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const result = await response.json();
  
  if (result.connected) {
    console.log('Fitbit is connected!');
    document.getElementById('fitbit-status').textContent = '✅ Connected';
  } else {
    console.log('Fitbit not connected');
    document.getElementById('fitbit-status').textContent = '❌ Not Connected';
  }
}
```

## Data Flow

1. **User Authorization**: User clicks "Connect Fitbit" → redirected to Fitbit OAuth
2. **Token Exchange**: Fitbit redirects back to `/api/fitbit/callback` with auth code
3. **Token Storage**: Access token stored securely in MongoDB user profile
4. **Data Fetching**: Frontend calls `/api/fitbit/data` to get real-time health metrics
5. **Historical Tracking**: All fetched data is stored in `fitbit_data` collection for trends

## Scopes

The integration requests these Fitbit scopes:
- `heartrate` - Heart rate data
- `sleep` - Sleep patterns
- `steps` - Daily step count
- `activity` - Activity and calorie data

## Security Notes

1. **Access tokens** are stored in MongoDB with user profiles
2. Implement **token refresh** before expiration (~24 hours)
3. Use **HTTPS in production**
4. Never expose `FITBIT_CLIENT_SECRET` in frontend code
5. All endpoints (except `/api/fitbit/auth`) require JWT authentication

## Troubleshooting

### "Fitbit not connected" error
- Ensure user has authorized Fitbit OAuth flow
- Check that access token exists in user profile
- Verify Fitbit credentials are valid

### "Authorization code not provided"
- User may have cancelled OAuth flow
- Check redirect URI matches in Fitbit app settings

### Empty health data response
- Fitbit device may not have synced data yet
- Data syncs every 15-60 minutes from Fitbit device
- Check Fitbit mobile app to ensure device is connected

### Token expired error
- Implement automatic token refresh using `fitbit_refresh_token`
- Currently, manual reconnection is required (can be improved)

## Future Enhancements

1. Automatic token refresh 24 hours before expiration
2. Real-time webhooks from Fitbit for instant notifications
3. Integration with AI recommendations based on Fitbit data
4. Emergency alerts for abnormal health readings
5. Comparative analytics with pregnancy health guidelines

## References

- Fitbit Web API Documentation: https://dev.fitbit.com/build/reference/web-api/
- OAuth 2.0 Flow: https://dev.fitbit.com/build/reference/web-api/oauth2/
- Heart Rate Zones: https://dev.fitbit.com/build/reference/web-api/heart-rate-variability/

---

**Questions?** Check the main README.md or contact the development team.
