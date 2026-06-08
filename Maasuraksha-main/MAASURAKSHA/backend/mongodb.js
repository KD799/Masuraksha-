/**
 * MaaSuraksha — mongodb.js
 * MongoDB connection and database operations
 * Replaces sql.js with proper MongoDB integration
 */

'use strict';

const { MongoClient, ObjectId } = require('mongodb');

// MongoDB connection settings
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'maasuraksha';

let client = null;
let db = null;

/**
 * Connect to MongoDB
 */
async function connectDB() {
    if (db) return db; // Return existing connection

    try {
        client = new MongoClient(MONGO_URI);

        await client.connect();
        db = client.db(DB_NAME);

        console.log('✅ Connected to MongoDB');

        // Initialize collections and indexes
        await initCollections();

        return db;
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error);
        throw error;
    }
}

/**
 * Initialize collections with proper indexes
 */
async function initCollections() {
    try {
        // Create users collection with indexes
        const usersCollection = db.collection('users');
        await usersCollection.createIndex({ email: 1 }, { unique: true, sparse: true });
        await usersCollection.createIndex({ username: 1 }, { unique: true, sparse: true });

        // Create patients collection
        const patientsCollection = db.collection('patients');
        await patientsCollection.createIndex({ user_id: 1 });

        // Create vitals collection
        const vitalsCollection = db.collection('vitals');
        await vitalsCollection.createIndex({ patient_id: 1 });
        await vitalsCollection.createIndex({ timestamp: 1 });

        // Create alerts collection
        const alertsCollection = db.collection('alerts');
        await alertsCollection.createIndex({ patient_id: 1 });
        await alertsCollection.createIndex({ created_at: 1 });

        // Create checkins collection
        const checkinsCollection = db.collection('checkins');
        await checkinsCollection.createIndex({ patient_id: 1 });
        await checkinsCollection.createIndex({ date: 1 });

        console.log('✅ Collections and indexes initialized');
    } catch (error) {
        console.error('Error initializing collections:', error);
    }
}

/**
 * Input validation and sanitization
 * Prevents NoSQL injection attacks
 */
function sanitizeInput(input) {
    if (typeof input !== 'string') return input;

    // Remove dangerous characters and scripts
    return input
        .trim()
        .replace(/[<>\"']/g, '') // Remove quotes and angle brackets
        .substring(0, 255); // Limit length
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    return typeof password === 'string' && password.length >= 6;
}

/**
 * Get a user by email (with input validation)
 */
async function getUserByEmail(email) {
    if (!db) await connectDB();

    const cleanEmail = sanitizeInput(email).toLowerCase();
    if (!validateEmail(cleanEmail)) {
        throw new Error('Invalid email format');
    }

    return await db.collection('users').findOne({ email: cleanEmail });
}

/**
 * Get a user by username (with input validation)
 */
async function getUserByUsername(username) {
    if (!db) await connectDB();

    const cleanUsername = sanitizeInput(username).toLowerCase();
    if (cleanUsername.length < 2) {
        throw new Error('Username too short');
    }

    return await db.collection('users').findOne({ username: cleanUsername });
}

/**
 * Create a new user (with input validation)
 */
async function createUser(userData) {
    if (!db) await connectDB();

    const { name, email, username, password_hash, role = 'patient', phone, village, district } = userData;

    // Validate inputs
    if (!email || !validateEmail(email)) {
        throw new Error('Invalid email');
    }
    if (!password_hash || typeof password_hash !== 'string') {
        throw new Error('Invalid password hash');
    }
    if (!['patient', 'doctor', 'asha'].includes(role)) {
        throw new Error('Invalid role');
    }

    // Sanitize inputs
    const cleanData = {
        name: sanitizeInput(name),
        email: sanitizeInput(email).toLowerCase(),
        username: sanitizeInput(username || email).toLowerCase(),
        password_hash: password_hash, // Keep as is (already hashed)
        role: role,
        phone: sanitizeInput(phone || ''),
        village: sanitizeInput(village || ''),
        district: sanitizeInput(district || ''),
        created_at: new Date(),
        updated_at: new Date(),
        email_verified: false
    };

    // Check for duplicates
    const existingEmail = await db.collection('users').findOne({ email: cleanData.email });
    if (existingEmail) {
        throw new Error('Email already registered');
    }

    const existingUser = await db.collection('users').findOne({ username: cleanData.username });
    if (existingUser) {
        throw new Error('Username already taken');
    }

    // Insert user
    const result = await db.collection('users').insertOne(cleanData);

    return {
        id: result.insertedId.toString(),
        ...cleanData
    };
}

/**
 * Get user by ID
 */
async function getUserById(id) {
    if (!db) await connectDB();

    try {
        const objectId = new ObjectId(id);
        return await db.collection('users').findOne({ _id: objectId });
    } catch (error) {
        return null;
    }
}

/**
 * Create a patient record
 */
async function createPatient(userId) {
    if (!db) await connectDB();

    const result = await db.collection('patients').insertOne({
        user_id: new ObjectId(userId),
        weeks_pregnant: 0,
        due_date: null,
        risk_level: 'low',
        blood_group: null,
        created_at: new Date(),
        updated_at: new Date()
    });

    return result.insertedId.toString();
}

/**
 * Get patient by user ID
 */
async function getPatientByUserId(userId) {
    if (!db) await connectDB();

    try {
        const objectId = new ObjectId(userId);
        return await db.collection('patients').findOne({ user_id: objectId });
    } catch (error) {
        return null;
    }
}

/**
 * Get all users (with pagination)
 */
async function getAllUsers(limit = 100, skip = 0) {
    if (!db) await connectDB();

    return await db
        .collection('users')
        .find({})
        .limit(limit)
        .skip(skip)
        .toArray();
}

/**
 * Get collection counts
 */
async function getConts() {
    if (!db) await connectDB();

    const counts = {
        users: await db.collection('users').countDocuments(),
        patients: await db.collection('patients').countDocuments(),
        vitals: await db.collection('vitals').countDocuments(),
        alerts: await db.collection('alerts').countDocuments(),
        checkins: await db.collection('checkins').countDocuments(),
    };

    return counts;
}

/**
 * Close database connection
 */
async function closeDB() {
    if (client) {
        await client.close();
        console.log('📌 MongoDB connection closed');
    }
}

module.exports = {
    connectDB,
    closeDB,
    // User operations
    getUserByEmail,
    getUserByUsername,
    getUserById,
    createUser,
    getAllUsers,
    // Patient operations
    createPatient,
    getPatientByUserId,
    // Utilities
    getConts,
    sanitizeInput,
    validateEmail,
    validatePassword,
};
