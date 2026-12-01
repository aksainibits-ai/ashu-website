import { notFound } from "next/navigation";
import { PageTitle } from "@/components/Site";
import LegalGuide from "@/components/LegalGuide";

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
