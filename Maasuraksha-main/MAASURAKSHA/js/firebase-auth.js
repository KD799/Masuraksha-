/**
 * MaaSuraksha — firebase-auth.js
 * Firebase Authentication helpers and integration with existing JWT system
 * Provides method to convert Firebase tokens to JWT for backend use
 */

'use strict';

import { auth } from './firebase-config.js';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    sendPasswordResetEmail,
    setPersistence,
    browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

// Enable persistence
setPersistence(auth, browserLocalPersistence).catch(err => {
    console.error("Persistence error:", err);
});

const AUTH_KEY = 'ms_auth_token';
const USER_KEY = 'ms_auth_user';
const FIREBASE_USER_KEY = 'ms_firebase_user';

/**
 * Register a new user with Firebase
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {string} fullName - User full name
 * @param {string} role - User role (patient, doctor, asha)
 * @returns {Promise<Object>} Firebase user object with custom claims
 */
export async function firebaseRegister(email, password, fullName, role = 'patient') {
    try {
        // Create user in Firebase
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update profile with display name
        await updateProfile(user, {
            displayName: fullName
        });

        // Save user info to local storage
        const userInfo = {
            id: user.uid,
            email: user.email,
            name: fullName,
            role: role,
            username: email
        };

        localStorage.setItem(FIREBASE_USER_KEY, JSON.stringify(userInfo));

        // Get Firebase token
        const token = await user.getIdToken();

        // Save token to local storage
        localStorage.setItem(AUTH_KEY, token);

        // For compatibility with existing frontend, also save in user key
        localStorage.setItem(USER_KEY, JSON.stringify(userInfo));

        return {
            success: true,
            user: userInfo,
            token: token,
            uid: user.uid
        };
    } catch (error) {
        console.error("Firebase registration error:", error);
        return {
            success: false,
            error: error.message,
            code: error.code
        };
    }
}

/**
 * Login user with Firebase
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} Login result with token
 */
export async function firebaseLogin(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Get Firebase token
        const token = await user.getIdToken();

        // Fetch user role from backend API
        let userInfo = {
            id: user.uid,
            email: user.email,
            name: user.displayName || email,
            role: 'patient', // default role
            username: email
        };

        // Try to get user role from backend
        try {
            const response = await fetch('http://localhost:3001/api/auth/user-info', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                if (data.user) {
                    userInfo = { ...userInfo, ...data.user };
                }
            }
        } catch (err) {
            console.warn("Could not fetch user role from backend:", err);
            // Continue with default role
        }

        // Save to local storage
        localStorage.setItem(AUTH_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(userInfo));
        localStorage.setItem(FIREBASE_USER_KEY, JSON.stringify({
            uid: user.uid,
            email: user.email,
            emailVerified: user.emailVerified
        }));

        return {
            success: true,
            user: userInfo,
            token: token,
            uid: user.uid
        };
    } catch (error) {
        console.error("Firebase login error:", error);
        return {
            success: false,
            error: error.message,
            code: error.code
        };
    }
}

/**
 * Logout user from Firebase and clear local storage
 * @returns {Promise<Object>} Logout result
 */
export async function firebaseLogout() {
    try {
        await signOut(auth);

        // Clear local storage
        localStorage.removeItem(AUTH_KEY);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(FIREBASE_USER_KEY);

        return {
            success: true,
            message: "Logged out successfully"
        };
    } catch (error) {
        console.error("Firebase logout error:", error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Get current Firebase user auth state
 * @returns {Promise<Object>} Current user object or null
 */
export function getCurrentUser() {
    return new Promise((resolve) => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            unsubscribe();
            if (user) {
                resolve({
                    uid: user.uid,
                    email: user.email,
                    displayName: user.displayName,
                    emailVerified: user.emailVerified
                });
            } else {
                resolve(null);
            }
        });
    });
}

/**
 * Get current valid token
 * Forces token refresh if needed
 * @returns {Promise<string|null>} Current valid token or null
 */
export async function getValidToken() {
    const currentUser = auth.currentUser;
    if (!currentUser) {
        return null;
    }

    try {
        // Force refresh to get latest token
        const token = await currentUser.getIdToken(true);
        localStorage.setItem(AUTH_KEY, token);
        return token;
    } catch (error) {
        console.error("Error getting valid token:", error);
        return null;
    }
}

/**
 * Send password reset email
 * @param {string} email - User email
 * @returns {Promise<Object>} Result of password reset request
 */
export async function sendResetEmail(email) {
    try {
        await sendPasswordResetEmail(auth, email);
        return {
            success: true,
            message: "Password reset email sent"
        };
    } catch (error) {
        console.error("Password reset error:", error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Setup auth state listener
 * Called automatically on app load to sync Firebase auth state
 */
export function setupAuthListener(onAuthChange) {
    return onAuthStateChanged(auth, (user) => {
        if (user) {
            // User is signed in
            const userInfo = {
                id: user.uid,
                email: user.email,
                name: user.displayName || user.email,
                username: user.email
            };

            user.getIdToken().then(token => {
                localStorage.setItem(AUTH_KEY, token);
                localStorage.setItem(USER_KEY, JSON.stringify(userInfo));
                if (onAuthChange) onAuthChange(user, userInfo);
            });
        } else {
            // User is signed out
            localStorage.removeItem(AUTH_KEY);
            localStorage.removeItem(USER_KEY);
            localStorage.removeItem(FIREBASE_USER_KEY);
            if (onAuthChange) onAuthChange(null, null);
        }
    });
}
