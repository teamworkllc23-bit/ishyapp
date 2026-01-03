import { useState, useEffect } from "react";
import { Layout } from "@components/Layout";
import { UserCard } from "@components/UserCard";
import { useNearbyUsers } from "@hooks/use-profiles";
import { useCreateInteraction } from "@hooks/use-interactions";
import { useAuth } from "@hooks/use-auth";
import { useToast } from "@hooks/use-toast";
import { Loader2, MapPinOff, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

export default function Lobby() {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { data: users, isLoading, refetch } = useNearbyUsers(coords?.lat ?? null, coords?.lng ?? null);
  const { mutate: connect, isPending } = useCreateInteraction();
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        setError("Unable to retrieve your location");
      }
    );
  }, []);

  const handleConnect = (receiverId: string, username: string) => {
    connect(receiverId, {
      onSuccess: () => {
        toast({
          title: "Request Sent!",
          description: `You waved at ${username}. Wait for them to wave back!`,
          variant: "default",
        });
      },
      onError: () => {
        toast({
          title: "Oops!",
          description: "Could not send request. Try again later.",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <Layout
      header={
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Lobby</h1>
            <p className="text-muted-foreground">Discover people within 1000 ft.</p>
          </div>
          <button 
            onClick={() => refetch()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/10 text-secondary-foreground hover:bg-secondary/20 transition-colors self-start md:self-auto font-medium"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      }
    >
      {error ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
            <MapPinOff className="w-10 h-10 text-destructive" />
          </div>
          <h2 className="text-xl font-bold mb-2">Location Required</h2>
          <p className="text-muted-foreground max-w-sm mx-auto">
            We need your location to show you people nearby. Please enable location permissions in your browser.
          </p>
        </div>
      ) : !coords || isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground font-medium animate-pulse">Scanning area...</p>
        </div>
      ) : users?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-24 h-24 mb-6 relative">
             <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping opacity-20" />
             <div className="absolute inset-0 bg-secondary/20 rounded-full animate-ping opacity-20 delay-150" />
             <div className="relative z-10 w-full h-full bg-muted rounded-full flex items-center justify-center">
                <span className="text-4xl">🦗</span>
             </div>
          </div>
          <h2 className="text-xl font-bold mb-2">It's quiet here...</h2>
          <p className="text-muted-foreground max-w-sm mx-auto">
            No one found nearby right now. Check back later or try moving to a busier spot!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users?.filter(u => u.userId !== user?.id).map((nearbyUser) => (
            <UserCard 
              key={nearbyUser.id} 
              user={nearbyUser} 
              onConnect={() => handleConnect(nearbyUser.userId, nearbyUser.username)}
              isPending={isPending}
            />
          ))}
        </div>
      )}
    </Layout>
  );
}
