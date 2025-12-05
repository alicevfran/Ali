import { GoogleGenAI } from "@google/genai";
import { Contact, RelationshipTier, Task } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateRelationshipAdvice = async (contacts: Contact[]): Promise<string> => {
  try {
    const contactsJson = JSON.stringify(contacts);
    const today = new Date().toISOString().split('T')[0];

    const prompt = `
      Bugünün tarihi: ${today}.
      Aşağıdaki kişi listesi kullanıcının sosyal çevresidir. 
      Tier 1: Çok yakın aile (her gün veya 2 günde bir aranmalı).
      Tier 2: Yakın dostlar (haftada bir aranmalı).
      Tier 3: İş/Uzak çevre (ayda bir aranmalı).

      Data: ${contactsJson}

      Lütfen bu listeyi analiz et. "lastContactDate" verisine bakarak, ihmal edilen kişileri tespit et.
      Kullanıcıya nazik ve motive edici bir dille, kimi neden araması gerektiğini söyleyen kısa bir özet metin oluştur (maksimum 3 cümle).
      Türkçe cevap ver.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "İlişki analizi şu an yapılamıyor.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Bağlantı hatası. Lütfen daha sonra tekrar deneyin.";
  }
};

export const getSafetyMessage = async (userName: string, contacts: Contact[]): Promise<string> => {
  try {
    const family = contacts.filter(c => c.tier === RelationshipTier.IMMEDIATE_FAMILY).map(c => `${c.relation} ${c.name}`).join(", ");
    
    const prompt = `
      Kullanıcı bir Alzheimer hastası olabilir ve şu an kafası karışık.
      Kullanıcının adı: ${userName}.
      Yakınları: ${family}.
      
      Ona çok sakin, güven verici, kısa ve net bir mesaj yaz.
      Korkmaması gerektiğini, güvende olduğunu ve ailesinin haberdar edildiğini söyle.
      Türkçe cevap ver.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Güvendesiniz. Lütfen sakin olun.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Güvendesiniz. Ailenize haber verildi.";
  }
};

export const parseTaskFromVoice = async (text: string): Promise<Partial<Task>> => {
  try {
    const today = new Date().toISOString();
    const prompt = `
      Şu anki tarih ve saat: ${today}.
      Kullanıcı sesli bir komut verdi: "${text}".
      
      Bu komuttan bir hatırlatıcı görev oluştur. 
      Çıktı SADECE geçerli bir JSON formatında olsun. Markdown kullanma.
      
      JSON Şeması:
      {
        "title": "Görevin başlığı",
        "date": "Görevin tarihi ve saati (Kullanıcı dostu formatta, örn: 6 Aralık 20:00)",
        "type": "medication" | "appointment" | "general" (İçeriğe göre seç)
      }
      
      Eğer tarih belirtilmemişse "Bugün" yaz.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const jsonString = response.text?.replace(/```json/g, '').replace(/```/g, '').trim();
    if (!jsonString) throw new Error("No response");
    
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Task Parse Error:", error);
    return {
      title: text,
      date: 'Bugün',
      type: 'general'
    };
  }
};