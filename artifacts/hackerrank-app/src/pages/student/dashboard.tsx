import { Layout } from "@/components/layout";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Terminal, Trophy, Code2, BookOpen, ChevronRight } from "lucide-react";
import { getAuth } from "@/lib/auth";

export default function StudentDashboard() {
  const auth = getAuth();

  return (
    <Layout>
      <div className="mb-10">
        <h1 className="text-3xl font-display font-bold text-foreground">Welcome back, {auth.name?.split(' ')[0]}</h1>
        <p className="text-muted-foreground mt-2">Ready to level up your coding skills today?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-8 space-y-6">
          <div className="glass-panel p-8 rounded-3xl relative overflow-hidden border-primary/20">
            <div className="absolute -right-10 -top-10 text-primary/10">
              <Terminal className="w-64 h-64" />
            </div>
            <div className="relative z-10">
              <span className="inline-block px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-4">Active Assessment</span>
              <h2 className="text-2xl font-bold text-foreground mb-2">Data Structures & Algorithms</h2>
              <p className="text-muted-foreground mb-8 max-w-md">You have been invited to complete a technical assessment. The test takes approximately 90 minutes.</p>
              
              <Link href="/join-contest" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all hover:shadow-glow">
                Enter Contest Code <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Link href="/compete" className="glass-panel p-6 rounded-2xl border-white/5 hover:border-accent/30 transition-all group cursor-pointer block">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Trophy className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Compete</h3>
              <p className="text-sm text-muted-foreground">Join global contests and climb the leaderboard.</p>
            </Link>

            <Link href="/submissions" className="glass-panel p-6 rounded-2xl border-white/5 hover:border-primary/30 transition-all group cursor-pointer block">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Code2 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Submissions</h3>
              <p className="text-sm text-muted-foreground">Review your past solutions and analysis.</p>
            </Link>
          </div>
        </div>

        <div className="md:col-span-4 space-y-6">
          <div className="glass-panel p-6 rounded-3xl">
            <h3 className="font-bold text-foreground flex items-center gap-2 mb-6">
              <BookOpen className="w-5 h-5 text-muted-foreground" /> Prepare
            </h3>
            <div className="space-y-4">
              {[
                { title: 'Problem Solving', icon: '🧠', progress: 45 },
                { title: 'Python', icon: '🐍', progress: 80 },
                { title: 'SQL', icon: '🗄️', progress: 20 },
              ].map((skill, i) => (
                <div key={i} className="p-4 rounded-xl bg-secondary/30 border border-white/5 cursor-pointer hover:bg-secondary/50 transition-colors">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xl">{skill.icon}</span>
                    <span className="font-semibold text-sm text-foreground">{skill.title}</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${skill.progress}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
