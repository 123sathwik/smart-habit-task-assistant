/**
 * Global Error Logger Utility
 * Captures and logs Firebase, Auth, Firestore, and async errors
 * Provides user-friendly error messages
 */

class ErrorLogger {
    constructor() {
        this.errors = []
        this.maxErrors = 50 // Keep last 50 errors
        this.setupGlobalHandlers()
    }

    setupGlobalHandlers() {
        // Capture unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('[ErrorLogger] Unhandled Promise Rejection:', event.reason)
            this.logError(event.reason, 'Unhandled Promise')
        })

        // Capture global errors
        window.addEventListener('error', (event) => {
            console.error('[ErrorLogger] Global Error:', event.error)
            this.logError(event.error, 'Global Error')
        })
    }

    logError(error, context = 'Unknown') {
        const errorEntry = {
            timestamp: new Date().toISOString(),
            context,
            type: this.getErrorType(error),
            message: error?.message || error?.toString() || 'Unknown error',
            stack: error?.stack,
            userMessage: this.getUserFriendlyMessage(error)
        }

        // Add to errors array
        this.errors.push(errorEntry)
        if (this.errors.length > this.maxErrors) {
            this.errors.shift() // Remove oldest error
        }

        // Log to console with formatting
        console.group(`🔴 [${errorEntry.type}] ${errorEntry.context}`)
        console.error('Message:', errorEntry.message)
        console.error('User Message:', errorEntry.userMessage)
        console.error('Timestamp:', errorEntry.timestamp)
        if (errorEntry.stack) {
            console.error('Stack:', errorEntry.stack)
        }
        console.groupEnd()

        return errorEntry
    }

    getErrorType(error) {
        if (!error) return 'Unknown Error'

        const message = error.message || error.toString()
        const code = error.code || ''

        // Firebase Auth errors
        if (code.startsWith('auth/') || message.includes('Firebase Authentication')) {
            return 'Firebase Auth Error'
        }

        // Firestore errors
        if (code.startsWith('firestore/') || message.includes('Firestore')) {
            return 'Firestore Error'
        }

        // Firebase general errors
        if (code.startsWith('firebase/') || message.includes('Firebase')) {
            return 'Firebase Error'
        }

        // Network errors
        if (message.includes('network') || message.includes('Network') || code === 'unavailable') {
            return 'Network Error'
        }

        // Permission errors
        if (code === 'permission-denied') {
            return 'Permission Error'
        }

        // JavaScript errors
        if (error.name === 'TypeError') return 'Type Error'
        if (error.name === 'ReferenceError') return 'Reference Error'
        if (error.name === 'SyntaxError') return 'Syntax Error'

        return 'Application Error'
    }

    getUserFriendlyMessage(error) {
        if (!error) return 'An unexpected error occurred.'

        const message = error.message || error.toString()
        const code = error.code || ''

        // Firebase Auth errors
        const authErrors = {
            'auth/user-not-found': 'No account found with this email address.',
            'auth/wrong-password': 'Incorrect password. Please try again.',
            'auth/email-already-in-use': 'An account with this email already exists.',
            'auth/weak-password': 'Password should be at least 6 characters.',
            'auth/invalid-email': 'Please enter a valid email address.',
            'auth/user-disabled': 'This account has been disabled.',
            'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
            'auth/network-request-failed': 'Network error. Please check your connection.',
            'auth/popup-closed-by-user': 'Sign-in popup was closed. Please try again.',
            'auth/cancelled-popup-request': 'Sign-in was cancelled.',
            'auth/popup-blocked': 'Popup was blocked. Please allow popups for this site.'
        }

        if (authErrors[code]) {
            return authErrors[code]
        }

        // Firestore errors
        const firestoreErrors = {
            'permission-denied': 'You don\'t have permission to perform this action.',
            'not-found': 'The requested data was not found.',
            'already-exists': 'This item already exists.',
            'resource-exhausted': 'Too many requests. Please try again later.',
            'failed-precondition': 'Operation failed. Please try again.',
            'aborted': 'Operation was aborted. Please try again.',
            'out-of-range': 'Invalid data range.',
            'unimplemented': 'This feature is not yet available.',
            'internal': 'Internal error. Please try again.',
            'unavailable': 'Service temporarily unavailable. Please try again.',
            'data-loss': 'Data error occurred. Please contact support.'
        }

        if (firestoreErrors[code]) {
            return firestoreErrors[code]
        }

        // Network errors
        if (message.includes('network') || message.includes('Network') || code === 'unavailable') {
            return 'Network error. Please check your internet connection.'
        }

        // Generic fallback
        return 'Something went wrong. Please try again.'
    }

    getRecentErrors(count = 10) {
        return this.errors.slice(-count)
    }

    clearErrors() {
        this.errors = []
        console.log('[ErrorLogger] Error log cleared')
    }

    exportErrors() {
        return JSON.stringify(this.errors, null, 2)
    }
}

// Create singleton instance
const errorLogger = new ErrorLogger()

// Export logging function
export const logError = (error, context) => {
    return errorLogger.logError(error, context)
}

// Export utility functions
export const getRecentErrors = (count) => {
    return errorLogger.getRecentErrors(count)
}

export const clearErrorLog = () => {
    errorLogger.clearErrors()
}

export const exportErrorLog = () => {
    return errorLogger.exportErrors()
}

// Export error type checker
export const getErrorType = (error) => {
    return errorLogger.getErrorType(error)
}

// Export user-friendly message getter
export const getUserFriendlyMessage = (error) => {
    return errorLogger.getUserFriendlyMessage(error)
}

export default errorLogger
