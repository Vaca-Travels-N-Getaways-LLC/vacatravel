import { trpc } from "@/lib/trpc";
import { Download, Loader2, Mail, Trash2 } from "lucide-react";
import { useState } from "react";

// Lists are protected on the server, not just hidden in the UI. No membership
// or billing status is involved in newsletter administration.
export default function NewsletterAdmin() {
  const auth = trpc.auth.me.useQuery();
  const isAdmin = auth.data?.role === "admin";
  const [cursor, setCursor] = useState<number | undefined>();
  const [previous, setPrevious] = useState<Array<number | undefined>>([]);
  const list = trpc.newsletter.list.useQuery({ limit: 50, cursor }, { enabled: isAdmin, retry: false });
  const utils = trpc.useUtils();
  const remove = trpc.newsletter.remove.useMutation({
    onSuccess: async () => { await utils.newsletter.list.invalidate(); },
  });
  if (!isAdmin) return null;

  const rows = list.data?.items ?? [];
  const downloadPage = () => {
    const cell = (value: string) => `"${value.replace(/"/g, '""').replace(/^[=+\-@\t\r]/, "'$&")}"`;
    const csv = [
      ["Email", "Consent date (UTC)", "Consent version", "Consent text", "Source"],
      ...rows.map(row => [row.email, new Date(row.consentedAt).toISOString(), row.consentVersion, row.consentText, row.source]),
    ].map(row => row.map(cell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "vaca-newsletter-signups.csv";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section id="newsletter-signups" className="mb-10 rounded-2xl border border-[#0c403b]/15 bg-white p-5 sm:p-8" aria-labelledby="newsletter-admin-title">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#947047]">Private · administrators only</p>
          <h2 id="newsletter-admin-title" className="mt-2 flex items-center gap-3 font-display text-3xl text-[#0c403b]"><Mail className="size-5 shrink-0" /> Newsletter sign-ups</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#526b6d]">Email addresses and consent are saved here. This feature does not send newsletters or automatically connect an email service. Remove a sign-up when someone withdraws consent.</p>
        </div>
        <button type="button" onClick={downloadPage} disabled={!rows.length || list.isFetching} className="button-outline shrink-0 disabled:opacity-50"><Download className="size-4" /> Download this page (CSV)</button>
      </div>
      {list.isLoading ? <p role="status" className="mt-6 flex items-center gap-2 text-sm"><Loader2 className="size-4 animate-spin" /> Loading sign-ups…</p> : list.error ? (
        <div role="alert" className="mt-6 text-sm text-red-800"><p>Unable to load newsletter sign-ups.</p><button type="button" className="mt-2 underline" onClick={() => void list.refetch()}>Try again</button></div>
      ) : rows.length === 0 ? <p className="mt-6 rounded-xl bg-[#f8f3e8] p-5 text-sm text-[#526b6d]">No newsletter sign-ups on this page yet.</p> : (
        <ul className="mt-6 divide-y divide-[#0c403b]/10">
          {rows.map(row => (
            <li key={row.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
              <div className="min-w-0"><p className="break-all text-sm font-semibold text-[#0c403b]">{row.email}</p><p className="mt-1 text-xs leading-5 text-[#526b6d]">Consented {new Date(row.consentedAt).toLocaleString()} · Consent version {row.consentVersion}</p></div>
              <button type="button" disabled={remove.isPending} className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start rounded-md px-3 text-xs font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50" onClick={() => { if (window.confirm(`Remove ${row.email} from the newsletter list? This deletes this sign-up and its stored consent record.`)) remove.mutate({ id: row.id }); }}><Trash2 className="size-4" /> Remove sign-up</button>
            </li>
          ))}
        </ul>
      )}
      {remove.error && <p role="alert" className="mt-3 text-sm text-red-800">The sign-up could not be removed. Please try again.</p>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#0c403b]/10 pt-5 text-sm">
        <span className="text-[#526b6d]">{rows.length} sign-ups on this page</span>
        <div className="flex gap-4">
          <button type="button" className="min-h-10 underline disabled:opacity-40" disabled={previous.length === 0 || list.isFetching} onClick={() => { setCursor(previous[previous.length - 1]); setPrevious(previous.slice(0, -1)); }}>Previous</button>
          <button type="button" className="min-h-10 underline disabled:opacity-40" disabled={!list.data?.nextCursor || list.isFetching} onClick={() => { if (list.data?.nextCursor) { setPrevious([...previous, cursor]); setCursor(list.data.nextCursor); } }}>Next</button>
        </div>
      </div>
    </section>
  );
}
