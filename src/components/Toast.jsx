import { useState, useEffect } from 'react'

/**
 * Toast Notification Component
 * Displays user-friendly error and success messages
 */
export default function Toast({ message, type = 'error', duration = 5000, onClose }) {
    const [isVisible, setIsVisible] = useState(true)

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(false)
            setTimeout(() => onClose?.(), 300) // Wait for fade out animation
        }, duration)

        return () => clearTimeout(timer)
    }, [duration, onClose])

    const handleClose = () => {
        setIsVisible(false)
        setTimeout(() => onClose?.(), 300)
    }

    const typeStyles = {
        error: {
            bg: 'bg-red-500',
            icon: 'error',
            iconColor: 'text-white'
        },
        success: {
            bg: 'bg-emerald-500',
            icon: 'check_circle',
            iconColor: 'text-white'
        },
        warning: {
            bg: 'bg-orange-500',
            icon: 'warning',
            iconColor: 'text-white'
        },
        info: {
            bg: 'bg-blue-500',
            icon: 'info',
            iconColor: 'text-white'
        }
    }

    const style = typeStyles[type] || typeStyles.error

    return (
        <div
            className={`fixed top-4 right-4 z-50 transition-all duration-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
                }`}
        >
            <div className={`${style.bg} text-white rounded-xl shadow-lg p-4 pr-12 max-w-md flex items-start gap-3`}>
                <span className={`material-symbols-outlined ${style.iconColor} text-2xl flex-shrink-0`}>
                    {style.icon}
                </span>
                <p className="text-sm font-medium leading-relaxed">{message}</p>
                <button
                    onClick={handleClose}
                    className="absolute top-3 right-3 text-white/80 hover:text-white transition-colors"
                >
                    <span className="material-symbols-outlined text-xl">close</span>
                </button>
            </div>
        </div>
    )
}
