import { doc, updateDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { getAuth } from "firebase/auth";

let engineStarted = false; // Guard flag to prevent multiple starts
const SNOOZE_TIME_MS = 5 * 60 * 1000; // 5 minutes

export function playAlarmSound() {
    try {
        const audio = new window.Audio("/sounds/alarm.mp3");

        console.log("[Audio] loading:", audio.src);

        audio.addEventListener("canplaythrough", () => {
            audio.play().catch(() => fallbackBeep());
        });

        audio.addEventListener("error", () => {
            console.warn("[Audio] file load failed — fallback beep");
            fallbackBeep();
        });

    } catch {
        fallbackBeep();
    }
}

function fallbackBeep() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.start();
    setTimeout(() => osc.stop(), 250);
}

export function startReminderEngine(getTasks) {
    if (engineStarted) {
        console.log("[ReminderEngine] Already running");
        return;
    }

    engineStarted = true; // Mark engine as started
    console.log("[ReminderEngine] Started");

    // Interval check for reminders
    setInterval(() => {
        const tasks = getTasks();
        if (!tasks) return;

        checkReminders(tasks);
    }, 1000); // Check every 1 second
}

async function checkReminders(tasks) {
    const user = getAuth().currentUser;
    if (!user) return;

    const now = Date.now();

    for (const task of tasks) {
        // Check if reminder matches and hasn't been triggered yet
        if (task.reminderAt && now >= task.reminderAt && !task.completed && !task._triggered && !task._autoCompleted) {
            console.log("[ReminderEngine] Triggering:", task.id);

            // Play Sound using safe method
            playAlarmSound();

            // Show Notification
            showNotification(task.title, task.id, user.uid);

            // Mark locally as triggered
            task._triggered = true;

            try {
                const ref = doc(db, "users", user.uid, "tasks", task.id);

                await updateDoc(ref, {
                    completed: true,
                    completedAt: new Date().toISOString()
                });

                task._autoCompleted = true;
                console.log("[AutoComplete] Success:", task.id);
            } catch (e) {
                console.error("[AutoComplete] Update failed:", task.id, e.message);
            }
        }
    }
}

function showNotification(title, taskId, userId) {
    console.log("[Reminder] FIRE:", title);

    // Fallback Alert
    if (!("Notification" in window)) {
        alert("🔔 Reminder: " + title);
        return;
    }

    if (Notification.permission === "granted") {
        spawnNotification(title, taskId, userId);
    } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then(p => {
            if (p === "granted") {
                spawnNotification(title, taskId, userId);
            } else {
                alert("🔔 Reminder: " + title);
            }
        });
    } else {
        alert("🔔 Reminder: " + title);
    }
}

function spawnNotification(title, taskId, userId) {
    const n = new Notification("Task Reminder", {
        body: title,
        icon: "/vite.svg",
        requireInteraction: true // Keep open until user interacts
    });

    // Handle Click (Snooze Logic)
    n.onclick = () => {
        console.log("Notification clicked - Snoozing reminder...");
        n.close();
        snoozeTask(userId, taskId);
    };
}

async function snoozeTask(userId, taskId) {
    try {
        const ref = doc(db, "users", userId, "tasks", taskId);
        const newTime = Date.now() + SNOOZE_TIME_MS;

        await updateDoc(ref, {
            completed: false,
            completedAt: null,
            reminderAt: newTime,
        });
        console.log(`[Snooze] Task ${taskId} snoozed for 5 minutes.`);

        alert("Task snoozed for 5 minutes.");
    } catch (e) {
        console.error("[Snooze] Failed to snooze task:", e);
        alert("Failed to snooze task.");
    }
}

export function stopReminderEngine() {
    engineStarted = false;
    console.log("[ReminderEngine] Stopped");
}

export async function requestNotificationPermission() {
    if (!('Notification' in window)) return false;
    const p = await Notification.requestPermission();
    return p === 'granted';
}
