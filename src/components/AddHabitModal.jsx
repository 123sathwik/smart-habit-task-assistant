import { useState } from 'react'

export default function AddHabitModal({ isOpen, onClose, onSubmit }) {
    const [formData, setFormData] = useState({
        name: '',
        goal: 1,
        unit: 'times',
        icon: 'target'
    })
    const [error, setError] = useState('')

    const icons = ['target', 'fitness_center', 'water_drop', 'book', 'bed', 'restaurant', 'meditation', 'savings']

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!formData.name.trim()) {
            setError('Habit name is required')
            return
        }
        onSubmit({
            name: formData.name.trim(),
            goal: parseInt(formData.goal) || 1,
            unit: formData.unit.trim() || 'times',
            icon: formData.icon
        })
        handleClose()
    }

    const handleClose = () => {
        setFormData({
            name: '',
            goal: 1,
            unit: 'times',
            icon: 'target'
        })
        setError('')
        onClose()
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-sm w-full border border-slate-200 dark:border-slate-800">
                <div className="p-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">New Habit</h2>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Icon Selection */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Icon</label>
                            <div className="flex flex-wrap gap-2">
                                {icons.map(icon => (
                                    <button
                                        key={icon}
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, icon }))}
                                        className={`size-10 rounded-xl flex items-center justify-center transition-all ${formData.icon === icon
                                                ? 'bg-primary text-white shadow-lg shadow-primary/25 scale-110'
                                                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                            }`}
                                    >
                                        <span className="material-symbols-outlined">{icon}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Name */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Habit Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => {
                                    setFormData(prev => ({ ...prev, name: e.target.value }))
                                    setError('')
                                }}
                                placeholder="e.g., Read 30 minutes"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-white placeholder:text-slate-400"
                                autoFocus
                            />
                            {error && <p className="text-red-500 text-xs mt-1 font-medium">{error}</p>}
                        </div>

                        {/* Goal */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Daily Goal</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={formData.goal}
                                    onChange={(e) => setFormData(prev => ({ ...prev, goal: e.target.value }))}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Unit</label>
                                <input
                                    type="text"
                                    value={formData.unit}
                                    onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                                    placeholder="times"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900 dark:text-white placeholder:text-slate-400"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="flex-1 px-4 py-3 rounded-xl font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="flex-1 px-4 py-3 rounded-xl font-semibold bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all transform hover:scale-[1.02]"
                            >
                                Create Habit
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
