import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createTask, updateTask, deleteTask, subscribeTasks } from '../utils/taskService'
import { completeHabit, undoHabitCompletion, subscribeHabits } from '../utils/habitService'
import AddTaskModal from '../components/AddTaskModal'

export default function Dashboard() {
    const { currentUser } = useAuth()
    const [tasks, setTasks] = useState([])
    const [habits, setHabits] = useState([])
    const [loading, setLoading] = useState(true)
    const [showAddTaskModal, setShowAddTaskModal] = useState(false)

    // Refs for context if needed for other features, but voice is gone
    const tasksRef = useRef([])
    const habitsRef = useRef([])

    // Sync refs
    useEffect(() => {
        tasksRef.current = tasks
        habitsRef.current = habits
    }, [tasks, habits])

    // Subscribe to realtime task updates
    useEffect(() => {
        if (!currentUser) return

        const unsubscribe = subscribeTasks(currentUser.uid, (updatedTasks) => {
            setTasks(updatedTasks)
            setLoading(false)
        })

        return () => unsubscribe()
    }, [currentUser])

    // Subscribe to realtime habit updates
    useEffect(() => {
        if (!currentUser) return

        const unsubscribe = subscribeHabits(currentUser.uid, (updatedHabits) => {
            setHabits(updatedHabits)
        })

        return () => unsubscribe()
    }, [currentUser])

    // Handle task creation - open modal
    const handleAddTask = () => {
        console.log('[Dashboard] Add Task button clicked - opening modal')
        setShowAddTaskModal(true)
    }

    // Handle task submission from modal
    const handleTaskSubmit = async (taskData) => {
        console.log('[Dashboard] Task submit from modal:', taskData)
        if (!currentUser) return

        try {
            await createTask(currentUser.uid, taskData)
            console.log('[Dashboard] Task created successfully:', taskData.title)
        } catch (error) {
            console.error('[Dashboard] Error adding task:', error)
        }
    }

    // Handle task completion toggle
    const handleToggleTask = async (taskId, currentStatus) => {
        console.log('[Dashboard] Toggle Task clicked:', taskId, 'Current status:', currentStatus)
        if (!currentUser) return

        try {
            await updateTask(currentUser.uid, taskId, {
                completed: !currentStatus
            })
            console.log('[Dashboard] Task toggled successfully:', taskId, 'New status:', !currentStatus)
        } catch (error) {
            console.error('[Dashboard] Error toggling task:', error)
        }
    }

    // Handle task deletion
    const handleDeleteTask = async (taskId) => {
        console.log('[Dashboard] Delete Task clicked:', taskId)
        if (!currentUser) return

        try {
            await deleteTask(currentUser.uid, taskId)
            console.log('[Dashboard] Task deleted successfully:', taskId)
        } catch (error) {
            console.error('[Dashboard] Error deleting task:', error)
        }
    }

    // Handle habit completion
    const handleCompleteHabit = async (habitId) => {
        console.log('[Dashboard] Complete Habit clicked:', habitId)
        if (!currentUser) return

        try {
            await completeHabit(currentUser.uid, habitId)
            console.log('[Dashboard] Habit completed successfully:', habitId)
        } catch (error) {
            console.error('[Dashboard] Error completing habit:', error)
        }
    }

    // Handle habit undo
    const handleUndoHabit = async (habitId) => {
        console.log('[Dashboard] Undo Habit clicked:', habitId)
        if (!currentUser) return

        try {
            await undoHabitCompletion(currentUser.uid, habitId)
            console.log('[Dashboard] Habit undo successful:', habitId)
        } catch (error) {
            console.error('[Dashboard] Error undoing habit:', error)
        }
    }

    // Group tasks by priority
    const highPriorityTasks = tasks.filter(t => t.priority === 'high' && !t.completed)
    const mediumPriorityTasks = tasks.filter(t => t.priority === 'medium' && !t.completed)
    const completedTasks = tasks.filter(t => t.completed)

    // Calculate stats
    const totalTasks = tasks.length
    const completedTasksCount = completedTasks.length
    const activeHabitsCount = habits.length
    const bestStreak = habits.reduce((max, h) => Math.max(max, h.bestStreak || 0), 0)

    return (
        <div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 min-h-screen pb-24">
            {/* Top Section: Header & Search */}
            <header className="p-6 pb-4">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <div className="size-12 rounded-full overflow-hidden border-2 border-primary/30 bg-primary/10 flex items-center justify-center">
                            <span className="material-symbols-outlined text-primary text-2xl">person</span>
                        </div>
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                                {new Date().getHours() < 12 ? 'Good Morning' : new Date().getHours() < 18 ? 'Good Afternoon' : 'Good Evening'},
                            </p>
                            <h1 className="text-xl font-bold tracking-tight">
                                {currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User'}
                            </h1>
                        </div>
                    </div>
                    <button
                        onClick={() => alert('Notifications feature coming soon!')}
                        className="size-10 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                    >
                        <span className="material-symbols-outlined">notifications</span>
                    </button>
                </div>

                {/* Search Bar */}
                <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                    <input
                        className="w-full bg-white dark:bg-slate-900/50 border-none rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-primary text-sm shadow-sm"
                        placeholder="Search tasks or habits..."
                        type="text"
                    />
                </div>
            </header>

            {/* Summary Cards Grid */}
            <section className="px-6 py-2">
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800/50">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="material-symbols-outlined text-primary text-xl">assignment</span>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Tasks</p>
                        </div>
                        <div className="flex items-end justify-between">
                            <p className="text-2xl font-bold">{totalTasks}</p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800/50">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="material-symbols-outlined text-emerald-500 text-xl">check_circle</span>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Completed</p>
                        </div>
                        <div className="flex items-end justify-between">
                            <p className="text-2xl font-bold">{completedTasksCount}</p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800/50">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="material-symbols-outlined text-orange-500 text-xl">bolt</span>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Habits</p>
                        </div>
                        <div className="flex items-end justify-between">
                            <p className="text-2xl font-bold">{activeHabitsCount}</p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800/50">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="material-symbols-outlined text-rose-500 text-xl">local_fire_department</span>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Best Streak</p>
                        </div>
                        <div className="flex items-end justify-between">
                            <p className="text-2xl font-bold">{bestStreak}<span className="text-sm font-medium text-slate-400 ml-1">days</span></p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Habit Tracker: Horizontal Scroll */}
            <section className="mt-8">
                <div className="px-6 flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold">Habit Tracker</h2>
                    <button
                        onClick={() => alert('Habit details page coming soon!')}
                        className="text-primary text-sm font-semibold hover:underline"
                    >
                        View All
                    </button>
                </div>
                <div className="flex overflow-x-auto px-6 gap-4 no-scrollbar">
                    {habits.length === 0 ? (
                        <div className="w-full text-center py-8 text-slate-400">
                            <p className="text-sm">No habits yet. Start building better habits today!</p>
                        </div>
                    ) : (
                        habits.map((habit) => (
                            <div key={habit.id} className="flex-shrink-0 w-32 bg-white dark:bg-slate-900 p-4 rounded-2xl flex flex-col items-center border border-slate-100 dark:border-slate-800/50">
                                <div className="relative size-14 mb-3">
                                    <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                                        <circle className="stroke-slate-100 dark:stroke-slate-800" cx="18" cy="18" fill="none" r="16" strokeWidth="3"></circle>
                                        <circle
                                            className="stroke-primary"
                                            cx="18"
                                            cy="18"
                                            fill="none"
                                            r="16"
                                            strokeDasharray={`${habit.progressPercent || 0}, 100`}
                                            strokeLinecap="round"
                                            strokeWidth="3"
                                        ></circle>
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="material-symbols-outlined text-primary">{habit.icon || 'check_circle'}</span>
                                    </div>
                                </div>
                                <p className="text-sm font-bold mb-1">{habit.name}</p>
                                {habit.completedToday ? (
                                    <>
                                        <span className="text-[10px] text-emerald-500 mb-3 font-bold flex items-center gap-0.5">
                                            <span className="material-symbols-outlined text-[12px]">check</span>
                                            {habit.currentStreak > 0 ? `${habit.currentStreak} day streak!` : 'Completed'}
                                        </span>
                                        <button
                                            onClick={() => handleUndoHabit(habit.id)}
                                            className="w-full py-1.5 bg-primary/20 text-primary text-xs font-bold rounded-lg"
                                        >
                                            Undo
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-[10px] text-slate-400 mb-3 font-medium">
                                            {habit.currentStreak > 0 ? `${habit.currentStreak} day streak` : 'Start today!'}
                                        </span>
                                        <button
                                            onClick={() => handleCompleteHabit(habit.id)}
                                            className="w-full py-1.5 bg-primary text-white text-xs font-bold rounded-lg"
                                        >
                                            Mark Done
                                        </button>
                                    </>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </section>

            {/* Task List */}
            <section className="mt-8 px-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold">Daily Tasks</h2>
                    <div className="flex gap-2">
                        <button
                            onClick={() => alert('Task filtering coming soon!')}
                            className="size-8 flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                            <span className="material-symbols-outlined text-lg">filter_list</span>
                        </button>
                        <button
                            onClick={handleAddTask}
                            className="size-8 flex items-center justify-center bg-primary rounded-lg text-white"
                        >
                            <span className="material-symbols-outlined text-lg">add</span>
                        </button>
                    </div>
                </div>

                {/* Priority Categories */}
                <div className="space-y-6">
                    {/* High Priority */}
                    {highPriorityTasks.length > 0 && (
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-1 h-4 bg-primary rounded-full"></div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">High Priority</h3>
                            </div>
                            <div className="space-y-3">
                                {highPriorityTasks.map((task) => (
                                    <div key={task.id} className="group relative bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800/50 flex items-center gap-4">
                                        <input
                                            className="size-5 rounded border-slate-300 dark:border-slate-700 text-primary focus:ring-primary dark:bg-slate-800"
                                            type="checkbox"
                                            checked={task.completed}
                                            onChange={() => handleToggleTask(task.id, task.completed)}
                                        />
                                        <div className="flex-1">
                                            <p className="text-sm font-bold">{task.title}</p>
                                            <div className="flex items-center gap-3 mt-1">
                                                {task.dueDate && (
                                                    <span className="text-[10px] flex items-center gap-1 text-primary font-medium">
                                                        <span className="material-symbols-outlined text-[12px]">calendar_today</span>
                                                        {new Date(task.dueDate).toLocaleDateString()}
                                                    </span>
                                                )}
                                                {task.category && (
                                                    <span className="text-[10px] px-1.5 py-0.5 bg-primary/10 text-primary rounded-md font-bold uppercase">{task.category}</span>
                                                )}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteTask(task.id)}
                                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <span className="material-symbols-outlined text-slate-300 hover:text-red-500">delete</span>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Medium Priority */}
                    {mediumPriorityTasks.length > 0 && (
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-1 h-4 bg-slate-400 rounded-full"></div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Medium Priority</h3>
                            </div>
                            <div className="space-y-3">
                                {mediumPriorityTasks.map((task) => (
                                    <div key={task.id} className="group relative bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800/50 flex items-center gap-4">
                                        <input
                                            className="size-5 rounded border-slate-300 dark:border-slate-700 text-primary focus:ring-primary dark:bg-slate-800"
                                            type="checkbox"
                                            checked={task.completed}
                                            onChange={() => handleToggleTask(task.id, task.completed)}
                                        />
                                        <div className="flex-1">
                                            <p className="text-sm font-bold">{task.title}</p>
                                            <div className="flex items-center gap-3 mt-1">
                                                {task.dueDate && (
                                                    <span className="text-[10px] flex items-center gap-1 text-slate-500 font-medium">
                                                        <span className="material-symbols-outlined text-[12px]">calendar_today</span>
                                                        {new Date(task.dueDate).toLocaleDateString()}
                                                    </span>
                                                )}
                                                {task.category && (
                                                    <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-md font-bold uppercase">{task.category}</span>
                                                )}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteTask(task.id)}
                                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <span className="material-symbols-outlined text-slate-300 hover:text-red-500">delete</span>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Completed Tasks */}
                    {completedTasks.length > 0 && (
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-1 h-4 bg-emerald-500 rounded-full"></div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Completed</h3>
                            </div>
                            <div className="space-y-3">
                                {completedTasks.map((task) => (
                                    <div key={task.id} className="group relative bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800/50 flex items-center gap-4">
                                        <input
                                            checked
                                            className="size-5 rounded border-slate-300 dark:border-slate-700 text-primary focus:ring-primary dark:bg-slate-800"
                                            type="checkbox"
                                            onChange={() => handleToggleTask(task.id, task.completed)}
                                        />
                                        <div className="flex-1">
                                            <p className="text-sm font-bold line-through text-slate-400">{task.title}</p>
                                            <div className="flex items-center gap-3 mt-1">
                                                <span className="text-[10px] flex items-center gap-1 text-slate-400 font-medium">
                                                    <span className="material-symbols-outlined text-[12px]">calendar_today</span> Completed
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteTask(task.id)}
                                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <span className="material-symbols-outlined text-slate-300 hover:text-red-500">delete</span>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* Bottom Navigation Bar */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800/50 px-6 py-3 flex items-center justify-between z-40">
                <Link className="flex flex-col items-center gap-1 text-primary" to="/dashboard">
                    <span className="material-symbols-outlined fill-1">dashboard</span>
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
                <Link className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" to="/settings">
                    <span className="material-symbols-outlined">settings</span>
                    <span className="text-[10px] font-bold">Settings</span>
                </Link>
            </nav>

            {/* Add Task Modal */}
            <AddTaskModal
                isOpen={showAddTaskModal}
                onClose={() => setShowAddTaskModal(false)}
                onSubmit={handleTaskSubmit}
            />
        </div>
    )
}
