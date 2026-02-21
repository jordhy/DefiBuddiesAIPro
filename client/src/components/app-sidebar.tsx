import { Link, useLocation } from "wouter";
import { LayoutDashboard, MessageSquare, Layers, Plus, Trash2 } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Conversation } from "@shared/schema";

const navItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Protocols", url: "/protocols", icon: Layers },
  { title: "AI Agent", url: "/chat", icon: MessageSquare },
];

export function AppSidebar() {
  const [location] = useLocation();

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  const createChat = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/conversations", { title: "New Chat" });
      return res.json();
    },
    onSuccess: (data: Conversation) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      window.location.href = `/chat/${data.id}`;
    },
  });

  const deleteChat = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/conversations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
  });

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer" data-testid="link-home">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm font-mono">B</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight">Base DeFi Agent</h1>
              <p className="text-[10px] text-muted-foreground font-mono">L2 Intelligence</p>
            </div>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    data-active={location === item.url || (item.url === "/chat" && location.startsWith("/chat"))}
                  >
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase()}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <div className="flex items-center justify-between gap-1 px-2">
            <SidebarGroupLabel className="p-0">Chat History</SidebarGroupLabel>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6"
              onClick={() => createChat.mutate()}
              disabled={createChat.isPending}
              data-testid="button-new-chat"
            >
              <Plus className="w-3 h-3" />
            </Button>
          </div>
          <SidebarGroupContent>
            <ScrollArea className="h-[200px]">
              <SidebarMenu>
                {conversations.map((conv) => (
                  <SidebarMenuItem key={conv.id}>
                    <SidebarMenuButton
                      asChild
                      data-active={location === `/chat/${conv.id}`}
                    >
                      <Link href={`/chat/${conv.id}`} data-testid={`link-chat-${conv.id}`}>
                        <MessageSquare className="w-3 h-3" />
                        <span className="truncate text-xs">{conv.title}</span>
                      </Link>
                    </SidebarMenuButton>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-5 w-5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity absolute right-1 top-1/2 -translate-y-1/2"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        deleteChat.mutate(conv.id);
                      }}
                      data-testid={`button-delete-chat-${conv.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </SidebarMenuItem>
                ))}
                {conversations.length === 0 && (
                  <p className="text-xs text-muted-foreground px-3 py-2">No chats yet</p>
                )}
              </SidebarMenu>
            </ScrollArea>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="flex items-center gap-2 px-1">
          <div className="w-2 h-2 rounded-full bg-chart-2 animate-pulse" />
          <span className="text-[10px] text-muted-foreground font-mono">Base Mainnet</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
