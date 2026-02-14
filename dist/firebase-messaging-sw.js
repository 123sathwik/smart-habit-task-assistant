// Scripts for firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker by passing in the messagingSenderId.
firebase.initializeApp({
    apiKey: "AIzaSyAuuDWajWltlwE5bnY5qakeWW2-CCf7k9s",
    authDomain: "smart-habit-task-assistant.firebaseapp.com",
    projectId: "smart-habit-task-assistant",
    storageBucket: "smart-habit-task-assistant.firebasestorage.app",
    messagingSenderId: "30100124885",
    appId: "1:30100124885:web:79224b6fc17b924e4b9e5c",
    measurementId: "G-16J79S4L8D"
});

// Retrieve an instance of Firebase Messaging so that it can handle background messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    // Customize notification here if needed
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/vite.svg'
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});
