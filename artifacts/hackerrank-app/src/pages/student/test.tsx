import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import Editor from "@monaco-editor/react";
import { useGetTestQuestions, useRunCode, useFinalSubmission } from "@workspace/api-client-react";
import { getAuth } from "@/lib/auth";
import { Loader2, Play, Send, ChevronRight, CheckCircle2, XCircle, AlertCircle, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function TestPage() {
  const [, params] = useRoute("/test/:testID");
  const testID = parseInt(params?.testID || "0", 10);
  const [, setLocation] = useLocation();
  const auth = getAuth();

  const { data: questions, isLoading, isError } = useGetTestQuestions(testID);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [codes, setCodes] = useState<Record<number, string>>({});
  const [language, setLanguage] = useState("python");
  const [timeLeft, setTimeLeft] = useState(5400); // 90 minutes
  
  const runMutation = useRunCode();
  const submitMutation = useFinalSubmission();

  const currentQ = questions?.[currentIndex];

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => prev > 0 ? prev - 1 : 0);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleEditorChange = (value: string | undefined) => {
    if (currentQ?.questionID && value !== undefined) {
      setCodes(prev => ({ ...prev, [currentQ.questionID!]: value }));
    }
  };

  const handleRun = () => {
    if (!currentQ?.questionID) return;
    const code = codes[currentQ.questionID] || "";
    
    runMutation.mutate({
      data: { code, questionID: currentQ.questionID, language }
    });
  };

  const handleSubmit = () => {
    if (!window.confirm("Are you sure you want to submit? You cannot return to the test.")) return;
    if (!auth.email) return;

    submitMutation.mutate({
      data: {
        contestId: testID,
        email: auth.email,
        submissions: codes
      }
    }, {
      onSuccess: () => {
        setLocation("/submissions");
      },
      onError: () => {
        alert("Failed to submit test. Please try again.");
      }
    });
  };

  if (isLoading) return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  if (isError || !questions?.length) return <div className="min-h-screen bg-background text-destructive flex items-center justify-center">Error loading test or no questions found.</div>;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden font-sans">
      {/* Top Navbar */}
      <header className="h-14 border-b border-white/10 bg-card flex items-center justify-between px-6 shrink-0 z-10">
        <div className="flex items-center gap-4">
          <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-6 h-6" />
          <div className="h-4 w-px bg-white/20" />
          <div className="flex gap-1 bg-secondary rounded-lg p-1">
            {questions.map((q, idx) => (
              <button
                key={q.questionID}
                onClick={() => setCurrentIndex(idx)}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                  currentIndex === idx 
                    ? 'bg-white/10 text-foreground shadow-sm' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                }`}
              >
                Question {idx + 1}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className={`flex items-center gap-2 font-mono font-bold px-3 py-1.5 rounded-lg border ${timeLeft < 300 ? 'border-destructive/50 text-destructive bg-destructive/10 animate-pulse' : 'border-white/10 text-foreground bg-secondary/50'}`}>
            <Clock className="w-4 h-4" />
            {formatTime(timeLeft)}
          </div>
          <button 
            onClick={handleSubmit}
            disabled={submitMutation.isPending}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-1.5 rounded-lg text-sm font-bold hover:bg-primary/90 transition-all shadow-glow"
          >
            {submitMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Submit Test</>}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Pane - Problem Description */}
        <div className="w-[45%] flex flex-col border-r border-white/10 bg-background overflow-hidden">
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <h1 className="text-2xl font-display font-bold text-foreground mb-6">{currentQ.title}</h1>
            
            <div className="prose prose-invert max-w-none">
              <div className="mb-8">
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{currentQ.problem_statement}</p>
              </div>

              {currentQ.constraints && (
                <div className="mb-8">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 border-b border-white/10 pb-2">Constraints</h3>
                  <pre className="bg-secondary/50 p-4 rounded-xl border border-white/5 text-accent text-sm font-mono overflow-x-auto">
                    {currentQ.constraints}
                  </pre>
                </div>
              )}

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {currentQ.sample_input && (
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Sample Input</h3>
                    <pre className="bg-[#0d1117] p-4 rounded-xl border border-white/5 text-foreground text-sm font-mono overflow-x-auto">
                      {currentQ.sample_input}
                    </pre>
                  </div>
                )}
                {currentQ.sample_output && (
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Sample Output</h3>
                    <pre className="bg-[#0d1117] p-4 rounded-xl border border-white/5 text-foreground text-sm font-mono overflow-x-auto">
                      {currentQ.sample_output}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Pane - Editor & Console */}
        <div className="flex-1 flex flex-col bg-[#1e1e1e]">
          {/* Editor Header */}
          <div className="h-10 bg-[#2d2d2d] flex items-center px-4 justify-between shrink-0">
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-[#1e1e1e] border border-[#3e3e42] text-sm text-gray-300 rounded px-2 py-1 outline-none focus:border-primary"
            >
              <option value="python">Python 3</option>
              <option value="javascript">JavaScript</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
            </select>
          </div>

          {/* Monaco Editor */}
          <div className="flex-1 relative">
            <Editor
              height="100%"
              theme="vs-dark"
              language={language}
              value={currentQ ? codes[currentQ.questionID!] || "" : ""}
              onChange={handleEditorChange}
              options={{
                fontFamily: 'Fira Code',
                fontSize: 14,
                minimap: { enabled: false },
                padding: { top: 16 },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorBlinking: "smooth",
                cursorSmoothCaretAnimation: "on",
              }}
            />
          </div>

          {/* Console / Results Area */}
          <div className="h-[30%] bg-[#1e1e1e] border-t border-[#333] flex flex-col">
            <div className="h-10 border-b border-[#333] flex items-center justify-between px-4 bg-[#252526]">
              <span className="text-sm font-bold text-gray-300">Test Results</span>
              <button 
                onClick={handleRun}
                disabled={runMutation.isPending}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-1 rounded text-sm transition-colors disabled:opacity-50"
              >
                {runMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Play className="w-4 h-4 fill-current" /> Run Code</>}
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              {!runMutation.data ? (
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <AlertCircle className="w-4 h-4" /> Run your code to see results here.
                </div>
              ) : (
                <div className="space-y-4">
                  {runMutation.data.results?.map((res, i) => (
                    <div key={i} className="bg-[#2d2d2d] rounded-lg border border-[#3e3e42] overflow-hidden">
                      <div className={`px-4 py-2 border-b border-[#3e3e42] flex items-center gap-2 text-sm font-bold ${res.status === 'Passed' ? 'text-primary' : 'text-destructive'}`}>
                        {res.status === 'Passed' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        Test Case {i + 1}: {res.status}
                      </div>
                      {res.status !== 'Passed' && (
                        <div className="p-4 grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-xs text-gray-400 font-bold uppercase mb-1 block">Your Output</span>
                            <pre className="bg-[#1e1e1e] p-2 rounded text-destructive text-sm font-mono">{res.userOutput || "No output"}</pre>
                          </div>
                          <div>
                            <span className="text-xs text-gray-400 font-bold uppercase mb-1 block">Expected Output</span>
                            <pre className="bg-[#1e1e1e] p-2 rounded text-primary text-sm font-mono">{res.expected}</pre>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
