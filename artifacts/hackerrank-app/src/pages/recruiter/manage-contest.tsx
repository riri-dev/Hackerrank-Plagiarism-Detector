import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { useGetContestDetails, useGetContestReports, useGetContestQuestions, useUpdatePlagiarismDecision } from "@workspace/api-client-react";
import { getAuth } from "@/lib/auth";
import { format } from "date-fns";
import { Loader2, Users, FileQuestion, Activity, ShieldAlert, CheckCircle2, ChevronRight, X } from "lucide-react";
import Editor from "@monaco-editor/react";

export default function ManageContest() {
  const [, params] = useRoute("/manage-contest/:id");
  const testID = parseInt(params?.id || "0", 10);
  
  // URL params logic for tabs
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialTab = searchParams.get("tab") === "submissions" ? "submissions" : "details";
  
  const [activeTab, setActiveTab] = useState(initialTab);

  const { data: details, isLoading: loadingDetails } = useGetContestDetails(testID);

  if (loadingDetails) return <Layout><div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div></Layout>;
  if (!details) return <Layout><div className="text-center p-20 text-destructive">Contest not found</div></Layout>;

  return (
    <Layout>
      {/* Header */}
      <div className="glass-panel p-8 rounded-3xl border border-white/10 mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="px-3 py-1 bg-secondary rounded-lg text-xs font-mono font-bold text-muted-foreground">ID: #{testID}</span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                details.status === 'Active' ? 'text-primary border-primary/20 bg-primary/10' : 'text-muted-foreground border-white/10 bg-secondary'
              }`}>
                {details.status}
              </span>
            </div>
            <h1 className="text-3xl font-display font-bold text-foreground">{details.title}</h1>
            <p className="text-muted-foreground mt-2 font-mono text-sm">
              Link: <span className="text-accent select-all">{window.location.origin}/join-contest?code=hr-test-{testID}</span>
            </p>
          </div>
          
          <div className="flex gap-4">
            <div className="bg-background px-4 py-2 rounded-xl border border-white/5 text-center">
              <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Candidates</p>
              <p className="text-xl font-bold text-foreground">{details.studentCount || 0}</p>
            </div>
            <div className="bg-background px-4 py-2 rounded-xl border border-white/5 text-center">
              <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Avg Score</p>
              <p className="text-xl font-bold text-foreground">{(details.avgPlagiarism || 0).toFixed(1)}%</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-6 mt-8 pt-6 border-t border-white/10">
          {[
            { id: 'details', label: 'Overview' },
            { id: 'submissions', label: 'Plagiarism Reports' },
            { id: 'questions', label: 'Questions' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 text-sm font-bold transition-all relative ${activeTab === tab.id ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 w-full h-1 bg-primary rounded-t-full shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        {activeTab === 'details' && <OverviewTab details={details} />}
        {activeTab === 'submissions' && <SubmissionsTab testID={testID} />}
        {activeTab === 'questions' && <QuestionsTab testID={testID} />}
      </div>
    </Layout>
  );
}

function OverviewTab({ details }: { details: any }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="glass-panel p-8 rounded-3xl border border-white/10">
        <h3 className="text-lg font-bold text-foreground mb-6">Schedule & Configuration</h3>
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Start Time</p>
            <p className="text-foreground">{details.startTime ? format(new Date(details.startTime), 'PPpp') : 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">End Time</p>
            <p className="text-foreground">{details.endTime ? format(new Date(details.endTime), 'PPpp') : 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Duration</p>
            <p className="text-foreground">{details.duration} Minutes</p>
          </div>
        </div>
      </div>
      
      <div className="glass-panel p-8 rounded-3xl border border-white/10">
         <h3 className="text-lg font-bold text-foreground mb-6">Integrity Analytics</h3>
         <div className="flex items-center justify-center p-8 border-2 border-dashed border-white/10 rounded-2xl text-center">
            <div>
              <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Detailed integrity analytics will appear here once candidates complete the assessment.</p>
            </div>
         </div>
      </div>
    </div>
  );
}

function QuestionsTab({ testID }: { testID: number }) {
  const { data: questions, isLoading } = useGetContestQuestions(testID);

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;
  if (!questions?.length) return <div className="text-muted-foreground text-center p-10">No questions found.</div>;

  return (
    <div className="space-y-6">
      {questions.map((q, i) => (
        <div key={q.questionID} className="glass-panel p-6 rounded-2xl border border-white/10">
          <div className="flex justify-between items-start mb-4">
             <div className="flex items-center gap-3">
               <span className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center font-bold text-sm text-foreground">Q{i+1}</span>
               <h3 className="text-lg font-bold text-foreground">{q.title}</h3>
             </div>
             <span className="text-sm font-mono font-bold text-primary bg-primary/10 px-3 py-1 rounded-lg">{q.points} pts</span>
          </div>
          <p className="text-sm text-muted-foreground whitespace-pre-line line-clamp-3 mb-4">{q.description}</p>
        </div>
      ))}
    </div>
  );
}

// THE CORE FEATURE: Plagiarism Review
function SubmissionsTab({ testID }: { testID: number }) {
  const { data: reports, isLoading } = useGetContestReports(testID);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;
  if (!reports?.length) return <div className="text-center p-16 glass-panel rounded-3xl border border-white/10 text-muted-foreground">No submissions yet.</div>;

  return (
    <>
      <div className="glass-panel rounded-3xl overflow-hidden border border-white/10">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-secondary/50 border-b border-white/5">
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Candidate</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Integrity Score</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">AI Match</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-card/20">
            {reports.map((report) => {
              const simScore = report.similarityScore || 0;
              const aiScore = report.aiDetectionConfidence || 0;
              const isFlagged = report.status === 'Flagged';
              
              return (
                <tr key={report.submissionID} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <p className="font-bold text-foreground">{report.first_name} {report.last_name}</p>
                    <p className="text-xs text-muted-foreground">{report.studentEmail}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${simScore > 35 ? 'bg-destructive' : 'bg-primary'}`} style={{ width: `${Math.min(simScore, 100)}%` }} />
                      </div>
                      <span className={`text-sm font-bold ${simScore > 35 ? 'text-destructive' : 'text-foreground'}`}>{simScore}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-mono text-muted-foreground">
                    {aiScore}%
                  </td>
                  <td className="px-6 py-4">
                    {isFlagged ? (
                       <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-destructive/10 border border-destructive/20 text-destructive text-xs font-bold uppercase">
                         <ShieldAlert className="w-3 h-3" /> Flagged
                       </span>
                    ) : (
                       <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase">
                         <CheckCircle2 className="w-3 h-3" /> Clean
                       </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setSelectedReport(report)}
                      className={`text-sm font-bold px-4 py-2 rounded-lg transition-colors ${
                        isFlagged ? 'bg-destructive/20 hover:bg-destructive text-destructive hover:text-white' : 'bg-secondary hover:bg-white/10 text-foreground'
                      }`}
                    >
                      Review Code
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Review Modal */}
      {selectedReport && (
        <ReviewModal report={selectedReport} onClose={() => setSelectedReport(null)} />
      )}
    </>
  );
}

function ReviewModal({ report, onClose }: { report: any, onClose: () => void }) {
  const auth = getAuth();
  const decisionMutation = useUpdatePlagiarismDecision();

  const handleDecision = (decision: 'confirmed' | 'dismissed') => {
    if (!report.submissionID) return;
    
    decisionMutation.mutate({
      submissionID: report.submissionID,
      data: { decision, recruiterEmail: auth.email || "" }
    }, {
      onSuccess: () => {
        onClose();
        // The list query would normally invalidate here.
        window.location.reload(); // Simple refresh for now to update list
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-5xl bg-card border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[90vh]">
        {/* Header */}
        <div className="px-8 py-5 border-b border-white/10 flex justify-between items-center bg-secondary/30 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-foreground">Submission Review: {report.first_name} {report.last_name}</h2>
            <p className="text-sm text-muted-foreground mt-1">Reviewing flagged patterns and structural similarity.</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-muted-foreground transition-colors"><X className="w-5 h-5"/></button>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Code Editor (Readonly) */}
          <div className="flex-1 border-r border-white/10 bg-[#1e1e1e]">
            <div className="px-4 py-2 bg-[#2d2d2d] text-xs font-mono text-gray-400 border-b border-[#3e3e42]">Submitted Code</div>
            <Editor
              height="calc(100% - 33px)"
              theme="vs-dark"
              language="python"
              value={report.code || "# No code provided"}
              options={{ readOnly: true, minimap: { enabled: false } }}
            />
          </div>

          {/* Right: Analytics & Actions */}
          <div className="w-[35%] bg-background p-6 overflow-y-auto flex flex-col">
            <h3 className="font-bold text-foreground mb-6 uppercase tracking-wider text-sm border-b border-white/10 pb-2">Analysis Report</h3>
            
            <div className="space-y-6 flex-1">
              <div className="p-4 rounded-xl border border-destructive/20 bg-destructive/5">
                <p className="text-xs font-bold text-muted-foreground uppercase mb-1">Structural Similarity (Winnowing)</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-black text-destructive">{report.similarityScore}%</span>
                  <span className="text-sm text-muted-foreground mb-1">match</span>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-accent/20 bg-accent/5">
                <p className="text-xs font-bold text-muted-foreground uppercase mb-1">AI Generative Pattern</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-black text-accent">{report.aiDetectionConfidence}%</span>
                  <span className="text-sm text-muted-foreground mb-1">confidence</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase mb-2">Suspected Source</p>
                <div className="px-4 py-3 rounded-xl bg-secondary font-mono text-sm text-foreground break-all">
                  {report.suspectedTool || "ChatGPT / Copilot"}
                </div>
              </div>
              
              {report.matchedSources && (
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase mb-2">Matched URLs</p>
                  <div className="px-4 py-3 rounded-xl bg-secondary font-mono text-xs text-accent break-all hover:underline cursor-pointer">
                    {report.matchedSources}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="mt-8 pt-6 border-t border-white/10 space-y-3 shrink-0">
              <button 
                onClick={() => handleDecision('confirmed')}
                disabled={decisionMutation.isPending}
                className="w-full py-3 rounded-xl bg-destructive hover:bg-destructive/90 text-white font-bold transition-all shadow-[0_0_15px_-3px_rgba(220,38,38,0.4)] disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {decisionMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Plagiarism"}
              </button>
              <button 
                onClick={() => handleDecision('dismissed')}
                disabled={decisionMutation.isPending}
                className="w-full py-3 rounded-xl bg-secondary hover:bg-white/10 text-foreground font-bold transition-all border border-white/5 disabled:opacity-50"
              >
                Dismiss Flag
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
