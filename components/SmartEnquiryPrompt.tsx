"use client";

import { useEffect, useState } from "react";
import { X, MessageCircle, Mail, CheckCircle2, ArrowRight, PhoneCall } from "lucide-react";

type Lang = "en" | "hi";
type Channel = "whatsapp" | "email";

export default function SmartEnquiryPrompt({ enabled, lang }: { enabled: boolean; lang: Lang }) {
  const [eligible, setEligible] = useState(false);
  const [open, setOpen] = useState(false);
  const [channel, setChannel] = useState<Channel>("whatsapp");
  const [contact, setContact] = useState("");
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const en = lang === "en";

  useEffect(() => {
    if (!enabled) return;
    const dismissedKey = "ashu-enquiry-prompt-dismissed-at-v1";
    const shownKey = "ashu-enquiry-prompt-shown-session-v1";
    const maybeShow = () => {
      try {
        if (window.localStorage.getItem("ashu-website-disclaimer-accepted-v1") !== "yes") return;
        const dismissedAt = Number(window.localStorage.getItem(dismissedKey) || 0);
        if (dismissedAt && Date.now() - dismissedAt < 7 * 24 * 60 * 60 * 1000) return;
        if (window.sessionStorage.getItem(shownKey) === "yes") return;
        window.sessionStorage.setItem(shownKey, "yes");
        setEligible(true);
      } catch {
        // If browser storage is unavailable, do not interrupt the visitor.
      }
    };
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 0 && window.scrollY / scrollable >= 0.55) maybeShow();
    };
    const timer = window.setTimeout(maybeShow, 24000);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("ashu-disclaimer-accepted", maybeShow);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("ashu-disclaimer-accepted", maybeShow);
    };
  }, [enabled]);

  function dismissPrompt() {
    try {
      window.localStorage.setItem("ashu-enquiry-prompt-dismissed-at-v1", String(Date.now()));
    } catch {}
    setEligible(false);
    setOpen(false);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (honeypot.trim()) return;
    const trimmed = contact.trim();
    const valid = channel === "email"
      ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) && trimmed.length <= 254
      : /^\+?[0-9][0-9\s().-]{6,23}$/.test(trimmed);
    if (!valid) {
      setError(en ? "Please enter a valid email address or WhatsApp number." : "कृपया सही ईमेल पता या WhatsApp नंबर दर्ज करें।");
      return;
    }
    if (!consent) {
      setError(en ? "Please provide consent before submitting." : "भेजने से पहले सहमति दें।");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/contact-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), channel, contact: trimmed, consent, website: honeypot })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || (en ? "The request could not be submitted." : "अनुरोध भेजा नहीं जा सका।"));
      setSuccess(true);
      try {
        window.localStorage.setItem("ashu-enquiry-prompt-dismissed-at-v1", String(Date.now()));
      } catch {}
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : (en ? "Please try again later." : "कृपया बाद में पुनः प्रयास करें।"));
    } finally {
      setBusy(false);
    }
  }

  if (!enabled || !eligible) return null;

  return (
    <aside className="smart-enquiry-wrap" aria-label={en ? "Optional contact request" : "वैकल्पिक संपर्क अनुरोध"}>
      {open ? (
        <section className="smart-enquiry-card panel" role="region" aria-labelledby="smart-enquiry-title">
          <button type="button" className="smart-enquiry-close" onClick={() => setOpen(false)} aria-label={en ? "Close contact form" : "संपर्क फ़ॉर्म बंद करें"}><X size={17} /></button>
          {success ? (
            <div className="smart-enquiry-success" aria-live="polite">
              <CheckCircle2 size={27} className="gold" />
              <h2 className="serif text-xl mt-2">{en ? "Request received" : "अनुरोध प्राप्त हुआ"}</h2>
              <p className="muted text-sm mt-1">{en ? "Thank you. The office may respond using your selected contact method. This is not confirmation of representation." : "धन्यवाद। कार्यालय आपके चुने हुए माध्यम से उत्तर दे सकता है। यह प्रतिनिधित्व की पुष्टि नहीं है।"}</p>
              <button type="button" className="smart-enquiry-submit mt-4" onClick={dismissPrompt}>{en ? "Done" : "ठीक है"}</button>
            </div>
          ) : (
            <>
              <div className="eyebrow mb-2">{en ? "Optional · Your choice" : "वैकल्पिक · आपकी इच्छा"}</div>
              <h2 id="smart-enquiry-title" className="serif text-xl pr-7">{en ? "Would you like the office to respond?" : "क्या आप कार्यालय से उत्तर चाहते हैं?"}</h2>
              <p className="muted mt-1 mb-3 text-xs leading-5">{en ? "If you choose, share one contact method for a response to your general enquiry. No case details are needed." : "यदि आप चाहें, तो सामान्य पूछताछ के उत्तर के लिए एक संपर्क माध्यम दें। मामले का विवरण आवश्यक नहीं है।"}</p>
              <form onSubmit={submit} className="space-y-3">
                <div className="grid grid-cols-2 gap-2" role="group" aria-label={en ? "Preferred contact method" : "पसंदीदा संपर्क माध्यम"}>
                  <button type="button" className={"smart-enquiry-channel" + (channel === "whatsapp" ? " selected" : "")} aria-pressed={channel === "whatsapp"} onClick={() => { setChannel("whatsapp"); setContact(""); setError(""); }}><MessageCircle size={15} />WhatsApp</button>
                  <button type="button" className={"smart-enquiry-channel" + (channel === "email" ? " selected" : "")} aria-pressed={channel === "email"} onClick={() => { setChannel("email"); setContact(""); setError(""); }}><Mail size={15} />Email</button>
                </div>
                <label className="block text-xs">{en ? "Name (optional)" : "नाम (वैकल्पिक)"}
                  <input className="field mt-1" value={name} onChange={event => setName(event.target.value)} maxLength={100} autoComplete="name" placeholder={en ? "Your name" : "आपका नाम"} />
                </label>
                <label className="block text-xs">{channel === "whatsapp" ? (en ? "WhatsApp number" : "WhatsApp नंबर") : (en ? "Email address" : "ईमेल पता")}
                  <input className="field mt-1" value={contact} onChange={event => setContact(event.target.value)} maxLength={channel === "email" ? 254 : 24} type={channel === "email" ? "email" : "tel"} inputMode={channel === "email" ? "email" : "tel"} autoComplete={channel === "email" ? "email" : "tel"} placeholder={channel === "email" ? "you@example.com" : "+91 98XXXXXXXX"} required />
                </label>
                <label className="flex items-start gap-2 text-[11px] leading-5 muted"><input type="checkbox" className="mt-1 accent-amber-500" checked={consent} onChange={event => setConsent(event.target.checked)} required /><span>{en ? "I agree that my contact detail may be used only to respond to this request. See the " : "मैं सहमत हूँ कि मेरे संपर्क विवरण का उपयोग केवल इस अनुरोध का उत्तर देने के लिए हो। "}<a className="gold underline" href={"/" + lang + "/privacy"} target="_blank" rel="noopener noreferrer">{en ? "Privacy Policy" : "गोपनीयता नीति"}</a>.</span></label>
                <div className="smart-enquiry-honeypot" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" name="website" value={honeypot} onChange={event => setHoneypot(event.target.value)} /></label></div>
                {error && <p className="text-xs text-red-300" role="alert">{error}</p>}
                <button type="submit" className="smart-enquiry-submit" disabled={busy || !contact.trim() || !consent}>{busy ? (en ? "Sending…" : "भेजा जा रहा है…") : <>{en ? "Request a response" : "उत्तर का अनुरोध करें"} <ArrowRight size={15} /></>}</button>
              </form>
              <p className="muted mt-2 text-[10px] leading-4">{en ? "No marketing messages. Do not share confidential or case-sensitive information. You can close this at any time." : "कोई विपणन संदेश नहीं। गोपनीय या मामले से जुड़ी संवेदनशील जानकारी न दें। आप इसे कभी भी बंद कर सकते हैं।"}</p>
            </>
          )}
        </section>
      ) : (
        <div className="smart-enquiry-cta-row">
          <button type="button" className="smart-enquiry-cta" onClick={() => setOpen(true)}><PhoneCall size={16} /><span>{en ? "Request a response" : "उत्तर का अनुरोध करें"}</span></button>
          <button type="button" className="smart-enquiry-cta-dismiss" onClick={dismissPrompt} aria-label={en ? "Hide contact option for seven days" : "सात दिनों के लिए संपर्क विकल्प छिपाएँ"}><X size={14} /></button>
        </div>
      )}
    </aside>
  );
}
