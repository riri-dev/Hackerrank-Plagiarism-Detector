import { Layout } from "@/components/layout";
import { useGetUser } from "@workspace/api-client-react";
import { getAuth } from "@/lib/auth";
import { Mail, MapPin, Award, BookOpen, Github, Linkedin, Loader2 } from "lucide-react";

export default function Profile() {
  const auth = getAuth();
  const { data: user, isLoading } = useGetUser(auth.email || "");

  if (isLoading) return <Layout><div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div></Layout>;

  const name = user?.name || auth.name || "Student";
  const username = `@${name.replace(/\s+/g, '').toLowerCase()}`;

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-8 rounded-3xl text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-primary/20 to-accent/20" />
            <div className="w-24 h-24 mx-auto bg-card border-4 border-background rounded-2xl flex items-center justify-center text-4xl font-bold text-white shadow-xl relative z-10 -mt-2 mb-4 bg-gradient-to-br from-primary to-accent">
              {name.charAt(0)}
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground">{name}</h2>
            <p className="text-muted-foreground font-mono text-sm mt-1">{username}</p>
            
            <div className="mt-8 pt-8 border-t border-white/10 text-left space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">Personal Info</h3>
              <div className="flex items-center gap-3 text-sm text-foreground">
                <Mail className="w-4 h-4 text-muted-foreground" /> {user?.email || auth.email}
              </div>
              <div className="flex items-center gap-3 text-sm text-foreground">
                <MapPin className="w-4 h-4 text-muted-foreground" /> San Francisco, CA
              </div>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="lg:col-span-8 space-y-6">
          {/* Profile Strength */}
          <div className="glass-panel p-6 rounded-3xl border-accent/30 bg-accent/5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-accent mb-1">Complete your profile</p>
              <h3 className="text-lg font-bold text-foreground">Add your work experience</h3>
              <p className="text-sm text-muted-foreground mt-1">This helps recruiters find you faster.</p>
            </div>
            <div className="relative w-16 h-16">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-background" />
                <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray="175" strokeDashoffset="35" className="text-accent transition-all duration-1000 ease-out" />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-bold text-sm">80%</span>
            </div>
          </div>

          {/* Badges */}
          <div className="glass-panel p-8 rounded-3xl">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground mb-6">
              <Award className="w-4 h-4" /> Earned Badges
            </h3>
            <div className="flex flex-wrap gap-6">
              <div className="group cursor-pointer">
                <div className="w-20 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex flex-col items-center justify-center shadow-lg group-hover:-translate-y-1 transition-all">
                  <span className="text-3xl font-bold text-black mb-1">C</span>
                  <div className="text-[10px] text-black/70 font-black tracking-widest uppercase">Expert</div>
                </div>
              </div>
              <div className="group cursor-pointer">
                <div className="w-20 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex flex-col items-center justify-center shadow-lg group-hover:-translate-y-1 transition-all">
                  <span className="text-3xl mb-1">🐍</span>
                  <div className="text-[10px] text-white font-black tracking-widest uppercase">Python</div>
                </div>
              </div>
            </div>
          </div>

          {/* Education */}
          <div className="glass-panel p-8 rounded-3xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                <BookOpen className="w-4 h-4" /> Education
              </h3>
              <button className="text-sm font-bold text-primary hover:text-primary/80 transition-colors">+ Add</button>
            </div>
            <div className="border-l-2 border-white/10 pl-6 py-1 relative">
              <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-2 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
              <h4 className="font-bold text-lg text-foreground">Computer Science, B.S.</h4>
              <p className="text-muted-foreground mt-1">University of Technology • 2020 - 2024</p>
              <p className="text-sm text-foreground mt-3 leading-relaxed">Specialized in algorithms and distributed systems. TA for introductory programming courses.</p>
            </div>
          </div>

          {/* Links */}
          <div className="glass-panel p-8 rounded-3xl">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-6">External Links</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <a href="#" className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30 border border-white/5 hover:bg-secondary/50 transition-colors">
                <div className="p-2 bg-[#0A66C2] rounded-lg text-white"><Linkedin className="w-5 h-5" /></div>
                <div className="truncate text-sm font-medium text-foreground">linkedin.com/in/{username.substring(1)}</div>
              </a>
              <a href="#" className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30 border border-white/5 hover:bg-secondary/50 transition-colors">
                <div className="p-2 bg-white text-black rounded-lg"><Github className="w-5 h-5" /></div>
                <div className="truncate text-sm font-medium text-foreground">github.com/{username.substring(1)}</div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
