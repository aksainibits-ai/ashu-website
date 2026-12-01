import type { Metadata } from "next";
import { Lang, copy } from "@/lib/content";
import { PageTitle } from "@/components/Site";
import FAQs from "@/components/FAQs";

export async function generateMetadata({params}:{params:Promise<{lang:Lang}>}):Promise<Metadata>{
 const {lang}=await params;const hi=lang==="hi";const base=(process.env.NEXT_PUBLIC_SITE_URL||"https://ashu-website-two.vercel.app").replace(/\/$/,"");
 const title=hi?"अक्सर पूछे जाने वाले प्रश्न | अधिवक्ता आशुतोष सैनी":"Frequently Asked Questions | Advocate Ashutosh Saini";
 const description=hi?"वेबसाइट, गोपनीयता, अपॉइंटमेंट और आधिकारिक कानूनी स्रोतों के बारे में सामान्य प्रश्न।":"Answers about the website, privacy, appointments and official legal information sources.";
 return {title,description,alternates:{canonical:`${base}/${lang}/faqs`,languages:{en:`${base}/en/faqs`,hi:`${base}/hi/faqs`}},openGraph:{title,description,url:`${base}/${lang}/faqs`,type:"website",locale:hi?"hi_IN":"en_IN"}};
}

export default async function FAQsPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return (
    <section className="container section">
      <PageTitle
        eyebrow={copy[lang].faqs}
        title={lang === "en" ? "Frequently asked questions" : "अक्सर पूछे जाने वाले प्रश्न"}
        desc={lang === "en" ? "Clear answers about the website, privacy, appointments and official legal information sources." : "वेबसाइट, गोपनीयता, अपॉइंटमेंट और आधिकारिक कानूनी स्रोतों के बारे में स्पष्ट उत्तर।"}
      />
      <div className="mx-auto max-w-4xl"><FAQs lang={lang} /></div>
    </section>
  );
}
