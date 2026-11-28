import { staffDb } from "@/lib/data/admin";
import { MessageStatus } from "@/components/admin/small-actions";

export const metadata = { title: "Contact messages" };

export default async function MessagesPage() {
  const db = await staffDb();
  const { data } = await db.from("contact_messages").select("id, name, email, phone, subject, message, status, created_at").order("created_at", { ascending: false }).limit(100);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Contact messages</h1>
      {!data?.length ? <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">No messages yet.</p> : (
        <ul className="space-y-3">
          {data.map((m) => (
            <li key={m.id} className="space-y-2 rounded-lg border p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{m.subject || "(no subject)"}</p>
                  <p className="text-sm text-muted-foreground">{m.name} · <a href={`mailto:${m.email}`} className="underline">{m.email}</a>{m.phone ? ` · ${m.phone}` : ""}</p>
                </div>
                <MessageStatus id={m.id} value={m.status} />
              </div>
              <p className="whitespace-pre-line text-sm">{m.message}</p>
              <p className="text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dubai" })}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
