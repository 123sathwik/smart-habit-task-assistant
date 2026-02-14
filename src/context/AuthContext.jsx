import { createContext, useContext, useState, useEffect } from 'react'
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup
} from 'firebase/auth'
import { auth } from '../services/firebase'

// Create the Auth Context
const AuthContext = createContext({})

// Custom hook to use the auth context
export function useAuth() {
    return useContext(AuthContext)
}

// AuthProvider component to wrap the app
export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null)
    const [loading, setLoading] = useState(true)

    // Signup function
    function signup(email, password) {
        return createUserWithEmailAndPassword(auth, email, password)
    }

    // Login function
    function login(email, password) {
        return signInWithEmailAndPassword(auth, email, password)
    }

    // Google Sign-In function
    function loginWithGoogle() {
        console.log('[AuthContext] Google Sign-In initiated')
        const provider = new GoogleAuthProvider()
        return signInWithPopup(auth, provider)
            .then(async (result) => {
                console.log('[AuthContext] Google Sign-In successful:', result.user.email)

                // Check if user exists in Firestore
                const { doc, getDoc, setDoc } = await import('firebase/firestore')
                const { db } = await import('../services/firebase')

                const userRef = doc(db, 'users', result.user.uid)
                const userSnap = await getDoc(userRef)

                if (!userSnap.exists()) {
                    console.log('[AuthContext] Creating new user profile in Firestore')
                    await setDoc(userRef, {
                        email: result.user.email,
                        displayName: result.user.displayName,
                        createdAt: new Date().toISOString(),
                        photoURL: result.user.photoURL
                    })
                }

                return result
            })
            .catch((error) => {
                console.error('[AuthContext] Google Sign-In error:', error.code, error.message)
                throw error
            })
    }

    // Logout function
    function logout() {
        return signOut(auth)
    }

    // Set up auth state listener on mount
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setCurrentUser(user)
            setLoading(false)
        })

        // Cleanup subscription on unmount
        return unsubscribe
    }, [])

    // Context value
    const value = {
        currentUser,
        signup,
        login,
        loginWithGoogle,
        logout,
        loading
    }

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    )
}
