import { useState, useEffect } from 'react'

export default function AddTaskModal({ isOpen, onClose, onSubmit }) {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        dueDate: '',
        reminderDate: '',
        reminderTime: '',
        priority: 'medium',
        isHabit: false
    })
    const [errors, setErrors] = useState({})
    const [touched, setTouched] = useState({})

    // Reset state when modal opens/closes
    useEffect(() => {
        if (!isOpen) {
            setFormData({
                title: '',
                description: '',
                dueDate: '',
                reminderDate: '',
                reminderTime: '',
                priority: 'medium',
                isHabit: false
            })
            setErrors({})
            setTouched({})
        }
    }, [isOpen])

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }))

        // Mark as touched
        if (!touched[name]) {
            setTouched(prev => ({ ...prev, [name]: true }))
        }

        // Real-time validation
        if (name === 'title') {
            if (!value.trim()) {
                setErrors(prev => ({ ...prev, title: 'Task title is required' }))
            } else {
                setErrors(prev => {
                    const newErrors = { ...prev }
                    delete newErrors.title
                    return newErrors
                })
            }
        }
    }

    const handleBlur = (e) => {
        const { name } = e.target
        setTouched(prev => ({ ...prev, [name]: true }))

        // Validate on blur
        if (name === 'title' && !formData.title.trim()) {
            setErrors(prev => ({ ...prev, title: 'Task title is required' }))
        }
    }

    // Derived validation correctness
    const isTitleValid = formData.title.trim().length > 0
    // Reminder is valid if BOTH fields are empty OR BOTH fields are filled
    const isReminderComplete = (!formData.reminderDate && !formData.reminderTime) ||
        (formData.reminderDate && formData.reminderTime)

    // Valid if title is present AND reminder is consistent
    const isFormValid = isTitleValid && isReminderComplete

    const handleSubmit = (e) => {
        e.preventDefault()

        if (!isFormValid) {
            // Force show errors if somehow submitted while invalid
            setTouched({ title: true, reminderDate: true, reminderTime: true })
            if (!isTitleValid) setErrors(prev => ({ ...prev, title: 'Task title is required' }))
            return
        }

        // Prepare task data
        const taskData = {
            title: formData.title.trim(),
            description: formData.description.trim(),
            priority: formData.priority,
            category: 'Personal',
            dueDate: formData.dueDate || new Date().toISOString(),
            // Only set reminderAt if both fields are provided
            reminderAt: (formData.reminderDate && formData.reminderTime)
                ? new Date(`${formData.reminderDate}T${formData.reminderTime}`).getTime() // Store timestamp
                : null,
            isHabit: formData.isHabit
        }

        onSubmit(taskData)
        onClose()
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800">
                {/* Header */}
                <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Add New Task</h2>
                    <button
                        onClick={onClose}
                        className="size-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        <span className="material-symbols-outlined text-slate-500">close</span>
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                            Task Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="e.g., Complete project proposal"
                            className={`w-full px-4 py-3 rounded-xl border ${(errors.title && touched.title)
                                ? 'border-red-500 focus:ring-red-500/20'
                                : 'border-slate-200 dark:border-slate-800 focus:ring-primary/20'
                                } bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:border-primary outline-none transition-all`}
                        />
                        {errors.title && touched.title && (
                            <p className="text-red-500 text-xs mt-1 ml-1 flex items-center gap-1">
                                <span className="material-symbols-outlined text-xs">error</span>
                                {errors.title}
                            </p>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                            Description
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Add details about this task..."
                            rows={3}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                        />
                    </div>

                    {/* Priority */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                            Priority
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {['low', 'medium', 'high'].map((priority) => (
                                <button
                                    key={priority}
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, priority }))}
                                    className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all ${formData.priority === priority
                                        ? priority === 'high'
                                            ? 'bg-red-500 text-white'
                                            : priority === 'medium'
                                                ? 'bg-orange-500 text-white'
                                                : 'bg-emerald-500 text-white'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                        }`}
                                >
                                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Due Date */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                            Due Date
                        </label>
                        <input
                            type="date"
                            name="dueDate"
                            value={formData.dueDate}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        />
                    </div>

                    {/* Reminder Date & Time */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                Reminder
                            </label>
                            {!isReminderComplete && (
                                <span className="text-[10px] text-red-500 font-medium">Both date & time required</span>
                            )}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="date"
                                name="reminderDate"
                                value={formData.reminderDate}
                                onChange={handleChange}
                                className={`px-4 py-3 rounded-xl border ${!isReminderComplete ? 'border-red-300 dark:border-red-800' : 'border-slate-200 dark:border-slate-800'
                                    } bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all`}
                            />
                            <input
                                type="time"
                                name="reminderTime"
                                value={formData.reminderTime}
                                onChange={handleChange}
                                className={`px-4 py-3 rounded-xl border ${!isReminderComplete ? 'border-red-300 dark:border-red-800' : 'border-slate-200 dark:border-slate-800'
                                    } bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all`}
                            />
                        </div>
                    </div>

                    {/* Habit Toggle */}
                    <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                        <input
                            type="checkbox"
                            name="isHabit"
                            id="isHabit"
                            checked={formData.isHabit}
                            onChange={handleChange}
                            className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary/20"
                        />
                        <label htmlFor="isHabit" className="flex-1 cursor-pointer">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">Make this a recurring habit</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Track daily progress and build streaks</p>
                        </label>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-3 rounded-xl font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!isFormValid}
                            className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all shadow-lg ${isFormValid
                                ? 'bg-primary hover:bg-primary/90 text-white shadow-primary/20'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none'
                                }`}
                        >
                            Add Task
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
