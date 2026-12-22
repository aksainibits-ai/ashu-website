"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {Menu, X, Moon, Sun} from "lucide-react";
import {copy,navKeys,Lang,profile} from "@/lib/content";
import LegalChatbot from "@/components/LegalChatbot";
import SmartEnquiryPrompt from "@/components/SmartEnquiryPrompt";

const paths:Record<string,string>={home:"",about:"about",experience:"experience",qualifications:"qualifications",practice:"practice-areas",guide:"legal-guide",courts:"courts",blog:"blog",contact:"contact",appointments:"appointments",disclaimer:"disclaimer",privacy:"privacy",faqs:"faqs"};

function FirstVisitDisclaimer({lang}:{lang:Lang}){
 const [visible,setVisible]=useState(false);
 const [accepted,setAccepted]=useState(false);
 useEffect(()=>{
  try{if(window.localStorage.getItem("ashu-website-disclaimer-accepted-v1")!=="yes")setVisible(true);}catch{setVisible(true);}
 },[]);
 function accept(){
  if(!accepted)return;
  try{window.localStorage.setItem("ashu-website-disclaimer-accepted-v1","yes");}catch{}
  setVisible(false);
  window.dispatchEvent(new Event("ashu-disclaimer-accepted"));
 }
 if(!visible)return null;
 const en=lang==="en";
 return <div className="fixed inset-0 z-[100] grid place-items-center bg-black/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="first-visit-disclaimer-title">
  <section className="panel w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl">
   <div className="eyebrow mb-3">{en?"Important notice":"महत्वपूर्ण सूचना"}</div>
   <h2 id="first-visit-disclaimer-title" className="serif text-3xl mb-4">{en?"Website disclaimer":"वेबसाइट अस्वीकरण"}</h2>
   {en?<div className="space-y-3 text-sm leading-7 muted">
    <p>The Bar Council of India rules prohibit advocates from advertising or soliciting work. This website is intended only to provide permitted factual professional information and general legal education, subject to applicable professional-conduct rules.</p>
    <p>All material is for general information only. It is not legal advice, does not create an advocate-client relationship, and must not be relied upon for any individual matter. Laws and procedures may change; verify current law from official sources.</p>
    <p>Do not send confidential, privileged, sensitive or case-related information through this website, its chatbot, contact form, WhatsApp or ordinary email. A message or enquiry does not mean that an advocate-client relationship has been accepted or that any deadline is protected.</p>
    <p>The chatbot provides limited automated general information and may be incomplete. It is not a substitute for advice from an advocate.</p>
   </div>:<div className="space-y-3 text-sm leading-7 muted">
    <p>बार काउंसिल ऑफ इंडिया के नियम अधिवक्ताओं द्वारा विज्ञापन या कानूनी कार्य के लिए आग्रह को प्रतिबंधित करते हैं। यह वेबसाइट लागू व्यावसायिक आचरण नियमों के अधीन केवल अनुमत तथ्यात्मक व्यावसायिक जानकारी और सामान्य कानूनी शिक्षा प्रदान करने के उद्देश्य से है।</p>
    <p>यहाँ दी गई सामग्री केवल सामान्य जानकारी है। यह कानूनी सलाह नहीं है, अधिवक्ता-मुवक्किल संबंध नहीं बनाती और किसी व्यक्तिगत मामले में इस पर निर्भर नहीं किया जाना चाहिए। कानून और प्रक्रिया बदल सकते हैं; वर्तमान कानून की आधिकारिक स्रोतों से पुष्टि करें।</p>
    <p>इस वेबसाइट, चैटबॉट, संपर्क फ़ॉर्म, WhatsApp या सामान्य ईमेल के माध्यम से गोपनीय, विशेषाधिकार प्राप्त, संवेदनशील या मामले से संबंधित जानकारी न भेजें। संदेश या पूछताछ भेजने से अधिवक्ता-मुवक्किल संबंध स्वीकार नहीं होता और न ही किसी समय-सीमा की सुरक्षा की पुष्टि होती है।</p>
    <p>चैटबॉट सीमित स्वचालित सामान्य जानकारी देता है और उसमें त्रुटि या अपूर्णता हो सकती है। यह अधिवक्ता की सलाह का विकल्प नहीं है।</p>
   </div>}
   <label className="mt-6 flex items-start gap-3 text-sm"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)} className="mt-1 accent-amber-500"/><span>{en?"I have read and understood this notice and wish to continue.":"मैंने यह सूचना पढ़ और समझ ली है तथा आगे बढ़ना चाहता/चाहती हूँ।"}</span></label>
   <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><Link className="text-sm underline gold" href={`/${lang}/disclaimer`}>{en?"Read full disclaimer":"पूरा अस्वीकरण पढ़ें"}</Link><button type="button" className="btn" disabled={!accepted} onClick={accept}>{en?"I understand — Continue":"मैं समझ गया/गई — आगे बढ़ें"}</button></div>
  </section>
 </div>
}

function WhatsAppFloat(){
 return <a href={`https://wa.me/${profile.phone.replace(/[^0-9]/g,"")}`} target="_blank" rel="noopener noreferrer" aria-label="Open WhatsApp" className="whatsapp-float fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 font-semibold text-white shadow-xl hover:brightness-110 max-[360px]:h-12 max-[360px]:w-12 max-[360px]:justify-center max-[360px]:p-0">
  <svg aria-hidden="true" viewBox="0 0 32 32" width="22" height="22" fill="currentColor"><path d="M16.04 3.2A12.65 12.65 0 0 0 5.15 22.28L3.4 28.7l6.57-1.72A12.7 12.7 0 1 0 16.04 3.2Zm0 22.98c-1.96 0-3.88-.52-5.56-1.52l-.4-.24-3.9 1.02 1.04-3.8-.26-.4a10.3 10.3 0 1 1 9.08 4.94Zm5.65-7.72c-.31-.16-1.84-.91-2.13-1.02-.29-.1-.5-.16-.71.16-.21.31-.81 1.02-.99 1.23-.18.21-.36.24-.67.08-.31-.16-1.31-.48-2.5-1.53-.92-.82-1.54-1.83-1.72-2.14-.18-.31-.02-.48.14-.64.14-.14.31-.36.47-.54.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.55-.08-.16-.71-1.7-.97-2.33-.26-.61-.52-.53-.71-.54h-.61c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.61s1.13 3.03 1.29 3.24c.16.21 2.22 3.39 5.38 4.75.75.32 1.33.52 1.79.66.75.24 1.44.21 1.98.13.6-.09 1.84-.75 2.1-1.49.26-.73.26-1.36.18-1.49-.08-.13-.29-.21-.6-.37Z"/></svg><span className="text-sm max-[360px]:hidden">WhatsApp</span>
 </a>
}

export function Header({lang}:{lang:Lang}) {
 const t=copy[lang];
 const compactBrand=lang==="en"?"Ashutosh Saini":"आशुतोष सैनी";
 const [open,setOpen]=useState(false);
 const [light,setLight]=useState(false);
 const [themeLoaded,setThemeLoaded]=useState(false);
 useEffect(()=>{try{setLight(window.localStorage.getItem("ashu-theme-v1")==="light");}catch{}finally{setThemeLoaded(true);}},[]);
 useEffect(()=>{document.body.classList.toggle("light",light);if(themeLoaded){try{window.localStorage.setItem("ashu-theme-v1",light?"light":"dark");}catch{}}},[light,themeLoaded]);
 const desktopNav=["about","practice","courts","guide","blog"] as const;
 return <header className="site-header sticky top-0 z-50 border-b">
  <div className="container site-header-inner">
   <Link href={`/${lang}/`} className="site-brand" aria-label={t.brand+" — home"}>
    <span className="brand-monogram" aria-hidden="true">A</span>
    <span className="brand-copy"><strong className="serif brand-title">{t.brand}</strong><strong className="serif brand-title-compact">{compactBrand}</strong><small>ADVOCATE · DELHI</small></span>
   </Link>
   <nav className="site-nav hidden lg:flex" aria-label={lang==="en"?"Primary navigation":"मुख्य नेविगेशन"}>
    <Link className="site-nav-link" href={`/${lang}/`}>{t.home}</Link>
    {desktopNav.map(key=><Link key={key} className="site-nav-link" href={`/${lang}/${paths[key]}`}>{t[key]}</Link>)}
   </nav>
   <div className="site-actions">
    <Link className="nav-appointment hidden sm:inline-flex" href={`/${lang}/appointments`}>{t.appointments}</Link>
    <Link className="language-switch" href={`/${lang==="en"?"hi":"en"}`} aria-label={lang==="en"?"Switch to Hindi":"Switch to English"}>{lang==="en"?"हिन्दी":"English"}</Link>
    <button aria-label={light?"Switch to dark theme":"Switch to light theme"} aria-pressed={light} className="theme-toggle" onClick={()=>setLight(!light)}>{light?<Moon size={18}/>:<Sun size={18}/>}</button>
    <button aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} aria-controls="mobile-navigation" className="mobile-menu-toggle lg:hidden" onClick={()=>setOpen(!open)}>{open?<X size={21}/>:<Menu size={21}/>}</button>
   </div>
  </div>
  {open&&<nav id="mobile-navigation" aria-label={lang==="en"?"Mobile navigation":"मोबाइल नेविगेशन"} className="mobile-navigation container lg:hidden">
   {navKeys.map(key=><Link onClick={()=>setOpen(false)} key={key} href={key==="home"?`/${lang}/`:`/${lang}/${paths[key]}`} className="mobile-nav-link">{t[key]}</Link>)}
  </nav>}
 </header>;
}
export function Footer({lang}:{lang:Lang}) {
 const t=copy[lang];
 const footerLinks=["about","practice","courts","blog","contact","appointments"] as const;
 return <footer className="site-footer">
  <div className="container site-footer-grid">
   <div className="site-footer-brand">
    <div className="footer-brand-lockup"><span className="brand-monogram" aria-hidden="true">A</span><span><strong className="serif">{t.brand}</strong><small>ADVOCATE · DELHI</small></span></div>
    <p>{t.footer}</p>
   </div>
   <div className="site-footer-column"><span className="footer-column-label">{lang==="en"?"Explore":"जानकारी"}</span><nav className="footer-link-grid">{footerLinks.map(key=><Link key={key} href={`/${lang}/${paths[key]}`}>{t[key]}</Link>)}</nav></div>
   <div className="site-footer-column"><span className="footer-column-label">{lang==="en"?"Important information":"महत्वपूर्ण जानकारी"}</span><nav className="footer-link-grid"><Link href={`/${lang}/disclaimer`}>{t.disclaimer}</Link><Link href={`/${lang}/privacy`}>{t.privacy}</Link><Link href={`/${lang}/faqs`}>{t.faqs}</Link><Link href={`/${lang}/legal-guide`}>{t.guide}</Link></nav></div>
  </div>
  <div className="container site-footer-bottom"><span>© Advocate Ashutosh Saini</span><span>{lang==="en"?"General information · Not legal advice":"सामान्य जानकारी · कानूनी सलाह नहीं"}</span></div>
 </footer>;
}
export function Shell({lang,children,chatbotEnabled=false,contactCaptureEnabled=false}:{lang:Lang,children:React.ReactNode,chatbotEnabled?:boolean,contactCaptureEnabled?:boolean}){return <><a className="skip" href="#main">Skip to content</a><Header lang={lang}/><main id="main">{children}</main><Footer lang={lang}/><WhatsAppFloat/><LegalChatbot lang={lang} enabled={chatbotEnabled}/><SmartEnquiryPrompt lang={lang} enabled={contactCaptureEnabled}/><FirstVisitDisclaimer lang={lang}/></>}
export function PageTitle({eyebrow,title,desc}:{eyebrow:string,title:string,desc?:string}){return <div className="page-heading mb-10"><div className="eyebrow mb-3">{eyebrow}</div><h1 className="serif text-4xl md:text-5xl mb-4">{title}</h1>{desc&&<p className="muted max-w-3xl leading-7">{desc}</p>}</div>}
