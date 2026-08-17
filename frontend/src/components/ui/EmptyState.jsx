import { FolderOpen } from 'lucide-react';

export function EmptyState({ icon: Icon = FolderOpen, title = 'No items found', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-gray-400" />
      </div>
      <p className="text-base font-semibold text-gray-900 mb-1">{title}</p>
      {message && <p className="text-sm text-gray-500 mb-4 max-w-xs">{message}</p>}
      {action}
    </div>
  );
}
