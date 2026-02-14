import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)

    const { login, loginWithGoogle } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            setError('')
            setLoading(true)
            await login(email, password)
            navigate('/dashboard')
        } catch (error) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleSignIn = async () => {
        console.log('[Login] Google Sign-In button clicked')
        try {
            setError('')
            setLoading(true)
            await loginWithGoogle()
            console.log('[Login] Google Sign-In successful, navigating to dashboard')
            navigate('/dashboard')
        } catch (error) {
            console.error('[Login] Google Sign-In failed:', error.message)
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 min-h-screen flex flex-col">
            {/* Top Navigation / Header */}
            <div className="flex items-center bg-background-light dark:bg-background-dark p-4 justify-between">
                <div className="text-slate-900 dark:text-white flex size-10 shrink-0 items-center justify-start cursor-pointer">
                    <span className="material-symbols-outlined">arrow_back</span>
                </div>
                <div className="flex-1 text-center">
                    <span className="text-primary font-bold tracking-tight text-xl">SH</span>
                </div>
                <div className="size-10"></div> {/* Spacer for centering */}
            </div>

            {/* Hero / Branding Section */}
            <div className="flex flex-col items-center px-6 pt-8 pb-4">
                <div className="w-20 h-20 rounded-xl bg-primary/20 flex items-center justify-center mb-6 border border-primary/30 shadow-lg shadow-primary/10">
                    <span className="material-symbols-outlined text-primary text-4xl">check_circle</span>
                </div>
                <h1 className="text-slate-900 dark:text-white text-3xl font-bold leading-tight tracking-tight text-center">Welcome Back</h1>
                <p className="text-slate-500 dark:text-slate-400 text-base font-normal mt-2 text-center max-w-[280px]">
                    Your habits and tasks are waiting for you to conquer them.
                </p>
            </div>

            {/* Login Form */}
            <main className="flex-1 px-6 pb-8 max-w-[480px] mx-auto w-full">
                <form className="space-y-5 mt-4" onSubmit={handleSubmit}>
                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl text-sm">
                            {error}
                        </div>
                    )}

                    {/* Email Field */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">Email Address</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                                <span className="material-symbols-outlined text-[20px]">mail</span>
                            </div>
                            <input
                                className="block w-full h-14 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                placeholder="name@example.com"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>
                    </div>

                    {/* Password Field */}
                    <div className="space-y-2">
                        <div className="flex justify-between items-center ml-1">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                            <button
                                type="button"
                                onClick={() => setError('Password reset feature coming soon!')}
                                className="text-xs font-semibold text-primary hover:underline"
                            >
                                Forgot Password?
                            </button>
                        </div>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                                <span className="material-symbols-outlined text-[20px]">lock</span>
                            </div>
                            <input
                                className="block w-full h-14 pl-11 pr-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                placeholder="••••••••"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={loading}
                            />
                            <button
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                                type="button"
                            >
                                <span className="material-symbols-outlined text-[20px]">
                                    {showPassword ? 'visibility_off' : 'visibility'}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Login Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                <span>Logging in...</span>
                            </>
                        ) : (
                            <>
                                <span>Log In</span>
                                <span className="material-symbols-outlined text-[20px]">login</span>
                            </>
                        )}
                    </button>

                    {/* Divider */}
                    <div className="relative flex items-center py-4">
                        <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                        <span className="flex-shrink mx-4 text-xs uppercase tracking-widest text-slate-400 font-semibold">Or continue with</span>
                        <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                    </div>

                    {/* Social Login */}
                    <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        disabled={loading}
                        className="w-full h-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold rounded-xl transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                        </svg>
                        <span>Continue with Google</span>
                    </button>
                </form>

                {/* Graphic Element (Abstract Decoration) */}
                <div className="mt-12 rounded-2xl h-32 w-full bg-gradient-to-br from-primary/10 via-background-dark to-primary/5 border border-primary/10 flex items-center justify-around px-8 opacity-60">
                    <div className="flex flex-col items-center">
                        <span className="text-primary/50 text-xs font-bold uppercase tracking-tighter">Habits</span>
                        <div className="w-1.5 h-10 bg-primary/40 rounded-full mt-2"></div>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-primary/50 text-xs font-bold uppercase tracking-tighter">Focus</span>
                        <div className="w-1.5 h-14 bg-primary rounded-full mt-2"></div>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-primary/50 text-xs font-bold uppercase tracking-tighter">Tasks</span>
                        <div className="w-1.5 h-8 bg-primary/20 rounded-full mt-2"></div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="p-6 text-center">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                    Don't have an account?{' '}
                    <Link className="text-primary font-bold hover:underline ml-1" to="/signup">Sign Up</Link>
                </p>
            </footer>
        </div>
    )
}
