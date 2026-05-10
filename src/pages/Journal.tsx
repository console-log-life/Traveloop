import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Plus, Trash2, ChevronDown, ChevronUp, Loader2, FileText, Pencil, Check, X } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface Trip {
  id: string;
  title: string;
  description?: string;
  journal?: string;
  stops?: { cityName: string }[];
}

interface Note {
  id: string;
  content: string;
  createdAt: string;
  tripId: string;
}

export default function Journal() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [notes, setNotes] = useState<Record<string, Note[]>>({});
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState<Record<string, string>>({});
  const [addingNote, setAddingNote] = useState<string | null>(null);
  const [editingJournal, setEditingJournal] = useState<string | null>(null);
  const [journalDraft, setJournalDraft] = useState<Record<string, string>>({});
  const [savingJournal, setSavingJournal] = useState(false);

  useEffect(() => {
    api.get("/trips").then(data => {
      setTrips(data);
      setLoading(false);
    }).catch(() => {
      toast.error("Failed to load trips");
      setLoading(false);
    });
  }, []);

  const toggleExpand = async (tripId: string) => {
    if (expanded === tripId) { setExpanded(null); return; }
    setExpanded(tripId);
    if (!notes[tripId]) {
      try {
        const data = await api.get(`/trips/${tripId}/notes`);
        setNotes(n => ({ ...n, [tripId]: data }));
      } catch { toast.error("Failed to load notes"); }
    }
  };

  const addNote = async (tripId: string) => {
    const content = noteInput[tripId]?.trim();
    if (!content) return;
    setAddingNote(tripId);
    try {
      const note = await api.post(`/trips/${tripId}/notes`, { content });
      setNotes(n => ({ ...n, [tripId]: [note, ...(n[tripId] || [])] }));
      setNoteInput(n => ({ ...n, [tripId]: "" }));
      toast.success("Note added");
    } catch { toast.error("Failed to add note"); }
    finally { setAddingNote(null); }
  };

  const deleteNote = async (tripId: string, noteId: string) => {
    try {
      await api.delete(`/trips/${tripId}/notes/${noteId}`);
      setNotes(n => ({ ...n, [tripId]: n[tripId].filter(x => x.id !== noteId) }));
    } catch { toast.error("Failed to delete"); }
  };

  const startEditJournal = (trip: Trip) => {
    setEditingJournal(trip.id);
    setJournalDraft(d => ({ ...d, [trip.id]: trip.journal || "" }));
  };

  const saveJournal = async (tripId: string) => {
    setSavingJournal(true);
    try {
      await api.patch(`/trips/${tripId}`, { journal: journalDraft[tripId] });
      setTrips(t => t.map(tr => tr.id === tripId ? { ...tr, journal: journalDraft[tripId] } : tr));
      setEditingJournal(null);
      toast.success("Journal saved");
    } catch { toast.error("Failed to save journal"); }
    finally { setSavingJournal(false); }
  };

  const totalNotes = Object.values(notes).reduce((a, arr) => a + arr.length, 0);

  return (
    <div className="min-h-screen bg-background p-6 md:p-10 text-foreground">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-display font-bold tracking-tight mb-2 flex items-center gap-3">
              <BookOpen className="h-9 w-9 text-violet" /> Travel Journal
            </h1>
            <p className="text-muted-foreground">Write notes, thoughts, and memories for each trip.</p>
          </div>
          <div className="flex gap-6 text-center">
            <div>
              <p className="text-3xl font-bold text-violet">{trips.length}</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Trips</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-cyan">{totalNotes}</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Notes</p>
            </div>
          </div>
        </div>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-violet" />
        </div>
      ) : trips.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <BookOpen className="h-20 w-20 mx-auto mb-4 opacity-10" />
          <p className="text-2xl font-bold text-foreground/30 mb-2">No trips yet</p>
          <p className="text-sm">Create a trip in the Dashboard to start journaling.</p>
        </div>
      ) : (
        <div className="space-y-4 max-w-4xl">
          <AnimatePresence>
            {trips.map((trip, i) => {
              const isOpen = expanded === trip.id;
              const isEditing = editingJournal === trip.id;
              const tripNotes = notes[trip.id] || [];
              return (
                <motion.div key={trip.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  className="rounded-[2rem] border border-border/50 bg-card/40 overflow-hidden backdrop-blur-sm">
                  {/* Trip header */}
                  <button onClick={() => toggleExpand(trip.id)}
                    className="w-full flex items-center justify-between p-6 text-left hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet/20 to-cyan/10 border border-violet/20 flex items-center justify-center shrink-0">
                        <FileText className="h-5 w-5 text-violet" />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold">{trip.title}</h2>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          {trip.stops?.slice(0, 3).map(s => s.cityName).join(" → ") || "No stops yet"}
                          {tripNotes.length > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-violet/10 text-violet text-[10px] font-bold border border-violet/20">
                              {tripNotes.length} notes
                            </span>
                          )}
                          {trip.journal && (
                            <span className="px-2 py-0.5 rounded-full bg-cyan/10 text-cyan text-[10px] font-bold border border-cyan/20">
                              journal
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    {isOpen ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />}
                  </button>

                  {/* Expanded content */}
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }} className="border-t border-border/30">
                        <div className="p-6 space-y-6">
                          {/* Trip journal section */}
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Trip Journal</h3>
                              {!isEditing && (
                                <button onClick={() => startEditJournal(trip)}
                                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-violet transition-colors">
                                  <Pencil className="h-3.5 w-3.5" /> Edit
                                </button>
                              )}
                            </div>
                            {isEditing ? (
                              <div className="space-y-3">
                                <textarea
                                  value={journalDraft[trip.id] || ""}
                                  onChange={e => setJournalDraft(d => ({ ...d, [trip.id]: e.target.value }))}
                                  placeholder="Write your travel memories, highlights, and experiences..."
                                  className="w-full h-40 bg-white/5 border border-white/10 rounded-2xl p-4 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-violet/50 text-foreground placeholder:text-muted-foreground"
                                />
                                <div className="flex gap-2">
                                  <Button onClick={() => saveJournal(trip.id)} disabled={savingJournal} size="sm"
                                    className="rounded-xl bg-violet hover:bg-violet/80 text-white gap-1.5">
                                    {savingJournal ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Save
                                  </Button>
                                  <Button variant="ghost" size="sm" onClick={() => setEditingJournal(null)} className="rounded-xl gap-1.5">
                                    <X className="h-3.5 w-3.5" /> Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : trip.journal ? (
                              <p className="text-sm text-foreground/80 leading-relaxed bg-white/[0.03] border border-border/30 rounded-2xl p-4">
                                {trip.journal}
                              </p>
                            ) : (
                              <button onClick={() => startEditJournal(trip)}
                                className="w-full py-6 border border-dashed border-border/40 rounded-2xl text-sm text-muted-foreground hover:border-violet/40 hover:text-violet transition-colors flex items-center justify-center gap-2">
                                <Pencil className="h-4 w-4" /> Click to write your trip journal...
                              </button>
                            )}
                          </div>

                          {/* Quick notes */}
                          <div>
                            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-3">Quick Notes</h3>
                            <div className="flex gap-2 mb-4">
                              <input
                                value={noteInput[trip.id] || ""}
                                onChange={e => setNoteInput(n => ({ ...n, [trip.id]: e.target.value }))}
                                onKeyDown={e => e.key === "Enter" && addNote(trip.id)}
                                placeholder="Add a note or reminder... (Enter to save)"
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-cyan/50 text-foreground placeholder:text-muted-foreground"
                              />
                              <Button onClick={() => addNote(trip.id)} disabled={addingNote === trip.id} size="sm"
                                className="rounded-xl bg-cyan/10 border border-cyan/20 text-cyan hover:bg-cyan/20 gap-1.5 px-4">
                                {addingNote === trip.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                              </Button>
                            </div>
                            {tripNotes.length === 0 ? (
                              <p className="text-sm text-muted-foreground text-center py-4">No notes yet. Add your first note above.</p>
                            ) : (
                              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                <AnimatePresence>
                                  {tripNotes.map(note => (
                                    <motion.div key={note.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                                      className="flex items-start justify-between gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-border/20 group">
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm text-foreground/90 break-words">{note.content}</p>
                                        <p className="text-[10px] text-muted-foreground mt-1">
                                          {new Date(note.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                                        </p>
                                      </div>
                                      <button onClick={() => deleteNote(trip.id, note.id)}
                                        className="p-1 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100 shrink-0">
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </motion.div>
                                  ))}
                                </AnimatePresence>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
