import { motion } from "framer-motion";
import { MapPin, Heart, MessageCircle } from "lucide-react";
import type { NearbyUser } from "@models/schema";
import { cn } from "@utils/utils";

interface UserCardProps {
  user: NearbyUser;
  onConnect?: () => void;
  isPending?: boolean;
}

export function UserCard({ user, onConnect, isPending }: UserCardProps) {
  // Generate random avatar background if no image
  const initials = user.username.slice(0, 2).toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className="bg-card rounded-2xl p-6 shadow-lg shadow-black/5 border border-border/50 hover:shadow-xl hover:border-primary/20 transition-all group relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
        {user.distance !== undefined && (
          <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground bg-muted/50 px-2 py-1 rounded-full backdrop-blur-sm">
            <MapPin className="w-3 h-3" />
            <span>{Math.round(user.distance)}m away</span>
          </div>
        )}
      </div>

      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-primary font-bold text-xl shrink-0">
          {initials}
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold font-display truncate">{user.username}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1 min-h-[2.5rem]">
            {user.bio || "No bio yet..."}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {/* Placeholder interests if none exist */}
        <span className="px-2.5 py-1 rounded-lg bg-secondary/10 text-secondary-foreground text-xs font-medium border border-secondary/20">
          Movies
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-700 text-xs font-medium border border-purple-500/20">
          Gaming
        </span>
      </div>

      <div className="mt-6">
        <button
          onClick={onConnect}
          disabled={isPending}
          className={cn(
            "w-full py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all",
            "bg-foreground text-background hover:bg-primary hover:text-white hover:shadow-lg hover:shadow-primary/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {isPending ? (
            "Connecting..."
          ) : (
            <>
              <MessageCircle className="w-4 h-4" />
              Say Hi
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
