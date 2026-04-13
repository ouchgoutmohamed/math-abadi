import React from 'react';
import { AlertCircle, Inbox, Loader2 } from 'lucide-react';

export const AdminLoadingState: React.FC<{ message: string }> = ({ message }) => (
  <div className="py-20 flex flex-col items-center justify-center gap-4">
    <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
    <p className="text-sm text-zinc-500 font-medium">{message}</p>
  </div>
);

export const AdminErrorState: React.FC<{ message: string; onRetry?: () => void }> = ({
  message,
  onRetry,
}) => (
  <div className="py-16 px-6 flex flex-col items-center justify-center gap-4 text-center">
    <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
      <AlertCircle className="w-6 h-6" />
    </div>
    <p className="text-sm text-zinc-600 max-w-md">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold hover:bg-zinc-800"
      >
        Réessayer
      </button>
    )}
  </div>
);

export const AdminEmptyState: React.FC<{ message: string }> = ({ message }) => (
  <div className="py-16 px-6 flex flex-col items-center justify-center gap-4 text-center">
    <div className="w-14 h-14 rounded-full bg-zinc-100 text-zinc-400 flex items-center justify-center">
      <Inbox className="w-6 h-6" />
    </div>
    <p className="text-sm text-zinc-500">{message}</p>
  </div>
);
