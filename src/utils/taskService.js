import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp
} from 'firebase/firestore'
import { db } from '../services/firebase'
import { logError } from './errorLogger'

/**
 * Create a new task for a user
 * @param {string} userId - The user's ID
 * @param {object} taskData - Task data (title, priority, category, dueDate, etc.)
 * @returns {Promise<string>} - The created task ID
 */
export async function createTask(userId, taskData) {
    try {
        const tasksRef = collection(db, 'users', userId, 'tasks')
        const docRef = await addDoc(tasksRef, {
            ...taskData,
            completed: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        })
        return docRef.id
    } catch (error) {
        logError(error, 'taskService.createTask')
        throw error
    }
}

/**
 * Update an existing task
 * @param {string} userId - The user's ID
 * @param {string} taskId - The task ID to update
 * @param {object} updates - Fields to update
 * @returns {Promise<void>}
 */
export async function updateTask(userId, taskId, updates) {
    try {
        const taskRef = doc(db, 'users', userId, 'tasks', taskId)
        await updateDoc(taskRef, {
            ...updates,
            updatedAt: serverTimestamp()
        })
    } catch (error) {
        logError(error, 'taskService.updateTask')
        throw error
    }
}

/**
 * Delete a task
 * @param {string} userId - The user's ID
 * @param {string} taskId - The task ID to delete
 * @returns {Promise<void>}
 */
export async function deleteTask(userId, taskId) {
    try {
        const taskRef = doc(db, 'users', userId, 'tasks', taskId)
        await deleteDoc(taskRef)
    } catch (error) {
        logError(error, 'taskService.deleteTask')
        throw error
    }
}

/**
 * Subscribe to realtime task updates
 * @param {string} userId - The user's ID
 * @param {function} callback - Callback function that receives tasks array
 * @returns {function} - Unsubscribe function
 */
export function subscribeTasks(userId, callback) {
    try {
        const tasksRef = collection(db, 'users', userId, 'tasks')
        const q = query(tasksRef, orderBy('createdAt', 'desc'))

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const tasks = []
            snapshot.forEach((doc) => {
                tasks.push({
                    id: doc.id,
                    ...doc.data()
                })
            })
            callback(tasks)
        }, (error) => {
            logError(error, 'taskService.subscribeTasks')
        })

        return unsubscribe
    } catch (error) {
        console.error('Error subscribing to tasks:', error)
        throw error
    }
}
