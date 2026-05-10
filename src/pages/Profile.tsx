import { useState } from "react";
import { motion } from "framer-motion";
import { useUser, useClerk } from "@clerk/clerk-react";
import { User, Edit2, Check, Camera, MapPin, Globe, Mail, Calendar, TrendingUp, Plane, Luggage, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const TRAVEL_STYLES = ["Adventure", "Cultural", "Luxury", "Budget", "Solo", "Family", "Business", "Eco-friendly"];
const INTERESTS = ["Mountains", "Beaches", "History", "Food", "Nightlife", "Wildlife", "Architecture", "Photography", "Local Markets", "Hiking", "Museums", "Festivals"];

export default function Profile() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedStyles, setSelectedStyles] = useState<string[]>(["Adventure", "Cultural"]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(["Mountains", "Food", "Photography"]);
  const [bio, setBio] = useState("Passionate traveler exploring the world one city at a time.");
  const [location, setLocation] = useState("India");
  const [website, setWebsite] = useState("");

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    setEditing(false);
    toast.success("Profile updated!");
  };

  const toggleStyle = (s: string) => setSelectedStyles(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  const toggleInterest = (s: string) => setSelectedInterests(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  const stats = [
    { label: "Trips Planned", value: "—", icon: Plane, color: "text-cyan" },
    { label: "Countries Visited", value: "—", icon: Globe, color: "text-violet" },
    { label: "Cities Explored", value: "—", icon: MapPin, color: "text-amber" },
    { label: "Travel Score", value: "—", icon: TrendingUp, color: "text-emerald" },
  ];

  return (
    <div className="min-h-screen bg-background p-6 md:p-10 text-foreground max-w-3xl">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-4xl font-display font-bold tracking-tight mb-1 flex items-center gap-3">
          <User className="h-9 w-9 text-cyan" /> Your Profile
        </h1>
        <p className="text-muted-foreground">Manage your traveler identity and preferences.</p>
      </motion.div>

      {/* Avatar / Name Card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="rounded-[2rem] border border-border/50 bg-card/40 backdrop-blur-sm p-8 mb-6">
        <div className="flex items-start gap-6">
          <div className="relative shrink-0">
            <div className="h-24 w-24 rounded-3xl overflow-hidden border-2 border-white/10 bg-gradient-to-tr from-cyan/20 to-violet/20">
              {user?.imageUrl
                ? <img src={user.imageUrl} alt="Avatar" className="h-full w-full object-cover" />
                : <div className="h-full w-full flex items-center justify-center text-3xl font-bold text-cyan">
                    {user?.firstName?.[0] ?? "U"}
                  </div>
              }
            </div>
            <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-xl bg-violet/20 border border-violet/30 flex items-center justify-center cursor-pointer hover:bg-violet/30 transition-colors">
              <Camera className="h-3.5 w-3.5 text-violet" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h2 className="text-2xl font-bold">{user?.fullName || "Traveler"}</h2>
                <p className="text-muted-foreground text-sm flex items-center gap-1.5 mt-0.5">
                  <Mail className="h-3.5 w-3.5" /> {user?.primaryEmailAddress?.emailAddress}
                </p>
              </div>
              {!editing && (
                <Button onClick={() => setEditing(true)} variant="outline" size="sm" className="rounded-xl gap-1.5 border-white/10 hover:border-cyan/30 hover:text-cyan">
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </Button>
              )}
            </div>
            {editing ? (
              <textarea value={bio} onChange={e => setBio(e.target.value)}
                className="w-full h-16 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-cyan/50 text-foreground placeholder:text-muted-foreground mt-2"
                placeholder="Write a short bio..." />
            ) : (
              <p className="text-sm text-muted-foreground mt-2">{bio}</p>
            )}
            {editing ? (
              <div className="flex gap-3 mt-3">
                <input value={location} onChange={e => setLocation(e.target.value)} placeholder="Location"
                  className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-sm focus:outline-none flex-1 text-foreground" />
                <input value={website} onChange={e => setWebsite(e.target.value)} placeholder="Website"
                  className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-sm focus:outline-none flex-1 text-foreground" />
              </div>
            ) : (
              <div className="flex items-center gap-4 mt-2">
                {location && <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> {location}</p>}
                {website && <p className="text-xs text-muted-foreground flex items-center gap-1"><Globe className="h-3 w-3" /> {website}</p>}
                <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "2025"}</p>
              </div>
            )}
          </div>
        </div>
        {editing && (
          <div className="flex gap-3 mt-6 pt-4 border-t border-border/30">
            <Button onClick={handleSave} disabled={saving} className="rounded-xl bg-cyan/10 border border-cyan/20 text-cyan hover:bg-cyan/20 gap-1.5">
              {saving ? "Saving..." : <><Check className="h-4 w-4" /> Save Changes</>}
            </Button>
            <Button variant="ghost" onClick={() => setEditing(false)} className="rounded-xl">Cancel</Button>
          </div>
        )}
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {stats.map(stat => (
          <div key={stat.label} className="rounded-2xl border border-border/30 bg-card/30 p-5 text-center">
            <stat.icon className={`h-5 w-5 mx-auto mb-2 ${stat.color}`} />
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </motion.div>

      {/* Travel Style */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="rounded-[2rem] border border-border/50 bg-card/40 backdrop-blur-sm p-6 mb-6">
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
          <Luggage className="h-4 w-4" /> Travel Style
        </h3>
        <div className="flex flex-wrap gap-2">
          {TRAVEL_STYLES.map(s => (
            <button key={s} onClick={() => editing && toggleStyle(s)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                selectedStyles.includes(s)
                  ? "bg-cyan/10 border-cyan/30 text-cyan"
                  : "bg-white/[0.03] border-border/30 text-muted-foreground hover:border-white/20"
              } ${!editing ? "cursor-default" : ""}`}>
              {s}
            </button>
          ))}
        </div>
        {!editing && <p className="text-xs text-muted-foreground mt-3">Click Edit to update your travel style.</p>}
      </motion.div>

      {/* Interests */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        className="rounded-[2rem] border border-border/50 bg-card/40 backdrop-blur-sm p-6 mb-6">
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="h-4 w-4" /> Travel Interests
        </h3>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map(s => (
            <button key={s} onClick={() => editing && toggleInterest(s)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                selectedInterests.includes(s)
                  ? "bg-violet/10 border-violet/30 text-violet"
                  : "bg-white/[0.03] border-border/30 text-muted-foreground hover:border-white/20"
              } ${!editing ? "cursor-default" : ""}`}>
              {s}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="rounded-[2rem] border border-border/50 bg-card/40 backdrop-blur-sm p-6 mb-6">
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Quick Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Link to="/provider" className="flex items-center gap-3 p-4 rounded-2xl bg-violet/5 border border-violet/20 hover:bg-violet/10 transition-colors">
            <div className="h-9 w-9 rounded-xl bg-violet/20 flex items-center justify-center"><Plane className="h-4 w-4 text-violet" /></div>
            <div>
              <p className="text-sm font-bold">Service Provider Portal</p>
              <p className="text-xs text-muted-foreground">List flights, hotels & more</p>
            </div>
          </Link>
          <Link to="/dashboard" className="flex items-center gap-3 p-4 rounded-2xl bg-cyan/5 border border-cyan/20 hover:bg-cyan/10 transition-colors">
            <div className="h-9 w-9 rounded-xl bg-cyan/20 flex items-center justify-center"><MapPin className="h-4 w-4 text-cyan" /></div>
            <div>
              <p className="text-sm font-bold">My Trips</p>
              <p className="text-xs text-muted-foreground">View and manage all trips</p>
            </div>
          </Link>
        </div>
      </motion.div>

      {/* Sign out */}
      <Button
        onClick={() => signOut()}
        variant="outline"
        className="rounded-2xl border-red-500/20 text-red-400 hover:bg-red-500/10 gap-2"
      >
        <LogOut className="h-4 w-4" /> Sign Out
      </Button>
    </div>
  );
}
