/**
 * fitbit.js — Fitbit API Integration
 * Handles OAuth 2.0 authentication and real-time health data retrieval
 */

'use strict';

const axios = require('axios');
const querystring = require('querystring');

const FITBIT_API_URL = process.env.FITBIT_API_URL || 'https://api.fitbit.com';
const FITBIT_AUTH_URL = 'https://www.fitbit.com/oauth2/authorize';
const FITBIT_TOKEN_URL = 'https://api.fitbit.com/oauth2/token';

/**
 * Generate Fitbit OAuth authorization URL
 */
function getAuthorizationUrl(state) {
  const params = {
    client_id: process.env.FITBIT_CLIENT_ID,
    response_type: 'code',
    scope: 'heartrate sleep steps activity', // Request necessary permissions
    redirect_uri: process.env.FITBIT_REDIRECT_URI,
    state: state || ''
  };

  return `${FITBIT_AUTH_URL}?${querystring.stringify(params)}`;
}

/**
 * Exchange authorization code for access token
 */
async function exchangeCodeForToken(code) {
  try {
    const auth = Buffer.from(
      `${process.env.FITBIT_CLIENT_ID}:${process.env.FITBIT_CLIENT_SECRET}`
    ).toString('base64');

    const response = await axios.post(FITBIT_TOKEN_URL, 
      querystring.stringify({
        client_id: process.env.FITBIT_CLIENT_ID,
        grant_type: 'authorization_code',
        code,
        redirect_uri: process.env.FITBIT_REDIRECT_URI
      }),
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    return {
      access_token: response.data.access_token,
      refresh_token: response.data.refresh_token,
      expires_in: response.data.expires_in,
      scope: response.data.scope,
      token_type: response.data.token_type,
      user_id: response.data.user_id
    };
  } catch (error) {
    console.error('[FITBIT] Token exchange error:', error.message);
    throw new Error('Failed to exchange authorization code for token');
  }
}

/**
 * Refresh access token using refresh token
 */
async function refreshAccessToken(refreshToken) {
  try {
    const auth = Buffer.from(
      `${process.env.FITBIT_CLIENT_ID}:${process.env.FITBIT_CLIENT_SECRET}`
    ).toString('base64');

    const response = await axios.post(FITBIT_TOKEN_URL,
      querystring.stringify({
        grant_type: 'refresh_token',
        refresh_token: refreshToken
      }),
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    return {
      access_token: response.data.access_token,
      refresh_token: response.data.refresh_token,
      expires_in: response.data.expires_in
    };
  } catch (error) {
    console.error('[FITBIT] Token refresh error:', error.message);
    throw new Error('Failed to refresh access token');
  }
}

/**
 * Fetch today's heart rate data
 */
async function getHeartRate(accessToken) {
  try {
    const response = await axios.get(
      `${FITBIT_API_URL}/1/user/-/activities/heart/date/today/1d.json`,
      {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );

    const data = response.data['activities-heart'] || [];
    if (data.length === 0) return null;

    const heartRateData = data[0];
    return {
      date: heartRateData.dateTime,
      resting_hr: heartRateData.value?.restingHeartRate || null,
      activities: heartRateData.value?.heartRateZones || []
    };
  } catch (error) {
    console.error('[FITBIT] Heart rate fetch error:', error.message);
    return null;
  }
}

/**
 * Fetch today's steps data
 */
async function getSteps(accessToken) {
  try {
    const response = await axios.get(
      `${FITBIT_API_URL}/1/user/-/activities/steps/date/today/1d.json`,
      {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );

    const data = response.data['activities-steps'] || [];
    if (data.length === 0) return null;

    return {
      date: data[0].dateTime,
      steps: parseInt(data[0].value) || 0
    };
  } catch (error) {
    console.error('[FITBIT] Steps fetch error:', error.message);
    return null;
  }
}

/**
 * Fetch today's sleep data
 */
async function getSleep(accessToken) {
  try {
    const response = await axios.get(
      `${FITBIT_API_URL}/1.2/user/-/sleep/date/today.json`,
      {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );

    const sleep = response.data.sleep || [];
    if (sleep.length === 0) return null;

    const sleepData = sleep[0];
    return {
      date: sleepData.dateOfSleep,
      duration_minutes: sleepData.duration || 0,
      start_time: sleepData.startTime,
      end_time: sleepData.endTime,
      efficiency: sleepData.efficiency || 0,
      stages: sleepData.levels?.summary || {}
    };
  } catch (error) {
    console.error('[FITBIT] Sleep fetch error:', error.message);
    return null;
  }
}

/**
 * Fetch today's activity summary
 */
async function getActivitySummary(accessToken) {
  try {
    const response = await axios.get(
      `${FITBIT_API_URL}/1/user/-/activities/date/today.json`,
      {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );

    const summary = response.data.summary || {};
    return {
      calories_burned: summary.caloriesOut || 0,
      active_minutes: summary.fairlyActiveMinutes + summary.veryActiveMinutes || 0,
      distance: summary.distance || 0,
      elevation: summary.elevation || 0,
      steps: summary.steps || 0,
      heart_rate_avg: summary.heartRateAverage || null
    };
  } catch (error) {
    console.error('[FITBIT] Activity summary fetch error:', error.message);
    return null;
  }
}

/**
 * Fetch all today's real-time health data
 */
async function getAllTodayData(accessToken) {
  try {
    const [heartRate, steps, sleep, activity] = await Promise.all([
      getHeartRate(accessToken),
      getSteps(accessToken),
      getSleep(accessToken),
      getActivitySummary(accessToken)
    ]);

    return {
      timestamp: new Date().toISOString(),
      heart_rate: heartRate,
      steps,
      sleep,
      activity,
      status: 'success'
    };
  } catch (error) {
    console.error('[FITBIT] Data fetch error:', error.message);
    throw error;
  }
}

module.exports = {
  getAuthorizationUrl,
  exchangeCodeForToken,
  refreshAccessToken,
  getHeartRate,
  getSteps,
  getSleep,
  getActivitySummary,
  getAllTodayData
};
