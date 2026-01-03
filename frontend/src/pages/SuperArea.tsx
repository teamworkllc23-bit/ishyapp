import { Layout } from "@components/Layout";
import { useInteractions } from "@hooks/use-interactions";
import { Star, MessageCircle } from "lucide-react";
import { Link } from "wouter";

export default function SuperArea() {
  const { data: interactions } = useInteractions();
  
  // Filter for 'saved' interactions
  const savedConnections = interactions?.filter(i => i.status === 'saved') || [];

  return (
    <Layout
      header={
        <div>
          <h1 className="text-3xl font-display font-bold text-yellow-600 dark:text-yellow-500 flex items-center gap-2">
            <Star className="fill-current w-8 h-8" />
            Super Area
          </h1>
          <p className="text-muted-foreground">Your permanent connections. No time limits here.</p>
        </div>
      }
    >
      {savedConnections.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-3xl bg-muted/30">
          <div className="w-20 h-20 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center mb-6 text-yellow-600">
            <Star className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-bold mb-2">No Super Connections Yet</h2>
          <p className="text-muted-foreground max-w-sm mx-auto mb-6">
            When you really click with someone, save them to your Super Area to keep the connection forever.
          </p>
          <Link href="/" className="px-6 py-2 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
            Find People
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedConnections.map((connection) => (
            <div key={connection.id} className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 border border-yellow-200 dark:border-yellow-800/30 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-white dark:bg-card shadow-sm flex items-center justify-center text-2xl font-bold text-yellow-600">
                  {connection.otherUser.username.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold">{connection.otherUser.username}</h3>
                  <div className="flex items-center gap-1 text-xs text-yellow-700 dark:text-yellow-500 font-medium px-2 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-900/30 w-fit mt-1">
                    <Star className="w-3 h-3 fill-current" />
                    <span>Super Connected</span>
                  </div>
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground mb-6 line-clamp-2 min-h-[2.5rem]">
                {connection.otherUser.bio || "No bio available."}
              </p>
              
              <Link href="/messages">
                <button className="w-full py-2.5 rounded-xl bg-yellow-500 text-white font-semibold hover:bg-yellow-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/20">
                  <MessageCircle className="w-4 h-4" />
                  Chat Now
                </button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
