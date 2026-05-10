import { useState } from "react";
import { motion } from "framer-motion";
import { Settings, User, Bell, Shield, Link as LinkIcon, Save, Check } from "lucide-react";
import { useUser } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const inputCls = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-violet/50 transition-all";

export default function ProviderSettings() {
  const { user } = useUser();
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState({
    displayName: user?.fullName || "",
    companyName: "",
    website: "",
    description: "",
    phone: "",
  });

  const [notifs, setNotifs] = useState({
    newBookings: true,
    reviewAlerts: true,
    weeklyReport: false,
    marketingEmails: false,
  });

  const handleSave = () => {
    setSaved(true);
    toast.success("Settings saved");
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-8 text-white min-h-screen max-w-3xl">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Settings className="h-7 w-7 text-slate-400" /> Provider Settings
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Configure your provider profile and preferences</p>
      </motion.div>

      {/* Profile Section */}
      <div className="rounded-[2rem] border border-white/5 bg-white/[0.02] p-8 mb-6">
        <h2 className="text-lg font-bold mb-6 flex items-center gap-2"><User className="h-5 w-5 text-violet" /> Business Profile</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Display Name</label>
            <input className={inputCls} value={profile.displayName} onChange={e => setProfile(p => ({ ...p, displayName: e.target.value }))} placeholder="Your name or brand" />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Company Name</label>
            <input className={inputCls} value={profile.companyName} onChange={e => setProfile(p => ({ ...p, companyName: e.target.value }))} placeholder="Company or operator name" />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Website</label>
            <input className={inputCls} value={profile.website} onChange={e => setProfile(p => ({ ...p, website: e.target.value }))} placeholder="https://yoursite.com" />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Contact Phone</label>
            <input className={inputCls} value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="+91 XXXXXXXXXX" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">About Your Business</label>
            <textarea
              className={`${inputCls} h-24 resize-none`}
              value={profile.description}
              onChange={e => setProfile(p => ({ ...p, description: e.target.value }))}
              placeholder="Describe your services, specialties, and what travelers can expect..."
            />
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="rounded-[2rem] border border-white/5 bg-white/[0.02] p-8 mb-6">
        <h2 className="text-lg font-bold mb-6 flex items-center gap-2"><Bell className="h-5 w-5 text-amber" /> Notification Preferences</h2>
        <div className="space-y-4">
          {[
            { key: "newBookings", label: "New Booking Alerts", desc: "Get notified when travelers select your listings" },
            { key: "reviewAlerts", label: "Review Notifications", desc: "Be informed when travelers leave reviews" },
            { key: "weeklyReport", label: "Weekly Analytics Report", desc: "Summary of listing views and performance" },
            { key: "marketingEmails", label: "Marketing Tips", desc: "Receive tips to improve your listing visibility" },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <button
                onClick={() => setNotifs(n => ({ ...n, [item.key]: !n[item.key as keyof typeof n] }))}
                className={`relative h-6 w-11 rounded-full transition-colors ${notifs[item.key as keyof typeof notifs] ? "bg-violet" : "bg-white/10"}`}
              >
                <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${notifs[item.key as keyof typeof notifs] ? "translate-x-5" : "translate-x-0"}`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Account Info */}
      <div className="rounded-[2rem] border border-white/5 bg-white/[0.02] p-8 mb-8">
        <h2 className="text-lg font-bold mb-6 flex items-center gap-2"><Shield className="h-5 w-5 text-blue-400" /> Account Information</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-white/5">
            <div>
              <p className="text-sm font-medium">Email Address</p>
              <p className="text-xs text-muted-foreground">{user?.primaryEmailAddress?.emailAddress || "Not set"}</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald/10 text-emerald border border-emerald/20">Verified</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-white/5">
            <div>
              <p className="text-sm font-medium">Account Type</p>
              <p className="text-xs text-muted-foreground">Traveloop Service Provider</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet/10 text-violet border border-violet/20">Provider</span>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium">Member Since</p>
              <p className="text-xs text-muted-foreground">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" }) : "2025"}</p>
            </div>
          </div>
        </div>
      </div>

      <Button onClick={handleSave} className="rounded-2xl bg-violet hover:bg-violet/80 text-white gap-2 font-bold px-8 py-6 text-base">
        {saved ? <Check className="h-5 w-5" /> : <Save className="h-5 w-5" />}
        {saved ? "Saved!" : "Save Changes"}
      </Button>
    </div>
  );
}
