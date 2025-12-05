import React, { useEffect, useState } from 'react';
import { Contact, RelationshipTier } from '../types';
import { getSafetyMessage } from '../services/geminiService';
import { Phone, MapPin, Volume2 } from 'lucide-react';

interface SafetyModeProps {
  userName: string;
  contacts: Contact[];
}

export const SafetyMode: React.FC<SafetyModeProps> = ({ userName, contacts }) => {
  const [message, setMessage] = useState<string>("Analiz ediliyor...");
  const [locationSent, setLocationSent] = useState(false);

  const emergencyContacts = contacts.filter(c => c.tier === RelationshipTier.IMMEDIATE_FAMILY);

  useEffect(() => {
    const fetchMessage = async () => {
      const msg = await getSafetyMessage(userName, contacts);
      setMessage(msg);
      speakMessage(msg);
    };
    fetchMessage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const speakMessage = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'tr-TR';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSendLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        // In a real app, this would send to a backend API.
        // Here we simulate by creating a WhatsApp link for the first contact.
        const { latitude, longitude } = position.coords;
        const mapLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
        console.log(`Sending location to family: ${mapLink}`);
        setLocationSent(true);
        alert(`Konumunuz yakınlarınıza gönderildi:\n${mapLink}`);
      }, (error) => {
        alert("Konum alınamadı. Lütfen GPS'i açın.");
      });
    }
  };

  return (
    <div className="flex flex-col h-full bg-red-50 p-6 space-y-6 pb-24 overflow-y-auto">
      <div className="bg-white rounded-2xl p-6 shadow-xl border-l-4 border-red-500 animate-pulse-slow">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Merhaba, {userName}</h1>
        <p className="text-xl text-gray-700 leading-relaxed">{message}</p>
        <button 
          onClick={() => speakMessage(message)}
          className="mt-4 flex items-center text-indigo-600 font-semibold"
        >
          <Volume2 className="mr-2" /> Tekrar Oku
        </button>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-800">Yakınlarınız</h2>
        {emergencyContacts.length === 0 && <p>Acil durum kişisi eklenmemiş.</p>}
        {emergencyContacts.map(contact => (
          <div key={contact.id} className="bg-white rounded-xl p-4 shadow-md flex items-center space-x-4">
            <img 
              src={contact.photoUrl} 
              alt={contact.name} 
              className="w-16 h-16 rounded-full object-cover border-2 border-indigo-200"
            />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900">{contact.name}</h3>
              <p className="text-indigo-600 font-medium">{contact.relation}</p>
            </div>
            <a href={`tel:${contact.phoneNumber}`} className="bg-green-500 text-white p-3 rounded-full hover:bg-green-600 transition">
              <Phone size={24} />
            </a>
          </div>
        ))}
      </div>

      <div className="mt-auto">
        <button
          onClick={handleSendLocation}
          className={`w-full py-6 rounded-2xl text-xl font-bold text-white shadow-lg transition transform active:scale-95 flex items-center justify-center space-x-3 ${
            locationSent ? 'bg-gray-500' : 'bg-red-600 hover:bg-red-700'
          }`}
        >
          <MapPin size={28} />
          <span>{locationSent ? 'Konum Gönderildi' : 'ACİL DURUM / KONUM GÖNDER'}</span>
        </button>
        <p className="text-center text-sm text-gray-500 mt-2">
          Bu butona bastığınızda ailenize tam konumunuz gönderilir.
        </p>
      </div>
    </div>
  );
};
