import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/Site";
import LegalGuide from "@/components/LegalGuide";

export async function generateMetadata({params}:{params:Promise<{lang:string}>}):Promise<Metadata>{
 const {lang}=await params;const hi=lang==="hi";const base=(process.env.NEXT_PUBLIC_SITE_URL||"https://ashu-website-two.vercel.app").replace(/\/$/,"");
 const title=hi?"कानूनी मार्गदर्शिका | अधिवक्ता आशुतोष सैनी":"Guided Legal Information | Advocate Ashutosh Saini";
 const description=hi?"सामान्य कानूनी विषयों और आधिकारिक जानकारी के स्रोतों को समझने की मार्गदर्शिका।":"Explore general legal topics, plain-language context and official information sources.";
 return {title,description,alternates:{canonical:`${base}/${lang}/legal-guide`,languages:{en:`${base}/en/legal-guide`,hi:`${base}/hi/legal-guide`}},openGraph:{title,description,url:`${base}/${lang}/legal-guide`,type:"website",locale:hi?"hi_IN":"en_IN"}};
}

export default async function LegalGuidePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "hi") notFound();
  const en = lang === "en";
  return (
    <section className="container section">
      <PageTitle
        eyebrow={en ? "A simple place to begin" : "जानकारी की सरल शुरुआत"}
        title={en ? "Guided legal information" : "मार्गदर्शित कानूनी जानकारी"}
        desc={en ? "Choose a broad topic to explore plain-language context, privately prepare relevant records and find official information sources. No case details are collected." : "सरल भाषा में सामान्य जानकारी, निजी रूप से रिकॉर्ड व्यवस्थित करने और आधिकारिक स्रोत खोजने के लिए व्यापक विषय चुनें। मामले का कोई विवरण एकत्र नहीं किया जाता।"}
      />
      <LegalGuide lang={lang} />
    </section>
  );
}
