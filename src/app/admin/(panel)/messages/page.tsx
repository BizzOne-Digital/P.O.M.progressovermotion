import { connectDB, hasDb } from "@/lib/db";
import { ContactMessageModel } from "@/models/ContactMessage";
import { Badge, NoDb, PageTitle } from "@/components/admin/ui";
import { messageStatusAction } from "../../actions";
export const metadata = { title: "Messages" };

type M = { _id: string; name: string; email: string; orderNumber?: string; subject: string; message: string; status: string; createdAt: Date };

export default async function Messages() {
  if (!hasDb()) return <NoDb />;
  await connectDB();
  const msgs = await ContactMessageModel.find().sort({ createdAt: -1 }).limit(200).lean<M[]>();
  return (
    <>
      <PageTitle title="Contact Messages" sub={`${msgs.filter((m) => m.status === "new").length} new`} />
      <ul className="space-y-3">
        {msgs.length === 0 && <li className="bg-white p-5 text-sm text-muted">No messages yet.</li>}
        {msgs.map((m) => (
          <li key={m._id}><details className="bg-white p-5" open={m.status === "new"}>
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 text-sm">
              <Badge tone={m.status === "new" ? "warn" : m.status === "resolved" ? "good" : "neutral"}>{m.status}</Badge>
              <b>{m.subject}</b><span className="text-muted">{m.name} &lt;{m.email}&gt;</span>{m.orderNumber && <span className="text-muted">Order {m.orderNumber}</span>}
              <span className="ml-auto text-xs text-muted">{m.createdAt.toLocaleString()}</span>
            </summary>
            <p className="mt-4 whitespace-pre-wrap text-sm">{m.message}</p>
            <div className="mt-4 flex gap-2">
              <a href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="btn-dark h-9 px-4">Reply by email</a>
              {(["read", "resolved"] as const).map((s) => <form key={s} action={messageStatusAction}><input type="hidden" name="id" value={String(m._id)} /><input type="hidden" name="status" value={s} /><button className="btn-outline h-9 px-4">Mark {s}</button></form>)}
            </div>
          </details></li>
        ))}
      </ul>
    </>
  );
}
