import { AlertCircle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import { FeedbackMessage } from '../types/study';

interface ToastBannerProps {
  feedback: FeedbackMessage | null;
  onDismiss: () => void;
  onUndoDelete?: () => void;
}

export function ToastBanner({ feedback, onDismiss, onUndoDelete }: ToastBannerProps) {
  if (!feedback) return null;

  const styles = {
    success: {
      wrapper: 'bg-blue-50 border-blue-200 text-blue-950',
      icon: <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />,
    },
    info: {
      wrapper: 'bg-slate-50 border-slate-200 text-slate-900',
      icon: <Info className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />,
    },
    warning: {
      wrapper: 'bg-amber-50 border-amber-200 text-amber-950',
      icon: <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />,
    },
    error: {
      wrapper: 'bg-red-50 border-red-200 text-red-950',
      icon: <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />,
    },
  }[feedback.type];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-between gap-4 px-4 py-3 border rounded-xl text-sm transition-opacity duration-150 ${styles.wrapper}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {styles.icon}
        <p className="font-medium truncate">{feedback.text}</p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {feedback.undoTask && onUndoDelete && (
          <button
            type="button"
            onClick={onUndoDelete}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 text-slate-500 hover:text-slate-800 rounded-md transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
