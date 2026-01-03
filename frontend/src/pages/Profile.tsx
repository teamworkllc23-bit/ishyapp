import { useState, useEffect } from "react";
import { Layout } from "@components/Layout";
import { useProfile, useUpdateProfile } from "@hooks/use-profiles";
import { useAuth } from "@hooks/use-auth";
import { useToast } from "@hooks/use-toast";
import { Loader2, Save, Camera } from "lucide-react";

export default function Profile() {
  const { data: profile, isLoading } = useProfile();
  const { user } = useAuth();
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    username: "",
    bio: "",
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        username: profile.username,
        bio: profile.bio || "",
      });
    } else if (user) {
        // Pre-fill from auth user if no profile exists yet
        setFormData(prev => ({ ...prev, username: user.firstName || "User" }));
    }
  }, [profile, user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData, {
      onSuccess: () => {
        toast({ title: "Profile Updated", description: "Your changes have been saved." });
      },
    });
  };

  if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>;

  return (
    <Layout header={<h1 className="text-3xl font-display font-bold">Your Profile</h1>}>
      <div className="max-w-2xl mx-auto">
        <div className="bg-card rounded-3xl p-8 shadow-xl shadow-black/5 border border-border">
          
          {/* Avatar Section */}
          <div className="flex flex-col items-center mb-10">
            <div className="relative group cursor-pointer">
              <div className="w-32 h-32 rounded-3xl bg-gradient-brand flex items-center justify-center text-white text-4xl font-bold shadow-2xl shadow-primary/30">
                {formData.username.slice(0, 2).toUpperCase() || "ME"}
              </div>
              <div className="absolute inset-0 bg-black/40 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="text-white w-8 h-8" />
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Tap to change avatar</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground/80 ml-1">Username</label>
              <input
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-muted/30 border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                placeholder="How should we call you?"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground/80 ml-1">Bio</label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-muted/30 border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none min-h-[120px] resize-none"
                placeholder="Tell us a bit about yourself..."
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isPending}
                className="w-full py-4 rounded-xl font-bold text-lg bg-foreground text-background hover:bg-primary hover:text-white hover:shadow-xl hover:shadow-primary/25 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isPending ? <Loader2 className="animate-spin" /> : <Save className="w-5 h-5" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
