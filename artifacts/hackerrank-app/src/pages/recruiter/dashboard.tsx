import { Layout } from "@/components/layout";
import { Link } from "wouter";
import { useGetRecruiterTests } from "@workspace/api-client-react";
import { getAuth } from "@/lib/auth";
import { format } from "date-fns";
import { Plus, Users, Clock, Calendar, BarChart3, ChevronRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function RecruiterDashboard() {
  const auth = getAuth();
  const { data: tests, isLoading } = useGetRecruiterTests(auth.email || "");

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Recruiter Console</h1>
          <p className="text-muted-foreground mt-2">Manage your coding assessments and review candidates.</p>
        </div>
        <Link href="/create-contest" className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all hover:shadow-glow whitespace-nowrap">
          <Plus className="w-5 h-5" /> New Assessment
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : !tests?.length ? (
        <div className="glass-panel p-20 text-center rounded-3xl border-dashed border-2 border-white/10">
          <div className="w-20 h-20 bg-secondary/50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <BarChart3 className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">No assessments created yet</h3>
          <p className="text-muted-foreground mb-8">Create your first coding challenge to start evaluating candidates.</p>
          <Link href="/create-contest" className="text-primary font-bold hover:underline">Create Assessment</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map((test, i) => {
            const statusColor = 
              test.status === 'Active' ? 'text-primary bg-primary/10 border-primary/20' : 
              test.status === 'Upcoming' ? 'text-accent bg-accent/10 border-accent/20' : 
              'text-muted-foreground bg-secondary border-white/10';

            return (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={test.testID}
              >
                <div className="glass-panel rounded-3xl p-6 border border-white/10 hover:border-primary/30 transition-all flex flex-col h-full group">
                  <div className="flex justify-between items-start mb-6">
                    <div className="bg-secondary/50 px-3 py-1 rounded-md text-xs font-mono font-bold text-muted-foreground">#{test.testID}</div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${statusColor}`}>
                      {test.status}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-foreground mb-4 line-clamp-2">{test.title}</h3>

                  <div className="space-y-3 mb-8 flex-1">
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" /> 
                      {test.startTime ? format(new Date(test.startTime), 'MMM dd, yyyy h:mm a') : 'N/A'}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" /> {test.duration} minutes
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/10 flex gap-3">
                    <Link href={`/manage-contest/${test.testID}`} className="flex-1 bg-white/5 hover:bg-white/10 text-foreground text-sm font-bold py-2.5 rounded-xl transition-colors text-center">
                      Manage
                    </Link>
                    <Link href={`/manage-contest/${test.testID}?tab=submissions`} className="flex-1 bg-primary text-primary-foreground text-sm font-bold py-2.5 rounded-xl transition-colors text-center hover:bg-primary/90 flex items-center justify-center gap-1">
                      Results <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
