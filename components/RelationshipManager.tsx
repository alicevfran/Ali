import React, { useState } from 'react';
import { Contact, RelationshipTier } from '../types';
import { generateRelationshipAdvice } from '../services/geminiService';
import { Phone, MessageCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface RelationshipManagerProps {
  contacts: Contact[];
  onUpdateContact: (id: string) => void;
}

export const RelationshipManager: React.FC<RelationshipManagerProps> = ({ contacts, onUpdateContact }) => {
  const [advice, setAdvice] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleAnalysis = async () => {
    setLoading(true);
    const result = await generateRelationshipAdvice(contacts);
    setAdvice(result);
    setLoading(false);
  };

  const getTierLabel = (tier: RelationshipTier) => {
    switch (tier) {
      case RelationshipTier.IMMEDIATE_FAMILY: return "Aile (1. Derece)";
      case RelationshipTier.CLOSE_FRIENDS: return "Dostlar (2. Derece)";
      case RelationshipTier.NETWORK: return "Çevre (3. Derece)";
    }
  };

  const getUrgencyColor = (contact: Contact) => {
    const daysSince = (new Date().getTime() - new Date(contact.lastContactDate).getTime()) / (1000 * 3600 * 24);
    let threshold = 30;
    if (contact.tier === RelationshipTier.IMMEDIATE_FAMILY) threshold = 2;
    if (contact.tier === RelationshipTier.CLOSE_FRIENDS) threshold = 7;
    
    if (daysSince > threshold) return "bg-red-50 border-red-200";
    if (daysSince > threshold / 2) return "bg-yellow-50 border-yellow-200";
    return "bg-white border-gray-100";
  };

  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-2xl font-bold mb-2">Sosyal Asistan</h2>
        <p className="opacity-90 mb-4">İlişkilerinizi canlı tutmak için öneriler.</p>
        
        {advice ? (
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/20">
            <p className="text-sm leading-relaxed">{advice}</p>
          </div>
        ) : (
          <button 
            onClick={handleAnalysis}
            disabled={loading}
            className="flex items-center space-x-2 bg-white text-indigo-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            {loading ? <RefreshCw className="animate-spin" size={20} /> : <AlertCircle size={20} />}
            <span>Analiz Et & Öner</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        {[RelationshipTier.IMMEDIATE_FAMILY, RelationshipTier.CLOSE_FRIENDS, RelationshipTier.NETWORK].map(tier => (
          <div key={tier}>
            <h3 className="text-lg font-bold text-gray-800 mb-3 px-1">{getTierLabel(tier)}</h3>
            <div className="space-y-3">
              {contacts.filter(c => c.tier === tier).map(contact => (
                <div key={contact.id} className={`p-4 rounded-xl border shadow-sm flex items-center space-x-4 ${getUrgencyColor(contact)}`}>
                  <img src={contact.photoUrl} alt={contact.name} className="w-12 h-12 rounded-full object-cover" />
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{contact.name}</h4>
                    <p className="text-xs text-gray-500">Son görüşme: {contact.lastContactDate}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => onUpdateContact(contact.id)}
                      className="p-2 bg-indigo-100 text-indigo-600 rounded-full hover:bg-indigo-200"
                      title="Görüştüm olarak işaretle"
                    >
                      <MessageCircle size={18} />
                    </button>
                    <a href={`tel:${contact.phoneNumber}`} className="p-2 bg-green-100 text-green-600 rounded-full hover:bg-green-200">
                      <Phone size={18} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
