import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { createHabit, completeHabit, undoHabitCompletion, deleteHabit } from '../utils/habitService'
import AddHabitModal from '../components/AddHabitModal'
import Toast from '../components/Toast'

export default function Habits() {
    const { currentUser } = useAuth()
    const { habits, loading } = useData()
    // UI State
    const [showAddModal, setShowAddModal] = useState(false)
    const [toast, setToast] = useState(null)

    const handleCreateHabit = async (habitData) => {
        try {
            await createHabit(currentUser.uid, habitData)
            setToast({ type: 'success', message: 'Habit created successfully' })
        } catch (error) {
            console.error('Error creating habit:', error)
            setToast({ type: 'error', message: 'Failed to create habit' })
        }
    }

    const handleToggleComplete = async (habit) => {
        try {
            if (habit.completedToday) {
                await undoHabitCompletion(currentUser.uid, habit.id)
            } else {
                await completeHabit(currentUser.uid, habit.id)
                // Show celebration toast
                setToast({ type: 'success', message: 'Great job! Habit completed.' })
            }
        } catch (error) {
            console.error('Error toggling habit:', error)
            setToast({ type: 'error', message: 'Failed to update habit' })
        }
    }

    const handleDeleteHabit = async (habitId) => {
        if (!window.confirm('Are you sure you want to delete this habit? All streak data will be lost.')) return

        try {
            await deleteHabit(currentUser.uid, habitId)
            setToast({ type: 'success', message: 'Habit deleted' })
        } catch (error) {
            console.error('Error deleting habit:', error)
            setToast({ type: 'error', message: 'Failed to delete habit' })
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24">
            {/* Header */}
            <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-6 py-4">
                <div className="flex items-center justify-between max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Habits</h1>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold transition-all shadow-lg shadow-primary/20"
                    >
                        <span className="material-symbols-outlined text-xl">add</span>
                        <span className="hidden sm:inline">New Habit</span>
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-6 py-8">
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin size-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-slate-500 dark:text-slate-400">Loading habits...</p>
                    </div>
                ) : habits.length === 0 ? (
                    <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                        <div className="size-16 mx-auto mb-4 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                            <span className="material-symbols-outlined text-3xl text-slate-400">target</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No habits yet</h3>
                        <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto mb-6">
                            Start building a new habit today. Small steps lead to big changes!
                        </p>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold transition-all"
                        >
                            Create First Habit
                        </button>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                        {habits.map(habit => (
                            <div
                                key={habit.id}
                                className={`group bg-white dark:bg-slate-900 rounded-2xl border p-5 transition-all hover:shadow-lg ${habit.completedToday
                                    ? 'border-primary/50 bg-primary/5 dark:bg-primary/10'
                                    : 'border-slate-200 dark:border-slate-800 hover:border-primary/50'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    {/* Icon */}
                                    <div className={`size-12 rounded-xl flex items-center justify-center text-2xl transition-colors ${habit.completedToday
                                        ? 'bg-primary text-white shadow-lg shadow-primary/30'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                                        }`}>
                                        <span className="material-symbols-outlined">{habit.icon || 'target'}</span>
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-lg text-slate-900 dark:text-white truncate">
                                            {habit.name}
                                        </h3>
                                        <div className="flex items-center gap-3 text-sm">
                                            <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                                <span className="material-symbols-outlined text-base">local_fire_department</span>
                                                <span className="font-semibold text-slate-700 dark:text-slate-300">{habit.currentStreak || 0}</span>
                                                <span>streak</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                                <span className="material-symbols-outlined text-base">trophy</span>
                                                <span>Best: {habit.bestStreak || 0}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Button */}
                                    <button
                                        onClick={() => handleToggleComplete(habit)}
                                        className={`size-12 rounded-xl flex items-center justify-center transition-all ${habit.completedToday
                                            ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 hover:bg-emerald-600'
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-300 hover:bg-primary hover:text-white'
                                            }`}
                                        title={habit.completedToday ? "Undo completion" : "Mark complete"}
                                    >
                                        <span className="material-symbols-outlined text-2xl">
                                            {habit.completedToday ? 'check' : 'add'}
                                        </span>
                                    </button>

                                    {/* Delete Button (hover only) */}
                                    <button
                                        onClick={() => handleDeleteHabit(habit.id)}
                                        className="hidden group-hover:flex size-8 items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors absolute top-2 right-2"
                                        title="Delete Habit"
                                    >
                                        <span className="material-symbols-outlined text-lg">delete</span>
                                    </button>
                                </div>

                                {/* Progress Bar (if goal > 1) */}
                                {habit.goal > 1 && (
                                    <div className="mt-4">
                                        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                                            <span>Progress</span>
                                            <span>{habit.completedToday ? habit.goal : 0} / {habit.goal} {habit.unit}</span>
                                        </div>
                                        <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary transition-all duration-500 ease-out"
                                                style={{ width: `${habit.completedToday ? 100 : 0}%` }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Modals & Toasts */}
            <AddHabitModal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                onSubmit={handleCreateHabit}
            />
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 px-6 py-3 flex items-center justify-between z-40 max-w-4xl mx-auto">
                <Link className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" to="/dashboard">
                    <span className="material-symbols-outlined">dashboard</span>
                    <span className="text-[10px] font-bold">Dashboard</span>
                </Link>
                <Link className="flex flex-col items-center gap-1 text-primary" to="/habits">
                    <span className="material-symbols-outlined fill-1">target</span>
                    <span className="text-[10px] font-bold">Habits</span>
                </Link>
                <Link className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" to="/tasks">
                    <span className="material-symbols-outlined">list_alt</span>
                    <span className="text-[10px] font-bold">Tasks</span>
                </Link>
                <Link className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" to="/settings">
                    <span className="material-symbols-outlined">settings</span>
                    <span className="text-[10px] font-bold">Settings</span>
                </Link>
            </nav>
        </div>
    )
}
