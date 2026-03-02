import { useEffect } from "react";

export type ConfirmModalVariant = "default" | "danger";

type Props = {
    show: boolean;

    title?: string;
    message?: string;

    /** Optional custom content area (forms, extra details, etc.) */
    children?: React.ReactNode;

    confirmText?: string;
    cancelText?: string;

    variant?: ConfirmModalVariant;

    /** Disable/lock UI while async work is happening */
    loading?: boolean;
    disabled?: boolean;

    /** Close on overlay click + ESC key */
    closeOnOverlayClick?: boolean;
    closeOnEsc?: boolean;

    /** Optional: Press Enter to confirm */
    confirmOnEnter?: boolean;

    onConfirm: () => void;
    onCancel: () => void;
};

export default function ConfirmModal({
    show,
    title = "Confirm",
    message,
    children,
    confirmText = "Confirm",
    cancelText = "Cancel",
    variant = "default",
    loading = false,
    disabled = false,
    closeOnOverlayClick = true,
    closeOnEsc = true,
    confirmOnEnter = false,
    onConfirm,
    onCancel,
}: Props) {
    const isLocked = loading || disabled;

    useEffect(() => {
        if (!show) return;

        function onKeyDown(e: KeyboardEvent) {
            if (closeOnEsc && e.key === "Escape") {
                if (!isLocked) onCancel();
                return;
            }

            if (confirmOnEnter && e.key === "Enter") {
                // avoid confirming if user is typing into a textarea
                const el = e.target as HTMLElement | null;
                const tag = el?.tagName?.toLowerCase();
                if (tag === "textarea") return;

                if (!isLocked) onConfirm();
            }
        }

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [show, closeOnEsc, confirmOnEnter, isLocked, onCancel, onConfirm]);

    if (!show) return null;

    const confirmBtnClass =
        variant === "danger"
            ? "bg-red-600 hover:bg-red-700"
            : "bg-blue-600 hover:bg-blue-700";

    return (
        <div className="fixed inset-0 z-[60]">
            <div
                className="absolute inset-0 bg-black/50"
                onClick={() => {
                    if (!closeOnOverlayClick) return;
                    if (isLocked) return;
                    onCancel();
                }}
            />

            <div className="absolute inset-0 flex items-center justify-center p-4">
                <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl">
                    {/* Header */}
                    <div className="flex items-start justify-between border-b border-gray-200 px-6 py-4">
                        <div className="min-w-0">
                            <div className="text-lg font-semibold text-gray-900">{title}</div>
                            {message ? (
                                <div className="mt-1 text-sm text-gray-600 whitespace-pre-line">
                                    {message}
                                </div>
                            ) : null}
                        </div>

                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isLocked}
                            className="ml-4 rounded-lg px-2 py-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                            aria-label="Close"
                            title="Close"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Body */}
                    {children ? (
                        <div className="px-6 py-5">{children}</div>
                    ) : null}

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-2 border-t border-gray-200 px-6 py-4">
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isLocked}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            {cancelText}
                        </button>

                        <button
                            type="button"
                            onClick={onConfirm}
                            disabled={isLocked}
                            className={`rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${confirmBtnClass}`}
                        >
                            {loading ? "Please wait..." : confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}