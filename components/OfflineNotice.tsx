
import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

export const OfflineNotice: React.FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div 
      className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium uppercase tracking-wider ${isOnline ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}
      role="status"
      aria-live="polite"
    >
      {isOnline ? (
        <><Wifi size={10} aria-hidden="true" /> Online</>
      ) : (
        <><WifiOff size={10} aria-hidden="true" /> Offline</>
      )}
    </div>
  );
};
