"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Building2, ClipboardCheck, FileText, Landmark, Scale, ShieldCheck } from "lucide-react";

type Source = { label: string; url: string };
type Topic = {
  id: string;
  title: string;
  description: string;
  checklistTitle: string;
  checklist: string[];
  sources: Source[];
  keywords: string;
};

const indiaCode = { label: "India Code — Central legislation", url: "https://www.indiacode.nic.in/" };
const eCourts = { label: "eCourts Services", url: "https://ecourts.gov.in/" };
const nalsa = { label: "NALSA — Legal Services", url: "https://nalsa.gov.in/" };
const delhiHighCourt = { label: "Delhi High Court", url: "https://delhihighcourt.nic.in/" };
const consumer = { label: "National Consumer Helpline", url: "https://consumerhelpline.gov.in/" };

const topics: Record<"en" | "hi", Topic[]> = {
  en: [
    { id: "criminal", title: "Police, FIR & criminal procedure", description: "A general introduction to police processes, criminal proceedings and the court system. The applicable procedure depends on the law in force and the circumstances.", checklistTitle: "Items you may wish to organise privately", checklist: ["A copy of any notice, summons or order received", "Dates and a brief personal chronology for your own reference", "Any relevant correspondence or official acknowledgements", "A list of questions to discuss with an independently chosen advocate"], sources: [indiaCode, eCourts, delhiHighCourt], keywords: "police fir arrest investigation criminal notice summons" },
    { id: "bail", title: "Bail & arrest-related information", description: "Bail procedures and safeguards are governed by legislation and judicial orders. Different provisions and procedural stages may apply; this guide cannot assess an individual situation.", checklistTitle: "Items you may wish to organise privately", checklist: ["Any arrest memo, notice, remand paper or court order", "Case or FIR reference, if already formally provided to you", "Dates of relevant events and upcoming listed hearings", "Contact details for an independently chosen advocate"], sources: [indiaCode, eCourts, delhiHighCourt], keywords: "bail anticipatory bail arrest custody remand" },
    { id: "property", title: "Property & land-related matters", description: "Property questions can involve title, registration, possession, revenue records, municipal records, agreements and limitation. A single record may not determine ownership by itself.", checklistTitle: "Items you may wish to organise privately", checklist: ["Sale deed, conveyance deed or other title documents", "Relevant agreements, receipts and payment records", "Available revenue, mutation or municipal records", "Notices and written communications relating to the property"], sources: [indiaCode, eCourts], keywords: "property land title sale deed registry mutation possession" },
    { id: "cheque", title: "Cheque dishonour — Section 138", description: "Section 138 of the Negotiable Instruments Act, 1881 sets out requirements for specified cheque-dishonour cases. Statutory steps and time limits can be important and must be checked against current law.", checklistTitle: "Items you may wish to organise privately", checklist: ["Copy or record of the cheque", "Bank return memo or dishonour information", "Copy of any demand notice and proof of dispatch or delivery", "Relevant transaction records and correspondence"], sources: [indiaCode, eCourts], keywords: "cheque bounce dishonour section 138 negotiable instruments" },
    { id: "family", title: "Family matters & maintenance", description: "Family matters may involve different personal or secular laws, court jurisdiction, maintenance, residence, protection or child-related issues. The applicable framework depends on the circumstances.", checklistTitle: "Items you may wish to organise privately", checklist: ["Relevant orders or notices already received", "A private chronology of important dates", "Relevant financial or household records, where appropriate", "Questions about safety, privacy, children or support to raise with an advocate"], sources: [indiaCode, eCourts, nalsa], keywords: "family divorce maintenance custody domestic violence marriage" },
    { id: "civil", title: "Civil & commercial disputes", description: "Civil and commercial proceedings can involve jurisdiction, pleadings, evidence, interim relief, court fees and limitation. The applicable process varies by claim and statute.", checklistTitle: "Items you may wish to organise privately", checklist: ["Contracts, purchase orders or written agreements", "Invoices, receipts and payment records", "Notices, replies and relevant correspondence", "A list of dates and the outcome you are trying to understand"], sources: [indiaCode, eCourts, delhiHighCourt], keywords: "civil commercial contract invoice dispute injunction suit limitation" },
    { id: "consumer", title: "Consumer complaints", description: "Consumer-protection law provides mechanisms for certain disputes involving goods and services. The appropriate forum, evidence and available remedies depend on the facts and current rules.", checklistTitle: "Items you may wish to organise privately", checklist: ["Invoice, receipt or proof of purchase", "Warranty, service terms or order confirmation", "Copies of complaints and responses from the seller or provider", "Photographs or other records relevant to the product or service"], sources: [indiaCode, consumer], keywords: "consumer complaint refund defective product service deficiency" },
    { id: "writ", title: "Constitutional matters & writs", description: "Articles 32 and 226 of the Constitution concern writ jurisdiction of the Supreme Court and High Courts. The appropriate forum and remedy depend on constitutional and legal principles.", checklistTitle: "Items you may wish to organise privately", checklist: ["The government or public-authority decision being referred to", "Copies of representations and official replies", "Relevant orders, dates and acknowledgement records", "The specific public-law question you wish to understand"], sources: [indiaCode, delhiHighCourt, eCourts], keywords: "writ petition constitution article 32 article 226 government order" },
    { id: "legalaid", title: "Legal aid & public legal services", description: "Statutory legal-services institutions provide assistance to eligible persons. Eligibility, application steps and local contact details should be confirmed with the relevant authority.", checklistTitle: "Useful preparation", checklist: ["Check eligibility criteria on the official legal-services website", "Keep basic identity and eligibility records ready for the authority", "Use only the official contact or application route", "Ask the relevant District Legal Services Authority about local procedures"], sources: [nalsa, eCourts], keywords: "legal aid free legal services nalsa district legal services authority" },
  ],
  hi: [
    { id: "criminal", title: "पुलिस, FIR और आपराधिक प्रक्रिया", description: "पुलिस प्रक्रिया, आपराधिक कार्यवाही और न्यायालय व्यवस्था का सामान्य परिचय। लागू प्रक्रिया वर्तमान कानून और परिस्थितियों पर निर्भर करती है।", checklistTitle: "निजी रूप से व्यवस्थित रखने योग्य सामग्री", checklist: ["प्राप्त किसी नोटिस, समन या आदेश की प्रति", "महत्वपूर्ण तारीखों का निजी कालक्रम", "संबंधित पत्राचार या आधिकारिक पावती", "स्वतंत्र रूप से चुने गए अधिवक्ता से पूछने योग्य प्रश्न"], sources: [indiaCode, eCourts, delhiHighCourt], keywords: "पुलिस एफआईआर गिरफ्तारी जांच आपराधिक नोटिस समन" },
    { id: "bail", title: "जमानत और गिरफ्तारी संबंधी जानकारी", description: "जमानत की प्रक्रिया और सुरक्षा उपाय कानून तथा न्यायिक आदेशों से नियंत्रित होते हैं। अलग-अलग प्रावधान और चरण लागू हो सकते हैं।", checklistTitle: "निजी रूप से व्यवस्थित रखने योग्य सामग्री", checklist: ["गिरफ्तारी ज्ञापन, नोटिस, रिमांड पेपर या न्यायालय आदेश", "यदि औपचारिक रूप से दिया गया हो तो केस या FIR संदर्भ", "संबंधित घटनाओं और आगामी सुनवाई की तारीखें", "स्वतंत्र रूप से चुने गए अधिवक्ता का संपर्क"], sources: [indiaCode, eCourts, delhiHighCourt], keywords: "जमानत अग्रिम जमानत गिरफ्तारी हिरासत रिमांड" },
    { id: "property", title: "संपत्ति और भूमि संबंधी मामले", description: "संपत्ति के प्रश्नों में स्वामित्व, पंजीकरण, कब्ज़ा, राजस्व रिकॉर्ड, नगर निकाय रिकॉर्ड और समझौते शामिल हो सकते हैं। केवल एक रिकॉर्ड हमेशा स्वामित्व तय नहीं करता।", checklistTitle: "निजी रूप से व्यवस्थित रखने योग्य सामग्री", checklist: ["बिक्री विलेख, हस्तांतरण विलेख या अन्य स्वामित्व दस्तावेज़", "संबंधित समझौते, रसीदें और भुगतान रिकॉर्ड", "उपलब्ध राजस्व, नामांतरण या नगर निकाय रिकॉर्ड", "संपत्ति से जुड़े नोटिस और लिखित संवाद"], sources: [indiaCode, eCourts], keywords: "संपत्ति भूमि स्वामित्व बिक्री विलेख रजिस्ट्री नामांतरण कब्ज़ा" },
    { id: "cheque", title: "चेक अनादरण — धारा 138", description: "परक्राम्य लिखत अधिनियम, 1881 की धारा 138 कुछ चेक अनादरण मामलों की शर्तें बताती है। वैधानिक कदम और समय-सीमाएँ महत्वपूर्ण हो सकती हैं।", checklistTitle: "निजी रूप से व्यवस्थित रखने योग्य सामग्री", checklist: ["चेक की प्रति या उसका रिकॉर्ड", "बैंक रिटर्न मेमो या अनादरण की सूचना", "मांग नोटिस और भेजने या प्राप्ति का प्रमाण", "लेन-देन रिकॉर्ड और संबंधित पत्राचार"], sources: [indiaCode, eCourts], keywords: "चेक बाउंस अनादरण धारा 138 परक्राम्य लिखत" },
    { id: "family", title: "पारिवारिक मामले और भरण-पोषण", description: "पारिवारिक मामलों में अलग-अलग व्यक्तिगत या धर्मनिरपेक्ष कानून, क्षेत्राधिकार, भरण-पोषण, निवास, संरक्षण या बच्चों से जुड़े प्रश्न हो सकते हैं।", checklistTitle: "निजी रूप से व्यवस्थित रखने योग्य सामग्री", checklist: ["पहले से प्राप्त संबंधित आदेश या नोटिस", "महत्वपूर्ण तारीखों का निजी कालक्रम", "जहाँ उचित हो वहाँ वित्तीय या घरेलू रिकॉर्ड", "सुरक्षा, गोपनीयता, बच्चों या सहायता से जुड़े प्रश्न"], sources: [indiaCode, eCourts, nalsa], keywords: "परिवार तलाक भरण पोषण अभिरक्षा घरेलू हिंसा विवाह" },
    { id: "civil", title: "दीवानी और व्यावसायिक विवाद", description: "दीवानी और व्यावसायिक कार्यवाही में क्षेत्राधिकार, pleadings, साक्ष्य, अंतरिम राहत, न्यायालय शुल्क और परिसीमा शामिल हो सकते हैं।", checklistTitle: "निजी रूप से व्यवस्थित रखने योग्य सामग्री", checklist: ["अनुबंध, खरीद आदेश या लिखित समझौते", "चालान, रसीदें और भुगतान रिकॉर्ड", "नोटिस, जवाब और संबंधित पत्राचार", "तारीखों और समझने योग्य प्रश्नों की सूची"], sources: [indiaCode, eCourts, delhiHighCourt], keywords: "दीवानी व्यावसायिक अनुबंध चालान विवाद निषेधाज्ञा वाद परिसीमा" },
    { id: "consumer", title: "उपभोक्ता शिकायतें", description: "उपभोक्ता संरक्षण कानून वस्तुओं और सेवाओं से जुड़े कुछ विवादों के लिए व्यवस्था देता है। उचित मंच, साक्ष्य और उपाय तथ्यों तथा वर्तमान नियमों पर निर्भर करते हैं।", checklistTitle: "निजी रूप से व्यवस्थित रखने योग्य सामग्री", checklist: ["खरीद की रसीद या भुगतान का प्रमाण", "वारंटी, सेवा शर्तें या ऑर्डर पुष्टि", "विक्रेता या सेवा प्रदाता से शिकायत और जवाब", "उत्पाद या सेवा से संबंधित फोटो या अन्य रिकॉर्ड"], sources: [indiaCode, consumer], keywords: "उपभोक्ता शिकायत रिफंड खराब उत्पाद सेवा में कमी" },
    { id: "writ", title: "संवैधानिक मामले और रिट", description: "संविधान के अनुच्छेद 32 और 226 सर्वोच्च न्यायालय तथा उच्च न्यायालयों की रिट अधिकारिता से संबंधित हैं। उचित मंच और उपाय कानूनी सिद्धांतों पर निर्भर करते हैं।", checklistTitle: "निजी रूप से व्यवस्थित रखने योग्य सामग्री", checklist: ["संबंधित सरकारी या सार्वजनिक प्राधिकरण का निर्णय", "प्रतिनिधित्व और आधिकारिक जवाब की प्रतियाँ", "संबंधित आदेश, तारीखें और पावती रिकॉर्ड", "जिस सार्वजनिक-कानून प्रश्न को समझना है"], sources: [indiaCode, delhiHighCourt, eCourts], keywords: "रिट याचिका संविधान अनुच्छेद 32 अनुच्छेद 226 सरकारी आदेश" },
    { id: "legalaid", title: "विधिक सहायता और सार्वजनिक सेवाएँ", description: "विधिक सेवा संस्थाएँ पात्र व्यक्तियों को सहायता देती हैं। पात्रता, आवेदन और स्थानीय संपर्क विवरण संबंधित प्राधिकरण से सत्यापित करें।", checklistTitle: "उपयोगी तैयारी", checklist: ["आधिकारिक विधिक सेवा वेबसाइट पर पात्रता देखें", "प्राधिकरण के लिए बुनियादी पहचान और पात्रता रिकॉर्ड रखें", "केवल आधिकारिक संपर्क या आवेदन माध्यम का उपयोग करें", "जिला विधिक सेवा प्राधिकरण से स्थानीय प्रक्रिया पूछें"], sources: [nalsa, eCourts], keywords: "विधिक सहायता मुफ्त कानूनी सेवा नालसा जिला विधिक सेवा प्राधिकरण" },
  ],
};

const icons = [Scale, ShieldCheck, Building2, FileText, BookOpen, Landmark, ClipboardCheck, Scale, ShieldCheck];

export default function LegalGuide({ lang }: { lang: "en" | "hi" }) {
  const en = lang === "en";
  const list = topics[lang];
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("criminal");
  const filtered = useMemo(() => list.filter((topic) => (topic.title + " " + topic.description + " " + topic.keywords).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [list, query]);
  const active = filtered.find((topic) => topic.id === selected) ?? filtered[0];

  return (
    <div className="space-y-8">
      <div className="panel p-5 md:p-7">
        <label className="block text-sm font-medium" htmlFor="legal-guide-search">{en ? "Search a general topic" : "सामान्य विषय खोजें"}</label>
        <input id="legal-guide-search" className="field mt-2" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={en ? "Try property, bail, cheque, consumer…" : "संपत्ति, जमानत, चेक, उपभोक्ता आदि खोजें…"} maxLength={80} />
        <p className="muted mt-2 text-xs">{en ? "This guide does not ask for case facts or save your selections." : "यह मार्गदर्शिका मामले के तथ्य नहीं पूछती और आपकी पसंद सहेजती नहीं है।"}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[.78fr_1.22fr]">
        <div className="space-y-2" aria-label={en ? "General legal topics" : "सामान्य कानूनी विषय"}>
          {filtered.map((topic, index) => {
            const Icon = icons[list.findIndex((item) => item.id === topic.id)] ?? Scale;
            const activeTopic = active?.id === topic.id;
            return <button key={topic.id} type="button" aria-pressed={activeTopic} onClick={() => setSelected(topic.id)} className={"w-full rounded-xl border p-4 text-left transition " + (activeTopic ? "border-gold/60 bg-gold/[.08]" : "border-white/10 bg-white/[.02] hover:border-gold/30")}>
              <span className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gold/10 gold"><Icon size={19}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-medium">{topic.title}</span><span className="muted mt-1 block text-[11px]">{en ? "General information" : "सामान्य जानकारी"}</span></span><span className="muted text-xs">{String(index + 1).padStart(2, "0")}</span></span>
            </button>;
          })}
          {filtered.length === 0 && <p className="panel p-5 muted text-sm">{en ? "No matching topic. Try a broader word." : "कोई मेल खाता विषय नहीं मिला। कोई सामान्य शब्द खोजें।"}</p>}
        </div>

        {active ? <article className="panel p-6 md:p-8" aria-live="polite">
          <div className="eyebrow">{en ? "A plain-language starting point" : "सरल भाषा में प्रारंभिक जानकारी"}</div>
          <h2 className="serif mt-3 text-3xl leading-tight">{active.title}</h2>
          <p className="muted mt-4 leading-7">{active.description}</p>
          <div className="mt-7 rounded-xl border border-gold/20 p-5">
            <h3 className="flex items-center gap-2 font-semibold"><ClipboardCheck size={18} className="gold"/>{active.checklistTitle}</h3>
            <ul className="mt-4 space-y-3">{active.checklist.map((item) => <li className="flex gap-3 text-sm leading-6" key={item}><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"/><span>{item}</span></li>)}</ul>
            <p className="muted mt-4 text-xs leading-5">{en ? "Keep sensitive records private. Do not upload or send them through this guide." : "संवेदनशील रिकॉर्ड निजी रखें। उन्हें इस मार्गदर्शिका के माध्यम से अपलोड या साझा न करें।"}</p>
          </div>
          <div className="mt-7">
            <h3 className="text-sm font-semibold">{en ? "Official information sources" : "आधिकारिक जानकारी के स्रोत"}</h3>
            <div className="mt-3 flex flex-wrap gap-2">{active.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-gold/25 px-3 py-2 text-xs gold hover:bg-gold/10">{source.label}<ArrowUpRight size={13}/></a>)}</div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="btn btn-outline" href={"/" + lang + "/faqs"}>{en ? "Read common questions" : "सामान्य प्रश्न पढ़ें"}</Link>
            <Link className="btn btn-outline" href={"/" + lang + "/appointments"}>{en ? "Appointment information" : "अपॉइंटमेंट जानकारी"}</Link>
          </div>
        </article> : <div className="panel p-8 muted">{en ? "Choose a topic to see its general overview." : "सामान्य जानकारी देखने के लिए विषय चुनें।"}</div>}
      </div>

      <div className="rounded-2xl border border-gold/25 bg-gold/[.04] p-5 md:p-6">
        <div className="flex items-start gap-3"><ShieldCheck className="mt-1 shrink-0 gold" size={20}/><div><h2 className="font-semibold">{en ? "A note about privacy and legal advice" : "गोपनीयता और कानूनी सलाह के बारे में सूचना"}</h2><p className="muted mt-2 text-sm leading-6">{en ? "This is general educational information, not legal advice. It does not assess your circumstances, calculate a deadline or create an advocate-client relationship. Do not enter names, contact details, case facts or confidential information. For urgent or time-sensitive matters, consult an independently chosen advocate and verify current law from official sources." : "यह सामान्य शैक्षिक जानकारी है, कानूनी सलाह नहीं। यह आपकी परिस्थिति का आकलन, समय-सीमा की गणना या अधिवक्ता-मुवक्किल संबंध स्थापित नहीं करती। नाम, संपर्क विवरण, मामले के तथ्य या गोपनीय जानकारी न लिखें। तात्कालिक या समय-संवेदनशील मामलों में स्वतंत्र रूप से चुने गए अधिवक्ता से परामर्श करें और वर्तमान कानून की आधिकारिक स्रोतों से पुष्टि करें।"}</p></div></div>
      </div>
    </div>
  );
}
