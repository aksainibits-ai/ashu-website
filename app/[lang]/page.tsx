import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {ArrowUpRight,BookOpen,BriefcaseBusiness,Building2,FileCheck2,Landmark,MessageCircle,Scale,ShieldCheck,Gavel,FileText,Home as HomeIcon,ClipboardCheck,CalendarDays} from "lucide-react";
import {copy,Lang,practiceAreas,practiceAreasHindi,profile} from "@/lib/content";
export async function generateMetadata({params}:{params:Promise<{lang:Lang}>}):Promise<Metadata>{
 const {lang}=await params;const hi=lang==="hi";const base=(process.env.NEXT_PUBLIC_SITE_URL||"https://ashu-website-two.vercel.app").replace(/\/$/,"");
 const title=hi?"व्यावसायिक परिचय और कानूनी जानकारी, दिल्ली":"Professional Profile and Legal Information, Delhi";
 const description=hi?"अधिवक्ता आशुतोष सैनी का व्यावसायिक परिचय और सामान्य कानूनी जानकारी।":"Professional profile of Advocate Ashutosh Saini and general legal information from Delhi.";
 return {title,description,alternates:{canonical:`${base}/${lang}`,languages:{en:`${base}/en`,hi:`${base}/hi`,"x-default":`${base}/en`}},openGraph:{title,description,url:`${base}/${lang}`,type:"website",locale:hi?"hi_IN":"en_IN"}};
}

export default async function Home({params}:{params:Promise<{lang:Lang}>}) {
 const {lang}=await params;
 if(lang!=="en"&&lang!=="hi")notFound();
 const en=lang==="en";const c=copy[lang];const localizedPracticeAreas=en?practiceAreas:practiceAreasHindi;
 const t=en?{
  eyebrow:"Professional profile · Legal information · Delhi",lead:"A clearer view of",accent:"the law.",intro:"A professional profile and a carefully curated resource for understanding legal concepts, court processes and public legal information.",primary:"Explore the professional profile",secondary:"Browse areas of practice",note:"This website provides general information. It does not offer individual legal advice or solicit legal work.",
  principles:[["Clarity","Plain-language information about legal concepts and procedures."],["Care","A measured, respectful approach to professional information."],["Responsibility","Verify current law through official sources."]],
  areas:"Areas of professional work",areaIntro:"A broad overview of work areas reflected in the supplied professional background. This list is descriptive and does not claim specialist status.",
  resourcesTitle:"Understand the process before taking the next step.",resourcesIntro:"Explore general legal explainers, common questions and official resources. Information here is educational and may not apply to an individual matter.",
  aboutTitle:"Professional information, presented with care.",aboutText:"Advocate Ashutosh Saini is based in Rohini, Delhi. This website brings together a professional profile and general legal information in one accessible place.",
  contactTitle:"For general professional enquiries",contactText:"Public contact details are provided for correspondence. Please do not send confidential facts, case documents, identity information or sensitive personal data through public channels."
 }:{
  eyebrow:"व्यावसायिक परिचय · कानूनी जानकारी · दिल्ली",lead:"कानून को",accent:"स्पष्ट रूप से समझें।",intro:"व्यावसायिक परिचय तथा कानूनी अवधारणाओं, न्यायालयीन प्रक्रियाओं और सार्वजनिक कानूनी जानकारी को समझने के लिए सावधानीपूर्वक तैयार किया गया संसाधन।",primary:"व्यावसायिक परिचय देखें",secondary:"कार्य के क्षेत्र देखें",note:"यह वेबसाइट सामान्य जानकारी प्रदान करती है। यह व्यक्तिगत कानूनी सलाह या कानूनी कार्य हेतु आग्रह नहीं करती।",
  principles:[["स्पष्टता","कानूनी अवधारणाओं और प्रक्रियाओं की सरल जानकारी।"],["सावधानी","व्यावसायिक जानकारी का संतुलित और सम्मानजनक प्रस्तुतीकरण।"],["जिम्मेदारी","वर्तमान कानून की आधिकारिक स्रोतों से पुष्टि करें।"]],
  areas:"व्यावसायिक कार्य के क्षेत्र",areaIntro:"उपलब्ध कराई गई व्यावसायिक पृष्ठभूमि में दर्शाए गए कार्य क्षेत्रों का व्यापक परिचय। यह सूची किसी विशेष विशेषज्ञता का दावा नहीं करती।",
  resourcesTitle:"अगला कदम उठाने से पहले प्रक्रिया समझें।",resourcesIntro:"सामान्य कानूनी लेख, अक्सर पूछे जाने वाले प्रश्न और आधिकारिक संसाधन देखें। यहाँ दी गई जानकारी शैक्षिक है और किसी व्यक्तिगत मामले पर लागू हो यह आवश्यक नहीं।",
  aboutTitle:"व्यावसायिक जानकारी, सावधानीपूर्वक प्रस्तुत।",aboutText:"अधिवक्ता आशुतोष सैनी दिल्ली के रोहिणी में स्थित हैं। यह वेबसाइट व्यावसायिक परिचय और सामान्य कानूनी जानकारी को एक सुलभ स्थान पर प्रस्तुत करती है।",
  contactTitle:"सामान्य व्यावसायिक पूछताछ के लिए",contactText:"पत्राचार के लिए सार्वजनिक संपर्क विवरण दिए गए हैं। सार्वजनिक माध्यमों से गोपनीय तथ्य, मामले के दस्तावेज़, पहचान संबंधी जानकारी या संवेदनशील व्यक्तिगत डेटा न भेजें।"
 };
 const icons=[Scale,Gavel,Landmark,Building2,FileCheck2,BriefcaseBusiness,HomeIcon,FileText,ShieldCheck,BookOpen,Building2,Scale];
 const resources=en?[
  {title:"Legal knowledge",desc:"Read general explainers and bilingual articles.",label:"Explore the legal blog",path:"blog",icon:BookOpen},
  {title:"Common questions",desc:"Find concise answers about this website and general legal topics.",label:"Browse FAQs",path:"faqs",icon:MessageCircle},
  {title:"Courts & procedure",desc:"Review general information about courts and jurisdiction.",label:"View court information",path:"courts",icon:Landmark},
  {title:"Guided legal information",desc:"Explore a topic and privately prepare relevant records using a simple guide.",label:"Open the legal guide",path:"legal-guide",icon:ClipboardCheck},
  {title:"Appointment requests",desc:"View office-published availability and request a 30-minute consultation. Confirmation is provided separately by the office.",label:"View appointment information",path:"appointments",icon:CalendarDays}
 ]:[
  {title:"कानूनी जानकारी",desc:"सामान्य लेख और द्विभाषी सामग्री पढ़ें।",label:"कानूनी ब्लॉग देखें",path:"blog",icon:BookOpen},
  {title:"सामान्य प्रश्न",desc:"वेबसाइट और सामान्य कानूनी विषयों के संक्षिप्त उत्तर।",label:"प्रश्नोत्तर देखें",path:"faqs",icon:MessageCircle},
  {title:"न्यायालय एवं प्रक्रिया",desc:"न्यायालयों और क्षेत्राधिकार की सामान्य जानकारी।",label:"न्यायालय जानकारी",path:"courts",icon:Landmark},
  {title:"मार्गदर्शित कानूनी जानकारी",desc:"सरल मार्गदर्शिका से विषय समझें और संबंधित रिकॉर्ड निजी रूप से व्यवस्थित करें।",label:"कानूनी मार्गदर्शिका खोलें",path:"legal-guide",icon:ClipboardCheck},
  {title:"अपॉइंटमेंट अनुरोध",desc:"कार्यालय द्वारा प्रकाशित उपलब्धता देखें और 30 मिनट के परामर्श का अनुरोध करें। पुष्टि कार्यालय अलग से करेगा।",label:"अपॉइंटमेंट जानकारी देखें",path:"appointments",icon:CalendarDays}
 ];
 const wa="https://wa.me/"+profile.phone.replace(/[^0-9]/g,"")+"?text="+encodeURIComponent(en?"Hello, I am writing for general professional information. Kindly guide me on the appropriate next step.":"नमस्ते, मैं सामान्य व्यावसायिक जानकारी के लिए संपर्क कर रहा/रही हूँ। कृपया उचित अगले कदम के बारे में मार्गदर्शन दें।");
 const mail="mailto:"+profile.email+"?subject="+encodeURIComponent(en?"General professional enquiry":"सामान्य व्यावसायिक पूछताछ");
 return <div className="overflow-hidden">
  <section className="hero-shell premium-hero relative">
   <div className="hero-grid absolute inset-0" aria-hidden="true"/>
   <div className="hero-architecture-glow" aria-hidden="true"/>
   <div className="container premium-hero-inner relative z-10">
    <div className="hero-copy">
     <div className="eyebrow hero-kicker"><span className="hero-kicker-line"/>{t.eyebrow}</div>
     <h1 className="premium-hero-title serif">{t.lead}<br/><span className="gold italic">{t.accent}</span></h1>
     <p className="premium-hero-intro">{t.intro}</p>
     <div className="hero-meta">
      <span><Landmark size={15}/>{profile.location}</span>
      <span><BookOpen size={15}/>{en?"English and Hindi":"अंग्रेज़ी और हिन्दी"}</span>
     </div>
     <div className="hero-actions">
      <Link className="btn" href={"/"+lang+"/about"}>{t.primary}<ArrowUpRight size={17} className="ml-2"/></Link>
      <Link className="hero-secondary-link" href={"/"+lang+"/practice-areas"}>{t.secondary}<ArrowUpRight size={16}/></Link>
     </div>
     <p className="hero-note"><ShieldCheck size={15}/><span>{t.note}</span></p>
    </div>
    <div className="hero-architecture-wrap">
     <div className="hero-architecture-card panel">
      <div className="architecture-card-top"><span>ASHU · PROFESSIONAL PROFILE</span><span>DELHI / INDIA</span></div>
      <div className="architecture-scene">
       <svg viewBox="0 0 520 340" role="img" aria-label={en?"Architectural illustration of a classical courthouse facade":"शास्त्रीय न्यायालय भवन का वास्तुशिल्प चित्र"} className="court-facade">
        <defs><linearGradient id="courtGold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f4dfb1"/><stop offset=".52" stopColor="#c8a66b"/><stop offset="1" stopColor="#82643a"/></linearGradient><linearGradient id="courtStone" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e6d4b0" stopOpacity=".22"/><stop offset="1" stopColor="#b18a53" stopOpacity=".04"/></linearGradient></defs>
        <g fill="none" stroke="url(#courtGold)" strokeLinecap="round" strokeLinejoin="round">
         <path d="M54 112 260 28 466 112Z" strokeWidth="2.2" fill="url(#courtStone)"/>
         <path d="M76 119H444M92 132H428M68 273H452M52 290H468M34 309H486" strokeWidth="2"/>
         <path d="M105 136V266M167 136V266M229 136V266M291 136V266M353 136V266M415 136V266" strokeWidth="5"/>
         <path d="M94 132H116M156 132H178M218 132H240M280 132H302M342 132H364M404 132H426" strokeWidth="7"/>
         <path d="M94 267H116M156 267H178M218 267H240M280 267H302M342 267H364M404 267H426" strokeWidth="7"/>
         <path d="M244 266V190Q260 165 276 190V266M248 191Q260 177 272 191" strokeWidth="2"/>
         <path d="M260 28V8M253 15H267M260 8 254 2M260 8 266 2" strokeWidth="1.5"/>
         <path d="M84 116H436" strokeWidth="1" strokeDasharray="3 8" opacity=".6"/>
        </g>
        <g fill="#d9bd8c" opacity=".42"><circle cx="105" cy="146" r="2"/><circle cx="167" cy="146" r="2"/><circle cx="229" cy="146" r="2"/><circle cx="291" cy="146" r="2"/><circle cx="353" cy="146" r="2"/><circle cx="415" cy="146" r="2"/></g>
       </svg>
       <div className="architecture-floor-line"/>
      </div>
      <div className="architecture-card-caption">
       <div><span className="eyebrow">{en?"Advocate · Delhi":"अधिवक्ता · दिल्ली"}</span><h2 className="serif">{profile.name}</h2><p>{profile.title} · {profile.location}</p></div>
       <span className="architecture-seal" aria-hidden="true"><Scale size={23}/></span>
      </div>
     </div>
     <div className="architecture-footnote"><span className="footnote-mark">A</span><span>{en?"Professional information, presented with care.":"व्यावसायिक जानकारी, सावधानी के साथ।"}</span></div>
    </div>
   </div>
  </section>
  <section className="container relative z-10 -mt-1 grid gap-4 pb-8 md:grid-cols-3">{t.principles.map((item,i)=><div className="principle-card panel p-6" key={item[0]}><span className="eyebrow">0{i+1} / {en?"OUR APPROACH":"हमारा दृष्टिकोण"}</span><h2 className="serif mt-3 text-2xl">{item[0]}</h2><p className="muted mt-2 text-sm leading-6">{item[1]}</p></div>)}</section>
  <section className="section"><div className="container"><div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><div className="eyebrow mb-3">{en?"Professional overview":"व्यावसायिक परिचय"}</div><h2 className="serif text-4xl md:text-5xl">{t.areas}</h2><p className="muted mt-4 max-w-2xl leading-7">{t.areaIntro}</p></div><Link href={"/"+lang+"/practice-areas"} className="text-sm gold hover:underline">{en?"View all areas":"सभी क्षेत्र देखें"} ↗</Link></div>
   <div className="card-grid">{localizedPracticeAreas.slice(0,8).map((area,i)=>{const Icon=icons[i%icons.length];return <article className="area-card panel group p-6" key={area}><div className="flex items-start justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl border border-gold/25 bg-gold/[.07] gold"><Icon size={20}/></span><span className="text-xs muted">0{i+1}</span></div><h3 className="serif mt-6 text-xl leading-snug">{area}</h3><div className="mt-5 h-px w-10 bg-gold/60 transition-all duration-300 group-hover:w-20"/></article>})}</div><p className="muted mt-6 text-xs leading-6">{c.practiceIntro}</p>
  </div></section>
  <section className="section resource-band"><div className="container"><div className="eyebrow mb-3">{en?"A useful place to begin":"जानकारी की शुरुआत"}</div><h2 className="serif max-w-3xl text-4xl leading-tight md:text-5xl">{t.resourcesTitle}</h2><p className="muted mt-5 max-w-2xl leading-7">{t.resourcesIntro}</p>
   <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{resources.map(item=>{const Icon=item.icon;return <Link className="resource-card panel group p-6" href={"/"+lang+"/"+item.path} key={item.path}><span className="grid h-12 w-12 place-items-center rounded-full bg-gold/10 gold"><Icon size={21}/></span><h3 className="serif mt-6 text-2xl">{item.title}</h3><p className="muted mt-3 min-h-12 text-sm leading-6">{item.desc}</p><span className="mt-6 inline-flex items-center gap-2 text-sm gold">{item.label}<ArrowUpRight size={16}/></span></Link>})}</div>
  </div></section>
  <section className="section"><div className="container grid items-center gap-10 lg:grid-cols-[.8fr_1.2fr]"><div className="about-mark panel relative grid min-h-[300px] place-items-center overflow-hidden"><div className="about-mark-orbit"/><div className="relative z-10 text-center"><div className="serif text-8xl gold">A</div><div className="eyebrow mt-2">ADVOCATE · DELHI</div></div></div><div><div className="eyebrow mb-3">{en?"About the advocate":"अधिवक्ता का परिचय"}</div><h2 className="serif text-4xl md:text-5xl">{t.aboutTitle}</h2><p className="muted mt-5 max-w-2xl leading-8">{t.aboutText}</p><Link href={"/"+lang+"/about"} className="btn btn-outline mt-7">{en?"Read the profile":"परिचय पढ़ें"}<ArrowUpRight size={16} className="ml-2"/></Link></div></div></section>
  <section className="section pb-24"><div className="container"><div className="contact-banner panel relative overflow-hidden p-7 md:p-12"><div className="contact-glow" aria-hidden="true"/><div className="relative z-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center"><div><div className="eyebrow mb-3">{en?"Professional correspondence":"व्यावसायिक पत्राचार"}</div><h2 className="serif max-w-2xl text-4xl md:text-5xl">{t.contactTitle}</h2><p className="muted mt-4 max-w-2xl text-sm leading-7">{t.contactText}</p><p className="muted mt-3 max-w-2xl text-xs leading-6">{en?"Contacting the office does not confirm availability, acceptance of instructions or creation of an advocate-client relationship.":"कार्यालय से संपर्क करने से उपलब्धता, निर्देश स्वीकार किए जाने या अधिवक्ता-मुवक्किल संबंध बनने की पुष्टि नहीं होती।"}</p></div><div className="flex flex-col gap-3 sm:flex-row lg:flex-col"><a className="btn" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} className="mr-2"/>WhatsApp</a><a className="btn btn-outline" href={mail}><FileText size={17} className="mr-2"/>{en?"Email":"ईमेल"}</a><Link className="text-center text-sm gold underline underline-offset-4" href={"/"+lang+"/contact"}>{en?"Contact information":"संपर्क जानकारी"}</Link></div></div></div></div></section>
 </div>;
}