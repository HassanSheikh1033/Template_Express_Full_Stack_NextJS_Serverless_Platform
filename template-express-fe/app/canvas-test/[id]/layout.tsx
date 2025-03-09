import { Suspense } from 'react';

function Loading() {
  return (
    <div className="flex items-center justify-center h-screen bg-gray-900">
      <div className="text-white text-center">
        <h2 className="text-2xl font-bold mb-4">Loading Canvas...</h2>
        <p>Please wait while we load your canvas</p>
      </div>
    </div>
  );
}

export default function CanvasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<Loading />}>
      {children}
    </Suspense>
  );
}
