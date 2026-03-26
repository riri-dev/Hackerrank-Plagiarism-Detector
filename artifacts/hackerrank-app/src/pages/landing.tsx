import { Link } from "wouter";
import { motion } from "framer-motion";
import { Code2, ShieldCheck, TerminalSquare, ArrowRight, CheckCircle2 } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden">
      <nav className="border-b border-white/5 bg-background/50 backdrop-blur-md fixed top-0 w-full z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-8 h-8" />
            <span className="font-display font-bold text-2xl tracking-tight text-foreground">
              HackerRank
            </span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/login" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
              Log in
            </Link>
            <Link href="/signup" className="px-5 py-2.5 rounded-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all hover:shadow-[0_0_20px_-5px_rgba(34,197,94,0.5)]">
              Sign up
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-20">
        <div className="relative pt-32 pb-20 sm:pt-40 sm:pb-24 overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <img 
              src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
              alt="Background" 
              className="w-full h-full object-cover opacity-30 mix-blend-screen"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/80 to-background" />
          </div>

          <div className="max-w-7xl mx-auto px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-semibold mb-8"
            >
              <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
              Advanced Plagiarism Detection System
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl sm:text-7xl font-display font-bold text-foreground max-w-4xl mx-auto leading-tight"
            >
              Skills speak louder <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">than words</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-8 text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
            >
              We help companies develop the strongest tech teams around with AI-powered skill verification and real-time plagiarism detection.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/signup" className="px-8 py-4 rounded-xl font-bold text-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all hover:-translate-y-1 hover:shadow-glow flex items-center gap-2 w-full sm:w-auto justify-center">
                Start your free trial <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/login" className="px-8 py-4 rounded-xl font-bold text-lg border-2 border-white/10 bg-white/5 hover:bg-white/10 transition-all w-full sm:w-auto justify-center text-center text-foreground">
                Request a demo
              </Link>
            </motion.div>
          </div>
        </div>

        <div className="py-24 bg-card/30 border-y border-white/5">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-foreground">Trusted by top engineering teams</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: TerminalSquare,
                  title: "Coding Practice",
                  desc: "Prep for jobs and sharpen your skills alongside a global community of developers."
                },
                {
                  icon: ShieldCheck,
                  title: "Secure Assessments",
                  desc: "AI-driven plagiarism detection ensures fairness and accuracy in every technical test."
                },
                {
                  icon: Code2,
                  title: "Real-world Environment",
                  desc: "Code, create, and collaborate with an IDE built to showcase real-world skills."
                }
              ].map((feature, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="p-8 rounded-2xl bg-card border border-white/5 hover:border-primary/30 transition-colors group"
                >
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <feature.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
