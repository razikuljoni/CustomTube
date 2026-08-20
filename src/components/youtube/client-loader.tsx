'use client';

import dynamic from 'next/dynamic';

const AppShell = dynamic(() => import('./app-shell'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex items-center gap-3">
        <div className="bg-red-600 rounded-lg p-1.5">
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white"><path d="M8 5v14l11-7z" /></svg>
        </div>
        <span className="text-lg font-semibold tracking-tight">CustomTube</span>
      </div>
    </div>
  ),
});

export default function ClientLoader() {
  return <AppShell />;
}
