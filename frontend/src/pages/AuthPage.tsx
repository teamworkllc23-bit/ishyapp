import { motion } from "framer-motion";
import { ArrowRight, Lock, UserCircle } from "lucide-react";

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 overflow-hidden relative">
      {/* Decorative background blobs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-50" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-secondary/20 rounded-full blur-3xl opacity-50" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: "spring" }}
        className="w-full max-w-md bg-card rounded-3xl p-8 shadow-2xl shadow-black/10 border border-border relative z-10"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-brand flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-primary/30 rotate-3">
            iS
          </div>
          <h1 className="text-4xl font-display font-bold mb-3 tracking-tight">
            Hello, <span className="text-gradient-brand">iShy</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Connect with people around you without the fear of rejection.
          </p>
        </div>

        <div className="space-y-4">
          <a 
            href="/api/login" 
            className="group relative w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold text-lg bg-foreground text-background hover:bg-primary hover:text-white transition-all shadow-lg hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-1 active:translate-y-0 active:scale-95"
          >
            <span>Get Started</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </a>
          
          <div className="flex items-center gap-4 py-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Safe & Secure</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-muted/50 text-center">
              <Lock className="w-6 h-6 text-primary/80" />
              <span className="text-xs font-medium text-muted-foreground">Privacy First</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-muted/50 text-center">
              <UserCircle className="w-6 h-6 text-secondary/80" />
              <span className="text-xs font-medium text-muted-foreground">Verified Users</span>
            </div>
          </div>
        </div>
      </motion.div>
      
      <p className="mt-8 text-sm text-muted-foreground opacity-60">
        © 2025 iShy Social. All rights reserved.
      </p>
    </div>
  );
}
