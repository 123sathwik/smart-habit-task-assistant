import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from './context/AuthContext'
import { DataProvider } from './context/DataContext'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Habits from './pages/Habits'
import Tasks from './pages/Tasks'
import Settings from './pages/Settings'
import PrivateRoute from './components/PrivateRoute'

function App() {
    const { currentUser } = useAuth()

    // Start reminder engine once globally
    useEffect(() => {
        if (!currentUser) return

        // FIX 2: DEFAULT SETTINGS INIT
        if (localStorage.getItem("notificationsEnabled") === null)
            localStorage.setItem("notificationsEnabled", "true");

        if (localStorage.getItem("reminderSoundEnabled") === null)
            localStorage.setItem("reminderSoundEnabled", "true");

        // Request permission immediately on load - FIX 6
        // Request permission immediately on load - FIX 6
        if ("Notification" in window) {
            Notification.requestPermission().then(p => {
                console.log("[Notification] Permission:", p);
            });
        }
    }, [currentUser])

    // Fixed 'Enable Notifications' button for testing
    // Renders a fixed button to force user gesture
    const renderDebugButton = () => {
        if (!("Notification" in window)) return null;
        if (Notification.permission === "granted") return null;

        return (
            <button
                onClick={() => Notification.requestPermission()}
                style={{
                    position: 'fixed',
                    top: '10px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 9999,
                    padding: '10px 20px',
                    background: '#f43f5e',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
            >
                Enable Notifications
            </button>
        )
    }

    // Audio Unlock & Global Test Hooks
    useEffect(() => {
        const unlock = () => {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            if (ctx.state === "suspended") ctx.resume();
            console.log("[Audio] unlocked");
            window.removeEventListener("click", unlock);
        };

        window.addEventListener("click", unlock);

        // Debug Hook
        if (currentUser) {
            window.testAlarmNow = async () => {
                const { triggerReminder } = await import('./utils/reminderEngine')
                console.log("[TestHarness] Manually triggering debug alarm")
                triggerReminder({
                    title: "DEBUG TEST ALARM"
                })
            }
        }
    }, [currentUser])

    return (
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <DataProvider>
                {renderDebugButton()}
                <Routes>
                    <Route path="/" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route
                        path="/dashboard"
                        element={
                            <PrivateRoute>
                                <Dashboard />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/habits"
                        element={
                            <PrivateRoute>
                                <Habits />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/tasks"
                        element={
                            <PrivateRoute>
                                <Tasks />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/settings"
                        element={
                            <PrivateRoute>
                                <Settings />
                            </PrivateRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </DataProvider>
        </BrowserRouter>
    )
}

export default App
