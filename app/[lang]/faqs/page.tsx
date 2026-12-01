import { Lang, copy } from "@/lib/content";
import { PageTitle } from "@/components/Site";
import FAQs from "@/components/FAQs";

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
