"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

type FAQ = { question: string; answer: string; keywords: string };

const content: Record<"en" | "hi", FAQ[]> = {
  en: [
    { question: "What is this website for?", answer: "This website presents a professional profile and general educational information about legal concepts, courts and public legal resources. It is not an advertisement or a promise of legal services.", keywords: "website purpose profile information" },
    { question: "Does the website or chatbot provide legal advice?", answer: "No. Website content and chatbot replies are general information only. They do not assess individual facts, recommend a legal strategy, calculate case-specific deadlines or replace advice from an independently chosen advocate.", keywords: "legal advice chatbot AI individual case" },
    { question: "Does sending a message create an advocate-client relationship?", answer: "No. Visiting the website, sending an email, using WhatsApp or submitting an enquiry does not by itself create an advocate-client relationship or confirm that instructions have been accepted.", keywords: "relationship representation enquiry email whatsapp" },
    { question: "Can I upload or send case documents here?", answer: "Do not upload or send confidential, privileged, identity, financial or case-related documents through this public website, chatbot, WhatsApp or ordinary email. Keep relevant records private and discuss a secure method directly with an advocate if appropriate.", keywords: "documents upload privacy confidential files" },
    { question: "How do appointment requests work?", answer: "The appointment page displays office-published slots when available. You can request a 30-minute consultation in person or online. Every request remains pending until the office separately confirms it.", keywords: "appointment booking consultation request" },
    { question: "Is my appointment confirmed as soon as I submit the form?", answer: "No. Submitting the form is only a request. Do not make travel or other arrangements until you receive a separate confirmation from the office.", keywords: "appointment confirmed pending slot" },
    { question: "Where can I verify current laws and court information?", answer: "Use official primary sources such as India Code for central legislation, the Supreme Court of India, the Delhi High Court and eCourts Services. Rules and procedures can change, so check the current official material.", keywords: "official law sources India Code court eCourts" },
    { question: "Is the information assistant a person, and does it save my chat?", answer: "Ashu AI is an automated information assistant. It may use a locally curated knowledge library and, only if configured by the website operator, an AI service. The website's stated implementation does not save chatbot transcripts in its database. Do not enter personal or confidential information.", keywords: "AI assistant chatbot transcript privacy OpenAI" },
    { question: "What should I do if a matter is urgent or time-sensitive?", answer: "Do not rely on this website or chatbot to protect a deadline or respond to an emergency. Consult an independently chosen advocate promptly and verify any applicable dates or procedures through official sources.", keywords: "urgent deadline limitation emergency" },
  ],
  hi: [
    { question: "यह वेबसाइट किस उद्देश्य से बनाई गई है?", answer: "यह वेबसाइट व्यावसायिक परिचय और कानूनी अवधारणाओं, न्यायालयों तथा सार्वजनिक कानूनी स्रोतों की सामान्य शैक्षिक जानकारी प्रस्तुत करती है। यह विज्ञापन या कानूनी सेवाओं का आश्वासन नहीं है।", keywords: "वेबसाइट उद्देश्य परिचय जानकारी" },
    { question: "क्या वेबसाइट या चैटबॉट कानूनी सलाह देता है?", answer: "नहीं। वेबसाइट की सामग्री और चैटबॉट के उत्तर केवल सामान्य जानकारी हैं। वे व्यक्तिगत तथ्यों का आकलन, कानूनी रणनीति की सिफारिश या किसी मामले की समय-सीमा की गणना नहीं करते और स्वतंत्र रूप से चुने गए अधिवक्ता की सलाह का विकल्प नहीं हैं।", keywords: "कानूनी सलाह चैटबॉट AI व्यक्तिगत मामला" },
    { question: "क्या संदेश भेजने से अधिवक्ता-मुवक्किल संबंध बनता है?", answer: "नहीं। वेबसाइट देखना, ईमेल या WhatsApp भेजना अथवा पूछताछ फ़ॉर्म जमा करना अपने आप अधिवक्ता-मुवक्किल संबंध नहीं बनाता और न ही निर्देश स्वीकार होने की पुष्टि करता है।", keywords: "संबंध प्रतिनिधित्व पूछताछ ईमेल व्हाट्सएप" },
    { question: "क्या मैं यहाँ मामले के दस्तावेज़ भेज सकता/सकती हूँ?", answer: "इस सार्वजनिक वेबसाइट, चैटबॉट, WhatsApp या सामान्य ईमेल के माध्यम से गोपनीय, विशेषाधिकार प्राप्त, पहचान, वित्तीय या मामले से जुड़े दस्तावेज़ अपलोड या साझा न करें। संबंधित रिकॉर्ड निजी रखें।", keywords: "दस्तावेज़ अपलोड गोपनीयता फाइल" },
    { question: "अपॉइंटमेंट का अनुरोध कैसे काम करता है?", answer: "अपॉइंटमेंट पृष्ठ पर कार्यालय द्वारा प्रकाशित उपलब्ध समय दिखते हैं। आप व्यक्तिगत या ऑनलाइन माध्यम से 30 मिनट के परामर्श का अनुरोध कर सकते हैं। कार्यालय की अलग से पुष्टि होने तक अनुरोध लंबित रहता है।", keywords: "अपॉइंटमेंट बुकिंग परामर्श अनुरोध" },
    { question: "क्या फ़ॉर्म जमा करते ही अपॉइंटमेंट पक्का हो जाता है?", answer: "नहीं। फ़ॉर्म जमा करना केवल अनुरोध है। कार्यालय से अलग पुष्टि मिलने तक यात्रा या अन्य व्यवस्था न करें।", keywords: "अपॉइंटमेंट पुष्टि लंबित समय" },
    { question: "वर्तमान कानून और न्यायालय की जानकारी कहाँ सत्यापित करें?", answer: "केंद्रीय कानूनों के लिए India Code, सर्वोच्च न्यायालय, दिल्ली उच्च न्यायालय और eCourts Services जैसे आधिकारिक प्राथमिक स्रोतों का उपयोग करें। नियम और प्रक्रिया बदल सकते हैं, इसलिए वर्तमान आधिकारिक सामग्री देखें।", keywords: "आधिकारिक कानून स्रोत इंडिया कोड न्यायालय ईकोर्ट्स" },
    { question: "क्या जानकारी सहायक कोई व्यक्ति है और क्या चैट सहेजी जाती है?", answer: "आशु AI एक स्वचालित जानकारी सहायक है। यह स्थानीय रूप से संपादित ज्ञान-संग्रह और, केवल वेबसाइट संचालक द्वारा कॉन्फ़िगर किए जाने पर, AI सेवा का उपयोग कर सकता है। वेबसाइट का वर्णित कार्यान्वयन चैट इतिहास को अपने डेटाबेस में सहेजता नहीं है। व्यक्तिगत या गोपनीय जानकारी न लिखें।", keywords: "AI सहायक चैटबॉट चैट इतिहास गोपनीयता" },
    { question: "यदि मामला तात्कालिक या समय-संवेदनशील हो तो क्या करें?", answer: "किसी समय-सीमा या आपात स्थिति के लिए इस वेबसाइट या चैटबॉट पर निर्भर न रहें। शीघ्र स्वतंत्र रूप से चुने गए अधिवक्ता से परामर्श करें और लागू तारीखों या प्रक्रिया की आधिकारिक स्रोतों से पुष्टि करें।", keywords: "तात्कालिक समय सीमा परिसीमा आपातकाल" },
  ],
};

export default function FAQs({ lang }: { lang: "en" | "hi" }) {
  const en = lang === "en";
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => content[lang].filter((item) => (item.question + " " + item.answer + " " + item.keywords).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [lang, query]);
  return (
    <div>
      <label htmlFor="faq-search" className="sr-only">{en ? "Search frequently asked questions" : "अक्सर पूछे जाने वाले प्रश्न खोजें"}</label>
      <div className="relative mb-6"><Search size={18} className="gold absolute left-4 top-1/2 -translate-y-1/2"/><input id="faq-search" className="field pl-11" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={100} placeholder={en ? "Search questions…" : "प्रश्न खोजें…"} /></div>
      <div className="space-y-3">{filtered.map((item) => <details className="panel p-5 md:p-6" key={item.question}><summary className="serif cursor-pointer text-lg md:text-xl">{item.question}</summary><p className="muted mt-4 text-sm leading-7">{item.answer}</p></details>)}</div>
      {filtered.length === 0 && <p className="panel p-6 muted text-sm">{en ? "No matching question. Try a different search term." : "कोई मेल खाता प्रश्न नहीं मिला। कोई दूसरा शब्द खोजें।"}</p>}
      <p className="muted mt-7 text-xs leading-6">{en ? "These answers are general website information, not legal advice. Verify current law through official sources." : "ये उत्तर वेबसाइट और सामान्य जानकारी के लिए हैं, कानूनी सलाह नहीं। वर्तमान कानून की आधिकारिक स्रोतों से पुष्टि करें।"}</p>
    </div>
  );
}
