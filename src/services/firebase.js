// Firebase Configuration and Initialization
// Using Firebase Modular SDK (v9+)

import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Firebase configuration object
// Project: smart-habit-task-assistant
const firebaseConfig = {
    apiKey: "AIzaSyAuuDWajWltlwE5bnY5qakeWW2-CCf7k9s",
    authDomain: "smart-habit-task-assistant.firebaseapp.com",
    projectId: "smart-habit-task-assistant",
    storageBucket: "smart-habit-task-assistant.firebasestorage.app",
    messagingSenderId: "30100124885",
    appId: "1:30100124885:web:79224b6fc17b924e4b9e5c",
    measurementId: "G-16J79S4L8D"
}

// Initialize Firebase app
const app = initializeApp(firebaseConfig)

// Initialize Firebase services
export const auth = getAuth(app)
export const db = getFirestore(app)

// FCM Messaging (Wrapped in try-catch as it may fail in some environments)
import { getMessaging, getToken } from 'firebase/messaging'

let messaging = null
try {
    messaging = getMessaging(app)
} catch (e) {
    console.warn('Firebase Messaging failed to initialize (supported only in secure contexts):', e)
}

export { messaging }

export const requestFCMToken = async () => {
    try {
        if (!messaging) return null

        const permission = await Notification.requestPermission()
        if (permission === 'granted') {
            const token = await getToken(messaging, {
                vapidKey: 'YOUR_VAPID_KEY_HERE' // User must provide this
            })
            console.log('FCM Token:', token)
            return token
        }
    } catch (error) {
        console.error('An error occurred while retrieving token.', error)
    }
    return null
}

console.log('[Firebase] Initialized with config projectId:', firebaseConfig.projectId)

// Export the app instance if needed elsewhere
export default app
