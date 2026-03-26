import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { LogOut, User, Code2, Trophy, Settings, TerminalSquare, ShieldCheck, Plus } from "lucide-react";
import { getAuth, clearAuth } from "@/lib/auth";
import { motion } from "framer-motion";

export function Layout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const auth = getAuth();

  const handleLogout = () => {
    clearAuth();
    setLocation("/");
  };

  if (!auth.isAuthenticated) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  const isRecruiter = auth.role === 'recruiter';

  const studentNav = [
    { label: 'Dashboard', path: '/student-dashboard', icon: TerminalSquare },
    { label: 'Compete', path: '/compete', icon: Trophy },
    { label: 'Submissions', path: '/submissions', icon: Code2 },
  ];

  const recruiterNav = [
    { label: 'Console', path: '/recruiter-dashboard', icon: ShieldCheck },
    { label: 'Create Contest', path: '/create-contest', icon: Plus },
  ];

  const navItems = isRecruiter ? recruiterNav : studentNav;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <nav className="sticky top-0 z-50 glass-panel border-b-0 border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-8">
              <Link href={isRecruiter ? "/recruiter-dashboard" : "/student-dashboard"} className="flex items-center gap-2 group cursor-pointer">
                <img 
                  src={`${import.meta.env.BASE_URL}images/logo.png`} 
                  alt="Logo" 
                  className="w-8 h-8 group-hover:scale-110 transition-transform duration-300"
                />
                <span className="font-display font-bold text-xl tracking-tight text-foreground group-hover:text-primary transition-colors">
                  HackerRank<span className="text-primary opacity-50 ml-1">|</span>
                  {isRecruiter && <span className="ml-2 text-sm text-muted-foreground font-sans tracking-normal">Recruiter</span>}
                </span>
              </Link>

              <div className="hidden md:flex space-x-1">
                {navItems.map((item) => {
                  const isActive = location === item.path;
                  return (
                    <Link key={item.path} href={item.path} className="relative px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:text-foreground text-muted-foreground group">
                      <div className="flex items-center gap-2 relative z-10">
                        <item.icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'group-hover:text-foreground'}`} />
                        <span className={isActive ? 'text-foreground' : ''}>{item.label}</span>
                      </div>
                      {isActive && (
                        <motion.div
                          layoutId="navbar-indicator"
                          className="absolute inset-0 bg-white/5 rounded-lg border border-white/10"
                          initial={false}
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-4">
              {!isRecruiter && (
                <div className="hidden sm:flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-full border border-white/5">
                  <span className="text-xs font-semibold text-primary">Hackos</span>
                  <span className="text-xs font-mono">1,240</span>
                </div>
              )}
              
              <div className="flex items-center gap-4 border-l border-white/10 pl-4 ml-2">
                <div className="flex flex-col items-end hidden sm:flex">
                  <span className="text-sm font-bold text-foreground">{auth.name}</span>
                  <span className="text-xs text-muted-foreground">{auth.email}</span>
                </div>
                
                <div className="relative group">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg shadow-glow cursor-pointer">
                    {auth.name?.charAt(0).toUpperCase()}
                  </div>
                  
                  <div className="absolute right-0 mt-2 w-48 rounded-xl glass-panel opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right scale-95 group-hover:scale-100">
                    <div className="p-2 flex flex-col gap-1">
                      {!isRecruiter && (
                        <>
                          <Link href="/profile" className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-lg transition-colors cursor-pointer">
                            <User className="w-4 h-4" /> Profile
                          </Link>
                          <Link href="/settings" className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-lg transition-colors cursor-pointer">
                            <Settings className="w-4 h-4" /> Settings
                          </Link>
                          <div className="h-px bg-white/10 my-1 mx-2" />
                        </>
                      )}
                      <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-lg transition-colors w-full text-left">
                        <LogOut className="w-4 h-4" /> Sign out
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
