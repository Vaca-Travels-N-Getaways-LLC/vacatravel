import { trpc } from "@/lib/trpc";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Compass,
  Edit3,
  FileText,
  Loader2,
  LockKeyhole,
  MapPin,
  NotebookPen,
  Plus,
  Save,
  ShipWheel,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const emptyTrip = {
  title: "",
  destination: "",
  startDate: "",
  endDate: "",
  status: "dreaming" as const,
  notes: "",
};

type TripForm = {
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: "dreaming" | "researching" | "booked" | "completed";
  notes: string;
};

const statusStyles = {
  dreaming: "bg-[#e8d9ef] text-[#6d4778]",
  researching: "bg-[#d7ebe7] text-[#21645f]",
  booked: "bg-[#f6ddb5] text-[#8d592d]",
  completed: "bg-[#dce7d4] text-[#4c6843]",
};

function toTripInput(form: TripForm) {
  return {
    ...form,
    startDate: form.startDate || null,
    endDate: form.endDate || null,
    notes: form.notes || null,
  };
}

export default function MemberDashboard() {
  const utils = trpc.useUtils();
  const overview = trpc.planner.overview.useQuery(undefined, { retry: false });
  const [tripModalOpen, setTripModalOpen] = useState(false);
  const [editingTripId, setEditingTripId] = useState<number | null>(null);
  const [tripForm, setTripForm] = useState<TripForm>(emptyTrip);
  const [noteDraft, setNoteDraft] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editingNoteContent, setEditingNoteContent] = useState("");

  const refresh = () => utils.planner.overview.invalidate();
  const mutationOptions = (message: string) => ({
    onSuccess: async () => {
      await refresh();
      toast.success(message);
    },
    onError: (error: { message: string }) => toast.error(error.message),
  });

  const createTrip = trpc.planner.createTrip.useMutation(mutationOptions("Trip saved"));
  const updateTrip = trpc.planner.updateTrip.useMutation(mutationOptions("Trip updated"));
  const deleteTrip = trpc.planner.deleteTrip.useMutation(mutationOptions("Trip removed"));
  const createNote = trpc.planner.createNote.useMutation(mutationOptions("Note added"));
  const updateNote = trpc.planner.updateNote.useMutation(mutationOptions("Note updated"));
  const deleteNote = trpc.planner.deleteNote.useMutation(mutationOptions("Note removed"));
  const openPlanner = trpc.subscription.openPlanner.useMutation({
    onSuccess: ({ url }) => window.open(url, "_blank", "noopener,noreferrer"),
    onError: error => toast.error(error.message),
  });

  const openNewTrip = () => {
    setEditingTripId(null);
    setTripForm(emptyTrip);
    setTripModalOpen(true);
  };

  const openEditTrip = (trip: NonNullable<typeof overview.data>["trips"][number]) => {
    setEditingTripId(trip.id);
    setTripForm({
      title: trip.title,
      destination: trip.destination,
      startDate: trip.startDate ?? "",
      endDate: trip.endDate ?? "",
      status: trip.status,
      notes: trip.notes ?? "",
    });
    setTripModalOpen(true);
  };

  const submitTrip = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!tripForm.title.trim() || !tripForm.destination.trim()) {
      toast.error("Trip name and destination are required");
      return;
    }
    if (tripForm.startDate && tripForm.endDate && tripForm.endDate < tripForm.startDate) {
      toast.error("End date must be after the start date");
      return;
    }

    if (editingTripId) {
      await updateTrip.mutateAsync({ id: editingTripId, ...toTripInput(tripForm) });
    } else {
      await createTrip.mutateAsync(toTripInput(tripForm));
    }
    setTripModalOpen(false);
  };

  const submitNote = async () => {
    if (!noteDraft.trim()) return;
    await createNote.mutateAsync({ content: noteDraft });
    setNoteDraft("");
  };

  const isSavingTrip = createTrip.isPending || updateTrip.isPending;

  if (overview.isLoading) {
    return <div className="grid min-h-[calc(100vh-4rem)] place-items-center"><div className="flex items-center gap-3 text-sm font-bold text-[#496366]"><Loader2 className="size-5 animate-spin text-[#b8623e]" /> Loading your travel plans…</div></div>;
  }

  if (overview.error) {
    const needsSubscription = overview.error.data?.code === "FORBIDDEN";
    return (
      <div className="grid min-h-[calc(100vh-4rem)] place-items-center px-5 py-16">
        <div className="w-full max-w-xl rounded-[1.5rem] bg-white p-8 text-center shadow-[0_24px_70px_rgba(18,61,64,0.12)] sm:p-12">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#123d40] text-[#f1c98d]"><LockKeyhole className="size-6" /></span>
          <h1 className="mt-7 font-display text-5xl font-medium leading-none">{needsSubscription ? "Membership required" : "Planner unavailable"}</h1>
          <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-[#5a6e70]">{needsSubscription ? "Choose a planner membership to save trips and keep private planning notes." : overview.error.message}</p>
          <a href="/book-it-yourself#membership" className="button-primary mt-8">View planner memberships <ArrowUpRight className="size-4" /></a>
        </div>
      </div>
    );
  }

  const trips = overview.data?.trips ?? [];
  const notes = overview.data?.notes ?? [];
  const bookedCount = trips.filter(trip => trip.status === "booked").length;

  return (
    <div className="px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
      <div className="mx-auto max-w-[1320px]">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="eyebrow">My travel planner</p>
            <h1 className="mt-4 max-w-4xl font-display text-[clamp(3.3rem,6vw,6.2rem)] font-medium leading-[0.88] tracking-[-0.05em] text-[#123d40]">Keep every possibility <span className="italic text-[#b8623e]">in view.</span></h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-[#5a6e70]">Save destinations, track trip progress, and capture the details you do not want to forget.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => openPlanner.mutate()} disabled={openPlanner.isPending} className="button-outline"><ShipWheel className="size-4" /> Browse expeditions</button>
            <button type="button" onClick={openNewTrip} className="button-primary"><Plus className="size-4" /> Add a trip</button>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            [Compass, String(trips.length), "Saved trips"],
            [CalendarDays, String(bookedCount), "Booked journeys"],
            [NotebookPen, String(notes.length), "Planning notes"],
          ].map(([Icon, value, label]) => {
            const StatIcon = Icon as typeof Compass;
            return (
              <div key={label as string} className="rounded-[1.2rem] border border-[#123d40]/8 bg-white/70 p-6 shadow-[0_12px_35px_rgba(18,61,64,0.05)]">
                <div className="flex items-center justify-between"><span className="font-display text-5xl font-medium text-[#123d40]">{value as string}</span><StatIcon className="size-5 text-[#b8623e]" /></div>
                <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.17em] text-[#708183]">{label as string}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[1.3fr_0.7fr]">
          <section>
            <div className="flex items-center justify-between gap-4">
              <div><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#b8623e]">Saved journeys</p><h2 className="mt-2 font-display text-4xl font-semibold text-[#123d40]">Trip board</h2></div>
              <button type="button" onClick={openNewTrip} className="grid size-11 place-items-center rounded-full bg-[#123d40] text-white sm:hidden" aria-label="Add a trip"><Plus className="size-5" /></button>
            </div>

            {trips.length === 0 ? (
              <button type="button" onClick={openNewTrip} className="mt-6 flex min-h-[280px] w-full flex-col items-center justify-center rounded-[1.35rem] border border-dashed border-[#123d40]/20 bg-white/45 p-8 text-center transition hover:bg-white/70">
                <span className="grid size-14 place-items-center rounded-full bg-[#f1c98d] text-[#123d40]"><Plus className="size-6" /></span>
                <span className="mt-6 font-display text-3xl font-semibold text-[#123d40]">Save your first trip</span>
                <span className="mt-3 max-w-sm text-sm leading-6 text-[#6b7d7e]">Start with a destination, a dream, or a journey you have already booked.</span>
              </button>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {trips.map(trip => (
                  <article key={trip.id} className="group rounded-[1.35rem] bg-white p-6 shadow-[0_15px_45px_rgba(18,61,64,0.07)]">
                    <div className="flex items-start justify-between gap-4">
                      <span className={`rounded-full px-3 py-1.5 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] ${statusStyles[trip.status]}`}>{trip.status}</span>
                      <div className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                        <button type="button" onClick={() => openEditTrip(trip)} className="grid size-8 place-items-center rounded-full text-[#708183] hover:bg-[#f3eee4] hover:text-[#123d40]" aria-label={`Edit ${trip.title}`}><Edit3 className="size-4" /></button>
                        <button type="button" onClick={() => window.confirm(`Remove ${trip.title}?`) && deleteTrip.mutate({ id: trip.id })} className="grid size-8 place-items-center rounded-full text-[#708183] hover:bg-red-50 hover:text-red-700" aria-label={`Delete ${trip.title}`}><Trash2 className="size-4" /></button>
                      </div>
                    </div>
                    <h3 className="mt-7 font-display text-3xl font-semibold leading-none text-[#123d40]">{trip.title}</h3>
                    <p className="mt-4 flex items-center gap-2 text-sm font-bold text-[#496366]"><MapPin className="size-4 text-[#b8623e]" /> {trip.destination}</p>
                    {(trip.startDate || trip.endDate) && <p className="mt-3 flex items-center gap-2 text-xs text-[#708183]"><CalendarDays className="size-4" /> {trip.startDate || "Dates open"}{trip.endDate ? ` – ${trip.endDate}` : ""}</p>}
                    {trip.notes && <p className="mt-5 line-clamp-3 border-t border-[#123d40]/8 pt-5 text-sm leading-6 text-[#6b7d7e]">{trip.notes}</p>}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-[1.45rem] bg-[#123d40] p-6 text-white shadow-[0_24px_70px_rgba(18,61,64,0.16)] sm:p-8">
            <div className="flex items-center justify-between"><div><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#f1c98d]">Private notes</p><h2 className="mt-2 font-display text-4xl font-semibold">Planning pad</h2></div><FileText className="size-6 text-[#8ed5de]" /></div>
            <textarea value={noteDraft} onChange={event => setNoteDraft(event.target.value)} placeholder="Capture an idea, question, packing reminder, or must-do…" rows={5} className="mt-7 w-full resize-none rounded-xl border border-white/12 bg-white/[0.07] p-4 text-sm leading-6 text-white outline-none placeholder:text-white/35 focus:border-[#f1c98d]/70" maxLength={10_000} />
            <button type="button" onClick={() => void submitNote()} disabled={!noteDraft.trim() || createNote.isPending} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#f1c98d] px-5 text-sm font-extrabold text-[#123d40] transition hover:bg-white disabled:opacity-45">
              {createNote.isPending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} Add note
            </button>

            <div className="mt-8 space-y-3">
              {notes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-sm leading-6 text-white/45">Your notes will stay private to this account.</div>
              ) : notes.map(note => (
                <article key={note.id} className="rounded-xl bg-white/[0.07] p-4">
                  {editingNoteId === note.id ? (
                    <>
                      <textarea value={editingNoteContent} onChange={event => setEditingNoteContent(event.target.value)} rows={4} className="w-full resize-none rounded-lg border border-white/15 bg-black/10 p-3 text-sm leading-6 text-white outline-none focus:border-[#f1c98d]/70" />
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={async () => { await updateNote.mutateAsync({ id: note.id, content: editingNoteContent }); setEditingNoteId(null); }} disabled={!editingNoteContent.trim() || updateNote.isPending} className="inline-flex min-h-9 flex-1 items-center justify-center gap-2 rounded-full bg-[#f1c98d] px-3 text-xs font-extrabold text-[#123d40]"><Save className="size-3.5" /> Save</button>
                        <button type="button" onClick={() => setEditingNoteId(null)} className="grid size-9 place-items-center rounded-full border border-white/15" aria-label="Cancel edit"><X className="size-4" /></button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="whitespace-pre-wrap text-sm leading-6 text-white/78">{note.content}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3">
                        <span className="text-[0.62rem] text-white/35">{new Date(note.updatedAt).toLocaleDateString()}</span>
                        <div className="flex gap-1">
                          <button type="button" onClick={() => { setEditingNoteId(note.id); setEditingNoteContent(note.content); }} className="grid size-8 place-items-center rounded-full text-white/50 hover:bg-white/10 hover:text-white" aria-label="Edit note"><Edit3 className="size-3.5" /></button>
                          <button type="button" onClick={() => window.confirm("Remove this note?") && deleteNote.mutate({ id: note.id })} className="grid size-8 place-items-center rounded-full text-white/50 hover:bg-red-500/15 hover:text-red-200" aria-label="Delete note"><Trash2 className="size-3.5" /></button>
                        </div>
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>

      {tripModalOpen && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#082f32]/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="trip-dialog-title" onMouseDown={event => { if (event.currentTarget === event.target) setTripModalOpen(false); }}>
          <form onSubmit={submitTrip} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[1.5rem] bg-[#f7f3ea] p-6 shadow-2xl sm:p-9">
            <div className="flex items-start justify-between gap-5">
              <div><p className="text-xs font-extrabold uppercase tracking-[0.19em] text-[#b8623e]">{editingTripId ? "Update journey" : "New journey"}</p><h2 id="trip-dialog-title" className="mt-2 font-display text-4xl font-semibold text-[#123d40]">{editingTripId ? "Edit saved trip" : "Save a trip"}</h2></div>
              <button type="button" onClick={() => setTripModalOpen(false)} className="grid size-10 place-items-center rounded-full border border-[#123d40]/12 text-[#123d40]" aria-label="Close"><X className="size-5" /></button>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2"><span className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#496366]">Trip name</span><input value={tripForm.title} onChange={event => setTripForm({ ...tripForm, title: event.target.value })} placeholder="Anniversary in the Galápagos" className="mt-2 w-full rounded-xl border border-[#123d40]/14 bg-white px-4 py-3 text-sm outline-none focus:border-[#b8623e]" maxLength={160} required /></label>
              <label className="sm:col-span-2"><span className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#496366]">Destination</span><input value={tripForm.destination} onChange={event => setTripForm({ ...tripForm, destination: event.target.value })} placeholder="Galápagos Islands" className="mt-2 w-full rounded-xl border border-[#123d40]/14 bg-white px-4 py-3 text-sm outline-none focus:border-[#b8623e]" maxLength={160} required /></label>
              <label><span className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#496366]">Start date</span><input type="date" value={tripForm.startDate} onChange={event => setTripForm({ ...tripForm, startDate: event.target.value })} className="mt-2 w-full rounded-xl border border-[#123d40]/14 bg-white px-4 py-3 text-sm outline-none focus:border-[#b8623e]" /></label>
              <label><span className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#496366]">End date</span><input type="date" value={tripForm.endDate} onChange={event => setTripForm({ ...tripForm, endDate: event.target.value })} className="mt-2 w-full rounded-xl border border-[#123d40]/14 bg-white px-4 py-3 text-sm outline-none focus:border-[#b8623e]" /></label>
              <label className="sm:col-span-2"><span className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#496366]">Status</span><select value={tripForm.status} onChange={event => setTripForm({ ...tripForm, status: event.target.value as TripForm["status"] })} className="mt-2 w-full rounded-xl border border-[#123d40]/14 bg-white px-4 py-3 text-sm outline-none focus:border-[#b8623e]"><option value="dreaming">Dreaming</option><option value="researching">Researching</option><option value="booked">Booked</option><option value="completed">Completed</option></select></label>
              <label className="sm:col-span-2"><span className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#496366]">Trip notes</span><textarea value={tripForm.notes} onChange={event => setTripForm({ ...tripForm, notes: event.target.value })} placeholder="Cabin ideas, celebrations, accessibility needs, places to visit…" rows={5} className="mt-2 w-full resize-none rounded-xl border border-[#123d40]/14 bg-white px-4 py-3 text-sm leading-6 outline-none focus:border-[#b8623e]" maxLength={5_000} /></label>
            </div>
            <button type="submit" disabled={isSavingTrip} className="button-primary mt-7 w-full">{isSavingTrip ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} {editingTripId ? "Save changes" : "Save trip"}</button>
          </form>
        </div>
      )}
    </div>
  );
}
