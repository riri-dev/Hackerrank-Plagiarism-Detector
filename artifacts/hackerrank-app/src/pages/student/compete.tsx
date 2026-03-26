import { Layout } from "@/components/layout";
import { Link } from "wouter";
import { Trophy, Link as LinkIcon, Globe, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Compete() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto pt-10">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-display font-bold text-foreground mb-4">Programming Contests</h1>
          <p className="text-lg text-muted-foreground">Join private assessments or explore global public challenges.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="group"
          >
            <Link href="/join-contest" className="block h-full glass-panel p-10 rounded-3xl border-2 border-primary/20 hover:border-primary transition-all hover:-translate-y-1 hover:shadow-glow cursor-pointer relative overflow-hidden">
              <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all" />
              
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-8 border border-primary/20 group-hover:scale-110 transition-transform">
                <LinkIcon className="w-8 h-8 text-primary" />
              </div>
              
              <h2 className="text-2xl font-bold text-foreground mb-3">Join with Link</h2>
              <p className="text-muted-foreground mb-8">Enter a private access code or URL provided by your recruiter to begin your technical interview assessment.</p>
              
              <div className="flex items-center text-primary font-bold text-sm uppercase tracking-wider">
                Enter Code <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="group"
          >
            <div className="block h-full glass-panel p-10 rounded-3xl border-2 border-white/5 hover:border-accent/50 transition-all hover:-translate-y-1 cursor-pointer relative overflow-hidden">
              <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-accent/10 rounded-full blur-2xl group-hover:bg-accent/20 transition-all" />
              
              <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-8 border border-accent/20 group-hover:scale-110 transition-transform">
                <Globe className="w-8 h-8 text-accent" />
              </div>
              
              <h2 className="text-2xl font-bold text-foreground mb-3">Explore Global</h2>
              <p className="text-muted-foreground mb-8">Browse active and upcoming public coding challenges. Compete with developers worldwide and win prizes.</p>
              
              <div className="flex items-center text-accent font-bold text-sm uppercase tracking-wider">
                View Contests <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
