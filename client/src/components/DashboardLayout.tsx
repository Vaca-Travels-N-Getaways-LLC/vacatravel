import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Compass, FileText, Home, Loader2, LogOut, ShipWheel } from "lucide-react";
import { useLocation } from "wouter";

const menuItems = [
  { icon: Compass, label: "My travel planner", path: "/member" },
  { icon: ShipWheel, label: "Book expeditions", path: "/book-it-yourself" },
  { icon: FileText, label: "Policies", path: "/policies" },
  { icon: Home, label: "Main website", path: "/" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { loading, user, logout } = useAuth();
  const [location, setLocation] = useLocation();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f2eadb] text-[#0c403b]">
        <div className="flex items-center gap-3 text-sm font-bold"><Loader2 className="size-5 animate-spin" /> Preparing your planner…</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#0b3134] px-5 text-white">
        <div className="w-full max-w-lg rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-8 text-center shadow-2xl sm:p-12">
          <img src="/manus-storage/vaca-logo-monogram_51136280.png" alt="" className="mx-auto size-16 rounded-xl" />
          <h1 className="mt-7 font-display text-5xl leading-none">Your planner is private.</h1>
          <p className="mx-auto mt-5 max-w-sm text-sm leading-6 text-white/65">Sign in to access your saved trips and private planning notes. Expedition booking is available without signing in.</p>
          <button type="button" onClick={startLogin} className="button-accent mt-8 w-full">Sign in to continue</button>
          <a href="/" className="mt-5 inline-block text-xs font-bold uppercase tracking-[0.16em] text-white/55 hover:text-white">Back to website</a>
        </div>
      </div>
    );
  }

  return (
    <div className="luxury-site"><SidebarProvider>
      <Sidebar collapsible="offcanvas" className="border-r-0 bg-[#062f2a] text-white">
        <SidebarHeader className="border-b border-white/10 bg-[#062f2a] p-5 text-white">
          <a href="/" className="flex items-center gap-3">
            <img src="/manus-storage/vaca-logo-monogram_51136280.png" alt="" className="size-11 rounded-lg" />
            <span className="leading-tight">
              <span className="block font-display text-lg font-semibold">Vaca Travels</span>
              <span className="mt-1 block text-[0.5rem] font-extrabold uppercase tracking-[0.2em] text-[#e7cfa5]">Member planner</span>
            </span>
          </a>
        </SidebarHeader>
        <SidebarContent className="bg-[#062f2a] px-3 py-5">
          <SidebarMenu>
            {menuItems.map(item => {
              const active = location === item.path;
              return (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    onClick={() => setLocation(item.path)}
                    isActive={active}
                    className={`h-11 rounded-xl px-3 text-sm transition ${active ? "bg-[#e7cfa5] font-extrabold text-[#0c403b] hover:bg-[#e7cfa5] hover:text-[#0c403b]" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
                  >
                    <item.icon className="size-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="border-t border-white/10 bg-[#062f2a] p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.06] p-3">
            <Avatar className="size-9 border border-white/15">
              <AvatarFallback className="bg-[#e7cfa5] text-xs font-extrabold text-[#0c403b]">{(user.name || user.email || "T").charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{user.name || "Traveler"}</p>
              <p className="mt-1 truncate text-[0.65rem] text-white/45">{user.email || "Signed in"}</p>
            </div>
            <button type="button" onClick={() => void logout()} aria-label="Sign out" className="grid size-8 shrink-0 place-items-center rounded-lg text-white/55 hover:bg-white/10 hover:text-white">
              <LogOut className="size-4" />
            </button>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="bg-[#f2eadb]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#0c403b]/10 bg-[#f8f3e8]/92 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <SidebarTrigger className="size-9 rounded-full border border-[#0c403b]/12 text-[#0c403b]" />
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#856841]">Private workspace</span>
          </div>
          <a href="/book-it-yourself" className="button-primary hidden sm:inline-flex"><ShipWheel className="size-4" /> Book it yourself</a>
        </header>
        <main className="min-h-[calc(100vh-4rem)]">{children}</main>
      </SidebarInset>
    </SidebarProvider></div>
  );
}
