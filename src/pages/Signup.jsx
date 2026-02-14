import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)

    const { signup, loginWithGoogle } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            setError('')
            setLoading(true)
            await signup(email, password)
            navigate('/dashboard')
        } catch (error) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleSignIn = async () => {
        console.log('[Signup] Google Sign-In button clicked')
        try {
            setError('')
            setLoading(true)
            await loginWithGoogle()
            console.log('[Signup] Google Sign-In successful, navigating to dashboard')
            navigate('/dashboard')
        } catch (error) {
            console.error('[Signup] Google Sign-In failed:', error.message)
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="relative flex h-full min-h-screen w-full flex-col bg-glow overflow-x-hidden bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 font-display">
            {/* Header / Top Bar */}
            <div className="flex items-center p-4 justify-between">
                <Link to="/" className="text-slate-900 dark:text-white flex size-10 shrink-0 items-center justify-center hover:bg-primary/10 rounded-full transition-colors">
                    <span className="material-symbols-outlined">arrow_back</span>
                </Link>
                <div className="flex items-center gap-2">
                    <div className="size-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
                        <span className="material-symbols-outlined text-white text-xl">auto_awesome</span>
                    </div>
                    <span className="font-bold text-lg tracking-tight">Smart Assistant</span>
                </div>
                <div className="size-10"></div> {/* Spacer for centering */}
            </div>

            <div className="flex flex-col px-6 pt-8 pb-4 max-w-md mx-auto w-full">
                <h1 className="text-slate-900 dark:text-white tracking-tight text-3xl font-bold leading-tight text-center">Create Account</h1>
                <p className="text-slate-500 dark:text-slate-400 text-base font-normal leading-normal pt-2 text-center">Start building better habits today.</p>
            </div>

            {/* Signup Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-6 py-4 max-w-md mx-auto w-full">
                {/* Error Message */}
                {error && (
                    <div className="bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl text-sm">
                        {error}
                    </div>
                )}

                {/* Full Name */}
                <div className="flex flex-col w-full">
                    <label className="text-slate-700 dark:text-slate-300 text-sm font-semibold leading-normal pb-2 px-1">Full Name</label>
                    <div className="relative group">
                        <input
                            className="form-input flex w-full rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 focus:border-primary h-14 placeholder:text-slate-400 dark:placeholder:text-slate-600 px-4 transition-all"
                            placeholder="John Doe"
                            type="text"
                        />
                        <span className="material-symbols-outlined absolute right-4 top-4 text-green-500 text-xl">check_circle</span>
                    </div>
                </div>

                {/* Email Address */}
                <div className="flex flex-col w-full">
                    <label className="text-slate-700 dark:text-slate-300 text-sm font-semibold leading-normal pb-2 px-1">Email Address</label>
                    <div className="relative">
                        <input
                            className="form-input flex w-full rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 focus:border-primary h-14 placeholder:text-slate-400 dark:placeholder:text-slate-600 px-4 transition-all"
                            placeholder="name@example.com"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>
                </div>

                {/* Password */}
                <div className="flex flex-col w-full">
                    <label className="text-slate-700 dark:text-slate-300 text-sm font-semibold leading-normal pb-2 px-1">Password</label>
                    <div className="relative">
                        <input
                            className="w-full h-14 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                            placeholder="••••••••"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            disabled={loading}
                        />
                        <button
                            onClick={() => setShowPassword(!showPassword)}
                            type="button"
                            className="absolute right-4 top-4 text-slate-400 hover:text-primary transition-colors"
                        >
                            <span className="material-symbols-outlined">
                                {showPassword ? 'visibility_off' : 'visibility'}
                            </span>
                        </button>
                    </div>
                    {/* Validation Hint */}
                    <div className="mt-3 flex items-center gap-2 px-1">
                        <div className="flex gap-1 flex-1">
                            <div className="h-1.5 flex-1 rounded-full bg-primary"></div>
                            <div className="h-1.5 flex-1 rounded-full bg-primary"></div>
                            <div className="h-1.5 flex-1 rounded-full bg-primary/20"></div>
                            <div className="h-1.5 flex-1 rounded-full bg-primary/20"></div>
                        </div>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Moderate</span>
                    </div>
                </div>

                {/* CTA Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-14 mt-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-primary/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            <span>Creating Account...</span>
                        </>
                    ) : (
                        <>
                            <span>Sign Up</span>
                            <span className="material-symbols-outlined text-xl">arrow_forward</span>
                        </>
                    )}
                </button>

                {/* Divider */}
                <div className="flex items-center gap-4 my-4">
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
                    <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">OR</span>
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
                </div>

                {/* Social Login */}
                <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="w-full h-14 flex items-center justify-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all font-medium text-slate-700 dark:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <img
                        alt="Google Logo"
                        className="w-6 h-6"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBNp_5tARPtdFvixCDslVvZ__MqXOvQHhh3Uu7P8gegK_pPbhGhW_o7zPvOFn62xcUE_et7CXT6biIqfKZVfQ0dhfEq4_DSG-N76iqCBf_ekN-KD7P21unoVFrSW-VZbWgcU3eMIV1Cj1fmyN1WSQkD7IN7BACLtXvBRKCk3MSVRW_boDpNsjSRo4zPw2Nmghn-6_eO0bsP9MfQO_HpTsfrHXnQ5mHmNJDftUnU9y4yJNH_4QqKp8kNXSESlUmBA6TBZaPiRvC3KyoQ"
                    />
                    <span>Continue with Google</span>
                </button>

                {/* Terms */}
                <p className="text-[12px] text-slate-500 dark:text-slate-500 text-center mt-2 px-4 leading-relaxed">
                    By signing up, you agree to our{' '}
                    <a className="text-primary hover:underline" href="#">Terms of Service</a>
                    {' '}and{' '}
                    <a className="text-primary hover:underline" href="#">Privacy Policy</a>.
                </p>
            </form>

            {/* Footer Link */}
            <div className="mt-auto pb-10 pt-6 px-6 text-center">
                <p className="text-slate-600 dark:text-slate-400 font-medium">
                    Already have an account?{' '}
                    <Link className="text-primary font-bold hover:underline ml-1" to="/">Log In</Link>
                </p>
            </div>
        </div>
    )
}
