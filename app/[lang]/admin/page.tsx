import { redirect } from "next/navigation";
import Link from "next/link";
import { getStaff, canApprove } from "@/lib/authz";
import { createAdminClient } from "@/lib/supabase/admin";
import { PageTitle } from "@/components/Site";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

async function count(db: ReturnType<typeof createAdminClient>, table: string, filters: [string, string][]) {
  let query = db.from(table).select("id", { count: "exact", head: true });
  for (const [column, value] of filters) query = query.eq(column, value);
  const result = await query;
  return result.error ? null : result.count ?? 0;
}

async function getOfficeQueue() {
  const db = createAdminClient();
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(new Date());
  const [newEnquiries, pendingAppointments, articlesToReview, activeClients, followUpsDue] = await Promise.all([
    count(db, "enquiries", [["status", "new"]]),
    count(db, "appointments", [["status", "pending"]]),
    count(db, "articles", [["status", "review"]]),
    count(db, "client_records", [["status", "active"]]),
    (async () => {
      const result = await db.from("client_records").select("id", { count: "exact", head: true })
        .not("next_follow_up", "is", null).lte("next_follow_up", today)
        .not("status", "in", '("closed","completed")');
      return result.error ? null : result.count ?? 0;
    })(),
  ]);
  return { newEnquiries, pendingAppointments, articlesToReview, activeClients, followUpsDue };
}

export default async function Admin({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "hi") redirect("/en/");
  const staff = await getStaff();
  if (!staff) redirect(`/${lang}/admin/login`);
  const mayManageOffice = canApprove(staff.role);
  const queue = mayManageOffice ? await getOfficeQueue() : null;
  const updatedAt = new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short",
  }).format(new Date());

  const tasks = queue ? [
    { label: "New enquiries", value: queue.newEnquiries, href: `/${lang}/admin#private-enquiries`, detail: "Review new website enquiries" },
    { label: "Pending appointments", value: queue.pendingAppointments, href: `/${lang}/admin/appointments`, detail: "Confirm or decline booking requests" },
    { label: "Follow-ups due", value: queue.followUpsDue, href: `/${lang}/admin/crm`, detail: "Check client follow-up dates" },
    { label: "Articles awaiting review", value: queue.articlesToReview, href: `/${lang}/admin#article-review`, detail: "Review before approval or publication" },
  ] : [];

  return <section className="container section">
    <PageTitle eyebrow="Private administration" title="Admin command centre" desc={`Signed in as ${staff.email || "administrator"} · Role: ${staff.role}. Every privileged action is re-authorised on the server.`} />

    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-outline" href={`/${lang}/admin/appointments`}>Appointments</Link>
        <Link className="btn btn-outline" href={`/${lang}/admin/ai`}>Train Ashu AI</Link>
        {mayManageOffice && <>
          <Link className="btn btn-outline" href={`/${lang}/admin/crm`}>Client workspace</Link>
          <Link className="btn btn-outline" href={`/${lang}/admin/insights`}>Business insights</Link>
        </>}
        <a className="btn btn-outline" href="https://ashu-website-two.vercel.app/en/" target="_blank" rel="noopener noreferrer">Open public website ↗</a>
      </div>
      <form action="/api/auth/signout" method="post"><button className="btn btn-outline" type="submit">Sign out</button></form>
    </div>

    {queue && <section className="space-y-4 mb-10" aria-labelledby="office-queue-title">
      <div className="flex flex-wrap justify-between items-end gap-2">
        <div>
          <p className="eyebrow">Daily operations · India time</p>
          <h2 id="office-queue-title" className="serif text-2xl mt-1">Your office work queue</h2>
          <p className="muted text-sm mt-1">Priorities across enquiries, appointments, clients and legal content.</p>
        </div>
        <p className="muted text-xs">Updated {updatedAt} IST</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tasks.map(task => <Link key={task.label} href={task.href} className="panel p-5 block transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          <div className="flex items-start justify-between gap-2">
            <p className="muted text-sm">{task.label}</p>
            <span className="gold text-xs">Open →</span>
          </div>
          <p className="serif text-3xl mt-3 tabular-nums">{task.value === null ? "—" : task.value}</p>
          <p className="muted text-xs mt-2">{task.detail}</p>
        </Link>)}
      </div>
      <div className="panel p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Active client relationships</p>
          <p className="muted text-xs mt-1">Current records in the private client workspace</p>
        </div>
        <p className="serif text-2xl tabular-nums">{queue.activeClients === null ? "—" : queue.activeClients}</p>
      </div>
    </section>}

    <section className="panel p-5 mb-10">
      <p className="eyebrow">Security & professional conduct</p>
      <p className="text-sm mt-2">Keep client information confidential. Use the minimum administrative notes needed; do not store privileged case narratives, identity documents or sensitive evidence in general notes. Legal content and AI knowledge must be reviewed by the advocate before publication or approval.</p>
    </section>

    <AdminDashboard role={staff.role} />
  </section>;
}
