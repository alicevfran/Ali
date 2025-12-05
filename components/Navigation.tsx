import React from 'react';
import { ViewState } from '../types';
import { Home, Users, HeartPulse, MapPin, ShieldAlert } from 'lucide-react';

interface NavigationProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  const navItems: { id: ViewState; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Özet', icon: <Home size={24} /> },
    { id: 'relationships', label: 'Çevre', icon: <Users size={24} /> },
    { id: 'health', label: 'Sağlık', icon: <HeartPulse size={24} /> },
    { id: 'memories', label: 'Anılar', icon: <MapPin size={24} /> },
    { id: 'safety', label: 'Acil', icon: <ShieldAlert size={24} className="text-red-500" /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe shadow-lg z-50">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
              currentView === item.id ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {item.icon}
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
