"use client";

import React from "react";
import { authFetch } from "@/lib/auth";
import { Lock, CheckCircle, Loader2, XCircle, Eye, EyeOff } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:3000";

/** Map API error codes to user-friendly messages */
const ERROR_MESSAGES: Record<number, string> = {
    1018: "Please enter your current password.",
    1019: "Please enter a new password.",
    1020: "Please confirm your new password.",
    1021: "Old password and new password cannot be the same.",
    1022: "The old password you entered is incorrect.",
};

export default function SecuritySection() {
    const [current, setCurrent] = React.useState("");
    const [next, setNext] = React.useState("");
    const [confirm, setConfirm] = React.useState("");
    const [showPasswords, setShowPasswords] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [statusMessage, setStatusMessage] = React.useState<string | null>(
        null,
    );
    const [isError, setIsError] = React.useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        setIsError(false);

        if (!next || next !== confirm) {
            setIsError(true);
            setStatusMessage("New and confirm passwords do not match.");
            return;
        }

        const raw = localStorage.getItem("auth");
        const auth = raw ? JSON.parse(raw) : null;
        const customerId = auth?.customerId;

        if (!customerId) {
            setIsError(true);
            setStatusMessage("Missing authentication. Please log in again.");
            return;
        }

        setLoading(true);
        try {
            const res = await authFetch(
                `${API_BASE}/customer/${customerId}/update_password`,
                {
                    method: "PUT",
                    body: JSON.stringify({
                        oldPassword: current,
                        newPassword: next,
                        confirmPassword: confirm,
                    }),
                },
            );

            const contentType = res.headers.get("content-type") || "";
            const data = contentType.includes("application/json")
                ? await res.json().catch(() => ({}))
                : {};

            if (!res.ok || data.ack === "failure") {
                const errorCode = data?.error?.code;
                const backendMessage =
                    (errorCode && ERROR_MESSAGES[errorCode]) ||
                    data?.error?.message ||
                    "Failed to update password.";
                throw new Error(backendMessage);
            }

            setStatusMessage("Password updated successfully!");
            setIsError(false);
            setCurrent("");
            setNext("");
            setConfirm("");
        } catch (err: any) {
            setStatusMessage(err?.message || "Failed to update password.");
            setIsError(true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="wcm-account-panel wcm-account-security">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <Lock className="w-5 h-5 text-[#065975]" />
                        Change your password
                    </h3>
                    <p className="text-sm text-slate-500">
                        Choose a strong password you do not use elsewhere.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="wcm-account-password-form">
                <label>Current password<input autoComplete="current-password" value={current} onChange={e=>setCurrent(e.target.value)} type={showPasswords?"text":"password"} required/></label>
                <label>New password<input autoComplete="new-password" value={next} onChange={e=>setNext(e.target.value)} type={showPasswords?"text":"password"} required/></label>
                <label>Confirm new password<input autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} type={showPasswords?"text":"password"} required/></label>
                <button type="button" className="wcm-account-textlink" aria-pressed={showPasswords} onClick={()=>setShowPasswords(v=>!v)}>{showPasswords?<EyeOff size={17}/>:<Eye size={17}/>} {showPasswords?"Hide passwords":"Show passwords"}</button>
                <div className="wcm-account-password-actions">
                    <button
                        disabled={loading}
                        className="wcm-account-primary"
                    >
                        {loading && (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        Update password
                    </button>

                    {statusMessage && (
                        <div role={isError?"alert":"status"}
                            className={`text-sm flex items-center gap-2 ${
                                isError ? "text-red-600" : "text-green-600"
                            }`}
                        >
                            {isError ? (
                                <XCircle className="w-4 h-4" />
                            ) : (
                                <CheckCircle className="w-4 h-4" />
                            )}
                            {statusMessage}
                        </div>
                    )}
                </div>
            </form>
        </section>
    );
}