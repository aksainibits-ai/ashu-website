import type { Metadata } from "next";
import type { Lang } from "@/lib/content";

const pages: Record<string, Record<Lang, { title: string; description: string }>> = {
  about: {
    en: { title: "About Advocate Ashutosh Saini | Delhi", description: "Professional profile and background information for Advocate Ashutosh Saini, based in Rohini, Delhi." },
    hi: { title: "अधिवक्ता आशुतोष सैनी का परिचय | दिल्ली", description: "दिल्ली के रोहिणी में स्थित अधिवक्ता आशुतोष सैनी का व्यावसायिक परिचय और पृष्ठभूमि।" },
  },
  experience: {
    en: { title: "Professional Experience | Advocate Ashutosh Saini", description: "A factual summary of the professional experience and roles supplied for Advocate Ashutosh Saini's profile." },
    hi: { title: "व्यावसायिक अनुभव | अधिवक्ता आशुतोष सैनी", description: "अधिवक्ता आशुतोष सैनी के परिचय के लिए उपलब्ध कराए गए व्यावसायिक अनुभव और भूमिकाओं का सार।" },
  },
  qualifications: {
    en: { title: "Qualifications and Enrolment | Advocate Ashutosh Saini", description: "Educational and professional qualification information for Advocate Ashutosh Saini." },
    hi: { title: "शैक्षणिक एवं व्यावसायिक योग्यताएँ | अधिवक्ता आशुतोष सैनी", description: "अधिवक्ता आशुतोष सैनी की शैक्षणिक और व्यावसायिक योग्यता संबंधी जानकारी।" },
  },
  "practice-areas": {
    en: { title: "Areas of Practice | Advocate Ashutosh Saini, Delhi", description: "A descriptive overview of legal work areas reflected in the supplied professional background, without claims of exclusive specialisation." },
    hi: { title: "कार्य के क्षेत्र | अधिवक्ता आशुतोष सैनी, दिल्ली", description: "उपलब्ध व्यावसायिक पृष्ठभूमि में दर्शाए गए कानूनी कार्य क्षेत्रों का सामान्य परिचय।" },
  },
  courts: {
    en: { title: "Courts and Jurisdiction | Advocate Ashutosh Saini", description: "General information about court jurisdictions and professional work relating to courts in India and Delhi." },
    hi: { title: "न्यायालय एवं क्षेत्राधिकार | अधिवक्ता आशुतोष सैनी", description: "भारत और दिल्ली के न्यायालयों तथा उनके क्षेत्राधिकार के बारे में सामान्य जानकारी।" },
  },
  blog: {
    en: { title: "Legal Information and Articles | Advocate Ashutosh Saini", description: "Bilingual general legal information and educational articles. Content is not individual legal advice." },
    hi: { title: "कानूनी जानकारी एवं लेख | अधिवक्ता आशुतोष सैनी", description: "द्विभाषी सामान्य कानूनी जानकारी और शैक्षिक लेख। सामग्री व्यक्तिगत कानूनी सलाह नहीं है।" },
  },
  contact: {
    en: { title: "Contact Information | Advocate Ashutosh Saini, Delhi", description: "Public professional contact information and appointment request options. Do not send confidential case details." },
    hi: { title: "संपर्क जानकारी | अधिवक्ता आशुतोष सैनी, दिल्ली", description: "सार्वजनिक व्यावसायिक संपर्क जानकारी और अपॉइंटमेंट अनुरोध विकल्प। गोपनीय मामले की जानकारी न भेजें।" },
  },
  disclaimer: {
    en: { title: "Website Disclaimer | Advocate Ashutosh Saini", description: "Important information about the general educational purpose, limitations and professional-conduct boundaries of this website." },
    hi: { title: "वेबसाइट अस्वीकरण | अधिवक्ता आशुतोष सैनी", description: "इस वेबसाइट के सामान्य शैक्षिक उद्देश्य, सीमाओं और व्यावसायिक आचरण संबंधी महत्वपूर्ण जानकारी।" },
  },
  privacy: {
    en: { title: "Privacy Policy | Advocate Ashutosh Saini", description: "How this website handles appointment requests, contact information, administrator access and optional AI services." },
    hi: { title: "गोपनीयता नीति | अधिवक्ता आशुतोष सैनी", description: "यह वेबसाइट अपॉइंटमेंट अनुरोध, संपर्क जानकारी, प्रशासक पहुँच और वैकल्पिक AI सेवाओं को कैसे संभालती है।" },
  },
};

export function localizedPageMetadata(lang: Lang, slug: keyof typeof pages): Metadata {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://ashu-website-two.vercel.app").replace(/\/$/, "");
  const copy = pages[slug][lang];
  const path = slug ? `/${lang}/${slug}` : `/${lang}`;
  return {
    title: copy.title,
    description: copy.description,
    alternates: {
      canonical: base + path,
      languages: { en: base + `/en/${slug}`, hi: base + `/hi/${slug}` },
    },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: base + path,
      type: "website",
      locale: lang === "hi" ? "hi_IN" : "en_IN",
    },
  };
}
