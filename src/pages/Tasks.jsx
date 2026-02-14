import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { createTask, updateTask, deleteTask } from '../utils/taskService'
import AddTaskModal from '../components/AddTaskModal'
import Toast from '../components/Toast'

export default function Tasks() {
    const { currentUser } = useAuth()
    const { tasks, loading } = useData()
    // Local UI state Only
    const [filter, setFilter] = useState('all') // 'all', 'pending', 'completed'
    const [searchQuery, setSearchQuery] = useState('')
    const [showAddTaskModal, setShowAddTaskModal] = useState(false)
    const [toast, setToast] = useState(null)

    // Filter and search tasks
    const filteredTasks = tasks.filter(task => {
        const matchesFilter =
            filter === 'all' ? true :
                filter === 'completed' ? task.completed :
                    !task.completed

        const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()))

        return matchesFilter && matchesSearch
    })

    // Handlers
    const handleTaskSubmit = async (taskData) => {
        try {
            await createTask(currentUser.uid, taskData)
            setToast({ type: 'success', message: 'Task created successfully' })
        } catch (error) {
            console.error('Error creating task:', error)
            setToast({ type: 'error', message: 'Failed to create task' })
        }
    }

    const handleToggleTask = async (taskId, currentStatus) => {
        try {
            await updateTask(currentUser.uid, taskId, {
                completed: !currentStatus
            })
        } catch (error) {
            console.error('Error updating task:', error)
            setToast({ type: 'error', message: 'Failed to update task' })
        }
    }

    const handleDeleteTask = async (taskId) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return

        try {
            await deleteTask(currentUser.uid, taskId)
            setToast({ type: 'success', message: 'Task deleted' })
        } catch (error) {
            console.error('Error deleting task:', error)
            setToast({ type: 'error', message: 'Failed to delete task' })
        }
    }

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'text-red-500 bg-red-50 dark:bg-red-500/10'
            case 'medium': return 'text-orange-500 bg-orange-50 dark:bg-orange-500/10'
            case 'low': return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
            default: return 'text-slate-500 bg-slate-50 dark:bg-slate-500/10'
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24">
            {/* Header */}
            <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-6 py-4">
                <div className="flex items-center justify-between max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tasks</h1>
                    <button
                        onClick={() => setShowAddTaskModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold transition-all shadow-lg shadow-primary/20"
                    >
                        <span className="material-symbols-outlined text-xl">add</span>
                        <span className="hidden sm:inline">New Task</span>
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">

                {/* Search and Filter */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        />
                    </div>

                    <div className="flex p-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                        {['all', 'pending', 'completed'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`flex-1 px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${filter === f
                                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Task List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin size-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-slate-500 dark:text-slate-400">Loading tasks...</p>
                    </div>
                ) : filteredTasks.length === 0 ? (
                    <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                        <div className="size-16 mx-auto mb-4 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                            <span className="material-symbols-outlined text-3xl text-slate-400">assignment</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No tasks found</h3>
                        <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                            {searchQuery
                                ? "Try adjusting your search or filters"
                                : "You don't have any tasks yet. Create one to get started!"}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredTasks.map(task => (
                            <div
                                key={task.id}
                                className={`group bg-white dark:bg-slate-900 rounded-xl border p-4 transition-all hover:shadow-md ${task.completed
                                    ? 'border-slate-200 dark:border-slate-800 opacity-75'
                                    : 'border-slate-200 dark:border-slate-800 hover:border-primary/50'
                                    }`}
                            >
                                <div className="flex items-start gap-4">
                                    {/* Checkbox */}
                                    <button
                                        onClick={() => handleToggleTask(task.id, task.completed)}
                                        className={`mt-1 size-6 rounded-full border-2 flex items-center justify-center transition-colors ${task.completed
                                            ? 'bg-primary border-primary text-white'
                                            : 'border-slate-300 dark:border-slate-600 hover:border-primary'
                                            }`}
                                    >
                                        {task.completed && <span className="material-symbols-outlined text-sm font-bold">check</span>}
                                    </button>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className={`font-semibold truncate ${task.completed
                                                ? 'text-slate-500 dark:text-slate-400 line-through'
                                                : 'text-slate-900 dark:text-white'
                                                }`}>
                                                {task.title}
                                            </h3>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getPriorityColor(task.priority)}`}>
                                                {task.priority}
                                            </span>
                                        </div>

                                        {task.description && (
                                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-2 line-clamp-2">
                                                {task.description}
                                            </p>
                                        )}

                                        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                                            {task.dueDate && (
                                                <div className="flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-sm">calendar_today</span>
                                                    <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                                                </div>
                                            )}
                                            {task.reminderAt && (
                                                <div className="flex items-center gap-1 text-primary">
                                                    <span className="material-symbols-outlined text-sm">notifications</span>
                                                    <span>
                                                        {task.reminderAt.toDate
                                                            ? task.reminderAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                                            : new Date(task.reminderAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                                        }
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <button
                                        onClick={() => handleDeleteTask(task.id)}
                                        className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-500 transition-all"
                                        title="Delete Task"
                                    >
                                        <span className="material-symbols-outlined">delete</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Modals & Toasts */}
            <AddTaskModal
                isOpen={showAddTaskModal}
                onClose={() => setShowAddTaskModal(false)}
                onSubmit={handleTaskSubmit}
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
                <Link className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" to="/habits">
                    <span className="material-symbols-outlined">target</span>
                    <span className="text-[10px] font-bold">Habits</span>
                </Link>
                <Link className="flex flex-col items-center gap-1 text-primary" to="/tasks">
                    <span className="material-symbols-outlined fill-1">list_alt</span>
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
