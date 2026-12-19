import { X } from 'lucide-react'
import { useStore } from '../context/useStore'

export function Toast() {
  const { toast, dismissToast } = useStore()
  if (!toast) return null

  const toneCls =
    toast.tone === 'warn'
      ? 'bg-burgundy text-white'
      : 'bg-charcoal text-snow'

  return (
    <div
      className="fixed top-[100px] left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-50 w-[calc(100%-2rem)] max-w-sm no-print"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3 text-sm rounded-sm shadow-lg animate-fade-in ${toneCls}`}
      >
        <p className="font-normal leading-snug">{toast.message}</p>
        <div className="flex items-center gap-2 shrink-0">
          {toast.action && (
            <button
              type="button"
              onClick={toast.action.onClick}
              className="px-2.5 py-1 bg-canvas text-charcoal text-[11px] font-bold uppercase tracking-wider rounded-sm hover:bg-frost cursor-pointer"
            >
              {toast.action.label}
            </button>
          )}
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="p-1 opacity-75 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
