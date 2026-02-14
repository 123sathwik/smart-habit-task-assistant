import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { useAuth } from './AuthContext'
import { subscribeHabits } from '../utils/habitService'
import { startReminderEngine, stopReminderEngine } from '../utils/reminderEngine'
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore'
import { db } from '../services/firebase'

const DataContext = createContext()

export function DataProvider({ children }) {
    const { currentUser } = useAuth()
    const [tasks, setTasks] = useState([])
    const [habits, setHabits] = useState([])
    const [loading, setLoading] = useState(true)

    // Using a ref to access latest tasks in the reminder engine closure
    const tasksRef = useRef([])

    useEffect(() => {
        if (!currentUser) {
            setTasks([])
            tasksRef.current = []
            setHabits([])
            setLoading(false)
            return
        }

        setLoading(true)
        console.log('[DataContext] Subscribing to data...')

        // Subscribe to Tasks
        const tasksRefDb = collection(db, 'users', currentUser.uid, 'tasks')
        const q = query(tasksRefDb, orderBy('createdAt', 'desc'))

        const unsubTasks = onSnapshot(q, (snap) => {
            const list = snap.docs.map(d => ({
                id: d.id,
                userId: currentUser.uid, // Add userId for reminder engine pathing
                ...d.data()
            }))

            // Update state and ref
            setTasks(list)
            tasksRef.current = list
        }, (error) => {
            console.error("Task subscription error:", error)
        })

        // Subscribe to Habits
        // Assuming habitService handles snapshot logic, but tasks is manual here for userId
        const unsubHabits = subscribeHabits(currentUser.uid, (data) => {
            setHabits(data)
            setLoading(false)
        })

        return () => {
            console.log('[DataContext] Unsubscribing...')
            unsubTasks()
            unsubHabits()
        }
    }, [currentUser])

    // Start Engine EXACTLY ONCE on mount
    useEffect(() => {
        // Pass a getter function that returns the current ref value
        startReminderEngine(() => tasksRef.current)

        return () => stopReminderEngine()
    }, []) // Empty dependency array as requested

    const value = {
        tasks,
        habits,
        loading
    }

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    )
}

export const useData = () => useContext(DataContext)
