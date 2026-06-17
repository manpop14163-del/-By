import { Link, useLocation } from "wouter";
import { LayoutDashboard, PenTool, CircleDollarSign, Menu, X, Globe, LogOut, Settings } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: React.ReactNode;
  onLogout?: () => void;
}

export function Layout({ children, onLogout }: LayoutProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: "ภาพรวม", href: "/", icon: LayoutDashboard },
    { name: "รายการซ่อม", href: "/repairs", icon: PenTool },
    { name: "สรุปรายได้", href: "/income", icon: CircleDollarSign },
    { name: "ตั้งค่าบัญชี", href: "/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-primary px-4 sm:hidden">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-primary-foreground">ฟู่เฮงโมบาย</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
      </header>

      {/* Desktop Sidebar & Mobile Menu */}
      <div className="flex flex-1 h-[calc(100vh-3.5rem)] sm:h-screen">
        <aside
          className={`fixed inset-y-0 left-0 z-20 w-64 flex-col border-r bg-sidebar sm:static sm:flex transition-transform duration-300 ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0"
          }`}
        >
          <div className="flex h-14 items-center border-b px-4 bg-primary text-primary-foreground hidden sm:flex">
            <span className="text-lg font-bold">ศูนย์ซ่อมมือถือรัตภูมิ<br/><span className="text-xs">By ฟู่เฮงโมบาย</span></span>
          </div>
          <nav className="flex-1 space-y-1 p-4">
            {navigation.map((item) => {
              const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              return (
                <Link key={item.name} href={item.href}>
                  <div
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium cursor-pointer transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </div>
                </Link>
              );
            })}

            {/* Divider + Public Track Link + Logout */}
            <div className="pt-3 mt-3 border-t border-sidebar-border space-y-1">
              <Link href="/track">
                <div
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium cursor-pointer transition-colors text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                >
                  <Globe className="h-5 w-5 text-primary" />
                  <span>หน้าลูกค้าตรวจสอบสถานะ</span>
                </div>
              </Link>

              {onLogout && (
                <button
                  onClick={async () => {
                    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
                    onLogout();
                  }}
                  className="w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium cursor-pointer transition-colors text-red-400 hover:bg-red-900/20 hover:text-red-300"
                >
                  <LogOut className="h-5 w-5" />
                  <span>ออกจากระบบ</span>
                </button>
              )}
            </div>
          </nav>
        </aside>

        {/* Mobile menu overlay */}
        {mobileMenuOpen && (
          <div 
            className="fixed inset-0 z-10 bg-black/50 sm:hidden" 
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <main className="flex-1 overflow-y-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
