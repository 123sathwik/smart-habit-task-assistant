import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import {
    requestNotificationPermission,
    startReminderEngine,
    stopReminderEngine
} from '../utils/reminderEngine'

export default function Settings() {
    const { currentUser, logout } = useAuth()
    const { tasks } = useData()

    // Preferences State
    const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
        return localStorage.getItem('notificationsEnabled') === 'true'
    })
    const [reminderSoundEnabled, setReminderSoundEnabled] = useState(() => {
        return localStorage.getItem('reminderSoundEnabled') === 'true'
    })
    const [reminderEnabled, setReminderEnabled] = useState(() => {
        const val = localStorage.getItem('reminderEnabled')
        return val === null ? true : val === 'true'
    })

    // Handlers
    const handleNotificationToggle = () => {
        const newState = !notificationsEnabled
        setNotificationsEnabled(newState)
        localStorage.setItem('notificationsEnabled', newState)
        if (newState) {
            requestNotificationPermission()
        }
    }

    const handleSoundToggle = () => {
        const newState = !reminderSoundEnabled
        setReminderSoundEnabled(newState)
        localStorage.setItem('reminderSoundEnabled', newState)
    }

    const handleToggleReminderPref = () => {
        const newState = !reminderEnabled
        setReminderEnabled(newState)
        localStorage.setItem('reminderEnabled', newState)

        if (newState) {
            startReminderEngine(() => tasks || [])
        } else {
            stopReminderEngine()
        }
    }

    const handleTestNotification = async () => {
        if (Notification.permission === 'granted') {
            new Notification('Test Notification', {
                body: 'This is a test notification from the Smart Habit Task Assistant.'
            })
        } else {
            const granted = await requestNotificationPermission()
            if (granted) {
                new Notification('Test Notification', {
                    body: 'Permission granted! Test notification.'
                })
            } else {
                alert('Notification permission denied.')
            }
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24">
            {/* Header */}
            <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-6 py-4">
                <div className="flex items-center justify-between max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-xl mx-auto px-6 py-8 space-y-6">

                {/* Account Section */}
                <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">account_circle</span>
                        Account
                    </h2>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Signed in as</p>
                            <p className="font-semibold text-slate-900 dark:text-white">{currentUser?.email}</p>
                        </div>
                        <div className="size-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                            <span className="material-symbols-outlined">person</span>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full py-3 rounded-xl font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                    >
                        Sign Out
                    </button>
                </section>

                {/* App Preferences */}
                <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">tune</span>
                        Preferences
                    </h2>
                    <section className="px-6 py-4 space-y-6">

                        {/* General Reminders Toggle */}
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                    <span className="material-symbols-outlined">schedule</span>
                                </div>
                                <div>
                                    <p className="font-bold text-sm">Enable Reminders</p>
                                    <p className="text-xs text-slate-500">Turn off all background checks</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={reminderEnabled}
                                    onChange={handleToggleReminderPref}
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                        </div>

                        {/* Notification Toggle */}
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                                    <span className="material-symbols-outlined">notifications</span>
                                </div>
                                <div>
                                    <p className="font-bold text-sm">Push Notifications</p>
                                    <p className="text-xs text-slate-500">Receive alerts for tasks</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={notificationsEnabled}
                                    onChange={handleNotificationToggle}
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-500/20 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                            </label>
                        </div>

                        {/* Sound Toggle */}
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
                                    <span className="material-symbols-outlined">volume_up</span>
                                </div>
                                <div>
                                    <p className="font-bold text-sm">Sound Effects</p>
                                    <p className="text-xs text-slate-500">Play sound on reminder</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={reminderSoundEnabled}
                                    onChange={handleSoundToggle}
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-500/20 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                            </label>
                        </div>

                        {/* Test Actions */}
                        <div className="pt-4">
                            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Debug Actions</h2>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={handleTestNotification}
                                    className="py-2.5 px-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-sm font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                                >
                                    Test Notification
                                </button>
                            </div>
                        </div>

                    </section>
                </section>
            </main>

            {/* Bottom Navigation Bar */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800/50 px-6 py-3 flex items-center justify-between z-40">
                <Link className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" to="/dashboard">
                    <span className="material-symbols-outlined">dashboard</span>
                    <span className="text-[10px] font-bold">Dashboard</span>
                </Link>
                <Link className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" to="/habits">
                    <span className="material-symbols-outlined">target</span>
                    <span className="text-[10px] font-bold">Habits</span>
                </Link>
                <Link className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" to="/tasks">
                    <span className="material-symbols-outlined">list_alt</span>
                    <span className="text-[10px] font-bold">Tasks</span>
                </Link>
                <Link className="flex flex-col items-center gap-1 text-primary" to="/settings">
                    <span className="material-symbols-outlined fill-1">settings</span>
                    <span className="text-[10px] font-bold">Settings</span>
                </Link>
            </nav>
        </div>
    )
}
