import { Component } from 'react'

class ErrorBoundary extends Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false, error: null }
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error }
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo)
    }

    // FIX 8: Safe Message
    getUserFriendlyMessage(error) {
        if (!error) return "Unknown error";
        if (typeof error === "string") return error;
        return error.message || "Unexpected error";
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="p-4 bg-red-50 text-red-900 border border-red-200 rounded">
                    <h2 className="font-bold">Something went wrong</h2>
                    <p>{this.getUserFriendlyMessage(this.state.error)}</p>
                    <button
                        className="mt-2 px-4 py-2 bg-red-100 rounded hover:bg-red-200"
                        onClick={() => this.setState({ hasError: false })}
                    >
                        Try Again
                    </button>
                    <button
                        className="mt-2 ml-2 px-4 py-2 bg-slate-100 rounded hover:bg-slate-200"
                        onClick={() => window.location.href = '/'}
                    >
                        Go Home
                    </button>
                </div>
            )
        }
        return this.props.children
    }
}

export default ErrorBoundary
