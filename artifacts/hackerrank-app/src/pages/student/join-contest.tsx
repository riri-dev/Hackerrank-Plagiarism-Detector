import { useState } from "react";
import { Layout } from "@/components/layout";
import { useLocation } from "wouter";
import { useVerifyContest } from "@workspace/api-client-react";
import { ShieldAlert, Link as LinkIcon, Loader2, ArrowRight } from "lucide-react";

export default function JoinContest() {
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [, setLocation] = useLocation();
  
  const verifyMutation = useVerifyContest();

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!link.trim()) return;

    setError("");
    verifyMutation.mutate({ data: { link } }, {
      onSuccess: (res) => {
        if (res.success && res.contestId) {
          setLocation(`/test/${res.contestId}`);
        } else {
          setError("Invalid contest link. Please check and try again.");
        }
      },
      onError: () => {
        setError("Failed to verify link. Make sure the code is correct.");
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto pt-16">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent" />
          
          <div className="mb-10 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-primary/20">
              <LinkIcon className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-display font-bold text-foreground">Join Assessment</h1>
            <p className="text-muted-foreground mt-3">Enter the invitation link or contest code provided by your recruiter to start the assessment.</p>
          </div>

          <form onSubmit={handleJoin} className="space-y-6">
            <div>
              <div className="relative">
                <input
                  type="text"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="e.g. hr-test-a1b2c3d4"
                  className="block w-full px-5 py-4 bg-secondary/50 border-2 border-white/10 rounded-xl text-foreground font-mono text-center text-lg focus:ring-0 focus:border-primary transition-all placeholder:text-muted-foreground/50 placeholder:font-sans"
                />
              </div>
              {error && <p className="mt-3 text-sm text-destructive text-center font-medium">{error}</p>}
            </div>

            <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 flex gap-4 mt-6">
              <ShieldAlert className="w-6 h-6 text-accent shrink-0" />
              <div className="text-sm text-accent-foreground/80 leading-relaxed">
                <strong className="text-accent font-bold block mb-1">Proctoring Notice</strong>
                By joining this contest, your activity will be monitored for plagiarism using AI stylometry. Ensure you do not navigate away from the test tab.
              </div>
            </div>

            <button
              type="submit"
              disabled={!link.trim() || verifyMutation.isPending}
              className="w-full flex justify-center items-center gap-2 py-4 px-4 rounded-xl text-base font-bold text-primary-foreground bg-primary hover:bg-primary/90 transition-all hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed mt-8"
            >
              {verifyMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Enter Contest <ArrowRight className="w-5 h-5" /></>}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
