import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp,
    getDoc,
    setDoc
} from 'firebase/firestore'
import { db } from '../services/firebase'

/**
 * Get today's date string in YYYY-MM-DD format
 */
function getTodayString() {
    const today = new Date()
    return today.toISOString().split('T')[0]
}

/**
 * Calculate days between two dates
 */
function daysBetween(date1, date2) {
    const oneDay = 24 * 60 * 60 * 1000
    const d1 = new Date(date1)
    const d2 = new Date(date2)
    return Math.round((d2 - d1) / oneDay)
}

/**
 * Create a new habit for a user
 * @param {string} userId - The user's ID
 * @param {object} habitData - Habit data (name, icon, goal, etc.)
 * @returns {Promise<string>} - The created habit ID
 */
export async function createHabit(userId, habitData) {
    try {
        const habitsRef = collection(db, 'users', userId, 'habits')
        const docRef = await addDoc(habitsRef, {
            ...habitData,
            currentStreak: 0,
            bestStreak: 0,
            lastCompletedDate: null,
            completions: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        })
        return docRef.id
    } catch (error) {
        console.error('Error creating habit:', error)
        throw error
    }
}

/**
 * Mark a habit as complete for today
 * @param {string} userId - The user's ID
 * @param {string} habitId - The habit ID
 * @returns {Promise<void>}
 */
export async function completeHabit(userId, habitId) {
    try {
        const habitRef = doc(db, 'users', userId, 'habits', habitId)
        const habitDoc = await getDoc(habitRef)

        if (!habitDoc.exists()) {
            throw new Error('Habit not found')
        }

        const habitData = habitDoc.data()
        const today = getTodayString()

        // Check if already completed today
        if (habitData.lastCompletedDate === today) {
            console.log('Habit already completed today')
            return
        }

        let newStreak = 1
        let newBestStreak = habitData.bestStreak || 0

        // Calculate streak
        if (habitData.lastCompletedDate) {
            const daysSinceLastCompletion = daysBetween(habitData.lastCompletedDate, today)

            if (daysSinceLastCompletion === 1) {
                // Consecutive day - increment streak
                newStreak = (habitData.currentStreak || 0) + 1
            } else if (daysSinceLastCompletion > 1) {
                // Missed days - reset streak
                newStreak = 1
            }
        }

        // Update best streak if current streak is higher
        if (newStreak > newBestStreak) {
            newBestStreak = newStreak
        }

        // Update habit with new completion
        await updateDoc(habitRef, {
            currentStreak: newStreak,
            bestStreak: newBestStreak,
            lastCompletedDate: today,
            completions: [...(habitData.completions || []), {
                date: today,
                timestamp: new Date().toISOString()
            }],
            updatedAt: serverTimestamp()
        })
    } catch (error) {
        console.error('Error completing habit:', error)
        throw error
    }
}

/**
 * Undo today's habit completion
 * @param {string} userId - The user's ID
 * @param {string} habitId - The habit ID
 * @returns {Promise<void>}
 */
export async function undoHabitCompletion(userId, habitId) {
    try {
        const habitRef = doc(db, 'users', userId, 'habits', habitId)
        const habitDoc = await getDoc(habitRef)

        if (!habitDoc.exists()) {
            throw new Error('Habit not found')
        }

        const habitData = habitDoc.data()
        const today = getTodayString()

        // Check if completed today
        if (habitData.lastCompletedDate !== today) {
            console.log('Habit was not completed today')
            return
        }

        // Remove today's completion
        const updatedCompletions = (habitData.completions || []).filter(
            c => c.date !== today
        )

        // Recalculate streak from previous completion
        let newStreak = 0
        let newLastCompletedDate = null

        if (updatedCompletions.length > 0) {
            const sortedCompletions = updatedCompletions.sort((a, b) =>
                new Date(b.date) - new Date(a.date)
            )
            newLastCompletedDate = sortedCompletions[0].date

            // Recalculate streak
            newStreak = 1
            for (let i = 0; i < sortedCompletions.length - 1; i++) {
                const daysDiff = daysBetween(sortedCompletions[i + 1].date, sortedCompletions[i].date)
                if (daysDiff === 1) {
                    newStreak++
                } else {
                    break
                }
            }
        }

        await updateDoc(habitRef, {
            currentStreak: newStreak,
            lastCompletedDate: newLastCompletedDate,
            completions: updatedCompletions,
            updatedAt: serverTimestamp()
        })
    } catch (error) {
        console.error('Error undoing habit completion:', error)
        throw error
    }
}

/**
 * Update habit progress (for habits with goals like "8 glasses")
 * @param {string} userId - The user's ID
 * @param {string} habitId - The habit ID
 * @param {number} progress - Current progress value
 * @returns {Promise<void>}
 */
export async function updateHabitProgress(userId, habitId, progress) {
    try {
        const habitRef = doc(db, 'users', userId, 'habits', habitId)
        await updateDoc(habitRef, {
            currentProgress: progress,
            updatedAt: serverTimestamp()
        })
    } catch (error) {
        console.error('Error updating habit progress:', error)
        throw error
    }
}

/**
 * Delete a habit
 * @param {string} userId - The user's ID
 * @param {string} habitId - The habit ID
 * @returns {Promise<void>}
 */
export async function deleteHabit(userId, habitId) {
    try {
        const habitRef = doc(db, 'users', userId, 'habits', habitId)
        await deleteDoc(habitRef)
    } catch (error) {
        console.error('Error deleting habit:', error)
        throw error
    }
}

/**
 * Subscribe to realtime habit updates
 * @param {string} userId - The user's ID
 * @param {function} callback - Callback function that receives habits array
 * @returns {function} - Unsubscribe function
 */
export function subscribeHabits(userId, callback) {
    try {
        const habitsRef = collection(db, 'users', userId, 'habits')
        const q = query(habitsRef, orderBy('createdAt', 'desc'))

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const habits = []
            const today = getTodayString()

            snapshot.forEach((doc) => {
                const habitData = doc.data()

                // Check if completed today
                const completedToday = habitData.lastCompletedDate === today

                // Calculate progress percentage
                let progressPercent = 0
                if (habitData.goal && habitData.currentProgress !== undefined) {
                    progressPercent = Math.min((habitData.currentProgress / habitData.goal) * 100, 100)
                } else if (completedToday) {
                    progressPercent = 100
                }

                habits.push({
                    id: doc.id,
                    ...habitData,
                    completedToday,
                    progressPercent
                })
            })
            callback(habits)
        }, (error) => {
            console.error('Error in habit subscription:', error)
        })

        return unsubscribe
    } catch (error) {
        console.error('Error subscribing to habits:', error)
        throw error
    }
}
