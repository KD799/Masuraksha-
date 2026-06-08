/**
 * MaaSuraksha — firebase-verify.js
 * Firebase token verification (without Firebase Admin SDK)
 * Verifies Firebase ID tokens using Google's public certificates
 */

'use strict';

const https = require('https');
const crypto = require('crypto');

const GOOGLE_CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const FIREBASE_PROJECT_ID = 'maasuraksha-60acd';

let cachedCerts = null;
let certsCacheTime = null;
const CACHE_DURATION = 3600000; // 1 hour

/**
 * Fetch Google's public certificates
 * @returns {Promise<Object>} Certificate key ID -> public key map
 */
async function getGoogleCerts() {
    // Use cache if available and not expired
    if (cachedCerts && certsCacheTime && Date.now() - certsCacheTime < CACHE_DURATION) {
        return cachedCerts;
    }

    return new Promise((resolve, reject) => {
        https.get(GOOGLE_CERTS_URL, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    cachedCerts = JSON.parse(data);
                    certsCacheTime = Date.now();
                    resolve(cachedCerts);
                } catch (err) {
                    reject(new Error('Failed to parse certificates: ' + err.message));
                }
            });
        }).on('error', reject);
    });
}

/**
 * Verify Firebase ID token
 * @param {string} idToken - Firebase ID token from client
 * @returns {Promise<Object>} Decoded token payload if valid
 */
async function verifyFirebaseToken(idToken) {
    try {
        // Decode token header and payload without verification
        const parts = idToken.split('.');
        if (parts.length !== 3) {
            throw new Error('Invalid token format');
        }

        const header = JSON.parse(Buffer.from(parts[0], 'base64').toString('utf-8'));
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'));
        const signature = parts[2];

        // Verify token expiration
        if (payload.exp && Date.now() >= payload.exp * 1000) {
            throw new Error('Token expired');
        }

        // Verify issuer
        const expectedIssuer = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;
        if (payload.iss !== expectedIssuer) {
            throw new Error('Invalid token issuer');
        }

        // Verify audience (should be project ID)
        if (payload.aud !== FIREBASE_PROJECT_ID) {
            throw new Error('Invalid token audience');
        }

        // Get signing certificate
        const certs = await getGoogleCerts();
        const kid = header.kid;
        if (!kid || !certs[kid]) {
            throw new Error('Unable to find certificate for token');
        }

        // Verify signature
        const cert = certs[kid];
        const verifier = crypto.createVerify('RSA-SHA256');
        verifier.update(`${parts[0]}.${parts[1]}`);

        if (!verifier.verify(cert, signature, 'base64')) {
            throw new Error('Invalid token signature');
        }

        // Token is valid!
        return payload;
    } catch (error) {
        throw new Error(`Token verification failed: ${error.message}`);
    }
}

/**
 * Extract Firebase user from token
 * @param {string} idToken - Firebase ID token
 * @returns {Promise<Object>} User object { uid, email, emailVerified, displayName }
 */
async function getFirebaseUser(idToken) {
    const payload = await verifyFirebaseToken(idToken);
    return {
        uid: payload.sub,
        email: payload.email,
        emailVerified: payload.email_verified || false,
        displayName: payload.name || null
    };
}

module.exports = { verifyFirebaseToken, getFirebaseUser };
