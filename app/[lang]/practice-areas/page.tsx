import { localizedPageMetadata } from "@/lib/seo";
import { Lang, copy, practiceAreas, practiceAreasHindi } from "@/lib/content";
import { PageTitle } from "@/components/Site";

export async function generateMetadata({params}:{params:Promise<{lang:Lang}>}){const {lang}=await params;return localizedPageMetadata(lang,"practice-areas");}

export default async function Practice({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const areas = lang === "en" ? practiceAreas : practiceAreasHindi;
  const en = lang === "en";
  return (
    <section className="container section">
      <PageTitle eyebrow={copy[lang].practice} title={en ? "Areas of practice" : "कार्य के क्षेत्र"} desc={copy[lang].practiceIntro} />
      <div className="card-grid">
        {areas.map((area, index) => (
          <div className="panel p-6" key={area}>
            <div className="gold text-sm">{en ? "AREA" : "क्षेत्र"} {String(index + 1).padStart(2, "0")}</div>
            <h2 className="serif mt-3 text-xl">{area}</h2>
          </div>
        ))}
      </div>
      <p className="muted mt-8 text-sm">{en ? "This descriptive list must remain limited to work actually undertaken and must comply with applicable professional conduct rules. It does not claim specialist status." : "यह वर्णनात्मक सूची केवल वास्तव में किए गए कार्य तक सीमित रहनी चाहिए और लागू व्यावसायिक आचरण नियमों के अनुरूप होनी चाहिए। यह किसी विशेष विशेषज्ञता का दावा नहीं करती।"}</p>
    </section>
  );
}
