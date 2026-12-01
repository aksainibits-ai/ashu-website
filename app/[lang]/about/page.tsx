import { localizedPageMetadata } from "@/lib/seo";
import {copy,Lang,profile} from "@/lib/content"; import {PageTitle} from "@/components/Site";
export async function generateMetadata({params}:{params:Promise<{lang:Lang}>}){const {lang}=await params;return localizedPageMetadata(lang,"about");}

export default async function About({params}:{params:Promise<{lang:Lang}>}){const {lang}=await params;const t=copy[lang];return <section className="container section"><PageTitle eyebrow={t.about} title={t.aboutTitle}/><div className="panel p-8 md:p-10 prose"><p>{t.aboutText}</p><h2>Professional identity</h2><p>{profile.name} — {profile.title}. Based in {profile.location}.</p><h2>Scope of this profile</h2><p>This summary is based on professional information supplied for preparation of this website. Public details, enrolment particulars and each practice-area description must be verified by the advocate before publication.</p></div></section>}
