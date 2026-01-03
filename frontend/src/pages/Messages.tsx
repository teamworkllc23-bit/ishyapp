import { useState } from "react";
import { Layout } from "@components/Layout";
import { useInteractions } from "@hooks/use-interactions";
import { useMessages, useSendMessage } from "@hooks/use-messages";
import { useAuth } from "@hooks/use-auth";
import { cn } from "@lib/utils";
import { Send, Clock, Star, XCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Messages() {
  const { data: interactions } = useInteractions();
  const { user } = useAuth();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Filter active chats (accepted status)
  const activeChats = interactions?.filter(i => i.status === 'accepted') || [];
  
  const selectedChat = activeChats.find(c => c.id === selectedId);

  return (
    <Layout header={<h1 className="text-3xl font-display font-bold">Messages</h1>}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-12rem)] min-h-[500px]">
        {/* Chat List */}
        <div className="bg-card rounded-2xl border border-border flex flex-col overflow-hidden">
          <div className="p-4 border-b border-border bg-muted/30">
            <h2 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Active Chats</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {activeChats.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                No active chats yet. Go to the Lobby to meet people!
              </div>
            ) : (
              activeChats.map(chat => (
                <button
                  key={chat.id}
                  onClick={() => setSelectedId(chat.id)}
                  className={cn(
                    "w-full p-3 rounded-xl flex items-center gap-3 transition-colors text-left",
                    selectedId === chat.id 
                      ? "bg-primary/10 text-primary border border-primary/20" 
                      : "hover:bg-muted"
                  )}
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-sm">
                    {chat.otherUser.username.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <span className="font-semibold truncate">{chat.otherUser.username}</span>
                      {/* Interaction window timer */}
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        24h
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">Click to chat...</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="md:col-span-2 bg-card rounded-2xl border border-border flex flex-col overflow-hidden shadow-sm">
          {selectedId ? (
            <ChatInterface interactionId={selectedId} otherUserName={selectedChat?.otherUser.username || "User"} currentUserId={user?.id || ""} />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <MessageCircle className="w-8 h-8 opacity-50" />
              </div>
              <p>Select a conversation to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function ChatInterface({ interactionId, otherUserName, currentUserId }: { interactionId: number, otherUserName: string, currentUserId: string }) {
  const { data: messages, isLoading } = useMessages(interactionId);
  const { mutate: sendMessage, isPending } = useSendMessage();
  const [input, setInput] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ interactionId, content: input });
    setInput("");
  };

  return (
    <>
      <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
            {otherUserName.slice(0, 2).toUpperCase()}
          </div>
          <span className="font-bold">{otherUserName}</span>
        </div>
        
        {/* Actions */}
        <div className="flex gap-2">
          <button className="p-2 rounded-lg hover:bg-yellow-500/10 hover:text-yellow-600 transition-colors" title="Save to Super Area">
            <Star className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/5">
        {isLoading ? (
          <div className="flex justify-center p-4">Loading messages...</div>
        ) : messages?.length === 0 ? (
          <div className="text-center text-xs text-muted-foreground py-10">
            Start the conversation with a friendly "Hello!"
          </div>
        ) : (
          messages?.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <div key={msg.id} className={cn("flex", isMe ? "justify-end" : "justify-start")}>
                <div 
                  className={cn(
                    "max-w-[75%] px-4 py-2.5 rounded-2xl text-sm shadow-sm",
                    isMe 
                      ? "bg-primary text-primary-foreground rounded-tr-sm" 
                      : "bg-white dark:bg-muted text-foreground border border-border rounded-tl-sm"
                  )}
                >
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSend} className="p-4 border-t border-border bg-card">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-muted/50 border-0 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground"
          />
          <button 
            type="disabled" 
            disabled={!input.trim() || isPending}
            className="p-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </>
  );
}

import { MessageCircle } from "lucide-react";
