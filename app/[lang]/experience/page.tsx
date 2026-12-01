import { localizedPageMetadata } from "@/lib/seo";
import {experience,Lang,copy} from "@/lib/content";import {PageTitle} from "@/components/Site";
export async function generateMetadata({params}:{params:Promise<{lang:Lang}>}){const {lang}=await params;return localizedPageMetadata(lang,"experience");}

export default async function Experience({params}:{params:Promise<{lang:Lang}>}){const {lang}=await params;return <section className="container section"><PageTitle eyebrow={copy[lang].experience} title={lang==="en"?"Professional experience":"व्यावसायिक अनुभव"}/><div className="space-y-4">{experience.map((e,i)=><div className="panel p-6 flex gap-5" key={e}><span className="gold serif text-2xl">0{i+1}</span><p className="leading-7">{e}</p></div>)}</div><p className="muted text-sm mt-6">Employment descriptions and dates are reproduced from supplied CV information and should be checked for accuracy before launch.</p></section>}
