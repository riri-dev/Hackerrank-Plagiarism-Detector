import { Layout } from "@/components/layout";
import { useGetStudentSubmissions } from "@workspace/api-client-react";
import { getAuth } from "@/lib/auth";
import { format } from "date-fns";
import { Code2, CheckCircle2, ShieldAlert, Loader2 } from "lucide-react";

export default function Submissions() {
  const auth = getAuth();
  const { data: submissions, isLoading } = useGetStudentSubmissions(auth.email || "");

  return (
    <Layout>
      <div className="mb-10">
        <h1 className="text-3xl font-display font-bold text-foreground">Submission History</h1>
        <p className="text-muted-foreground mt-2">Track your past assessments and review status.</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-white/10 shadow-xl">
        {isLoading ? (
          <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : !submissions?.length ? (
          <div className="p-16 text-center">
            <div className="w-16 h-16 bg-secondary/50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Code2 className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-1">No submissions yet</h3>
            <p className="text-muted-foreground">When you complete an assessment, it will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-secondary/80 border-b border-white/5">
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Assessment</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Date Taken</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Language</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Integrity Score</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-card/30">
                {submissions.map((sub, i) => {
                  const score = sub.similarity_score || 0;
                  const isFlagged = score > 35;
                  
                  return (
                    <tr key={sub.submissionID || i} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-foreground">{sub.testTitle}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {sub.created_at ? format(new Date(sub.created_at), 'MMM dd, yyyy') : 'Unknown'}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-md bg-secondary text-xs font-mono font-medium text-foreground">
                          {sub.language || 'Python'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${isFlagged ? 'bg-destructive' : 'bg-primary'}`}
                              style={{ width: `${Math.min(score, 100)}%` }}
                            />
                          </div>
                          <span className={`text-sm font-bold ${isFlagged ? 'text-destructive' : 'text-foreground'}`}>
                            {score}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {sub.status === 'Flagged' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-destructive/10 border border-destructive/20 text-destructive text-xs font-bold uppercase tracking-wide">
                            <ShieldAlert className="w-3 h-3" /> Flagged
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wide">
                            <CheckCircle2 className="w-3 h-3" /> Passed
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
