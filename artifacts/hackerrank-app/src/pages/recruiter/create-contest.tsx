import { Layout } from "@/components/layout";
import { useState } from "react";
import { useLocation } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateContest } from "@workspace/api-client-react";
import { getAuth } from "@/lib/auth";
import { Calendar, Clock, Text, Plus, Trash2, ShieldCheck, AlignLeft, Code2, Loader2, Rocket } from "lucide-react";

// Form Schema
const testCaseSchema = z.object({
  input: z.string().min(1, "Required"),
  output: z.string().min(1, "Required"),
  isHidden: z.boolean().default(false)
});

const questionSchema = z.object({
  qTitle: z.string().min(3, "Title required"),
  description: z.string().min(10, "Description required"),
  inputFormat: z.string().min(1, "Input format required"),
  outputFormat: z.string().min(1, "Output format required"),
  constraints: z.string().min(1, "Constraints required"),
  points: z.coerce.number().min(1).default(10),
  testCases: z.array(testCaseSchema).min(1, "At least one test case required")
});

const createContestSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  duration: z.coerce.number().min(10, "Minimum 10 minutes"),
  startTime: z.string().min(1, "Start time required"),
  endTime: z.string().min(1, "End time required"),
  questions: z.array(questionSchema).min(1, "Add at least one question")
});

type CreateContestForm = z.infer<typeof createContestSchema>;

export default function CreateContest() {
  const [, setLocation] = useLocation();
  const auth = getAuth();
  const createMutation = useCreateContest();

  const { register, control, handleSubmit, formState: { errors } } = useForm<CreateContestForm>({
    resolver: zodResolver(createContestSchema),
    defaultValues: {
      duration: 120,
      questions: [{ points: 10, testCases: [{ input: "", output: "", isHidden: false }] }]
    }
  });

  const { fields: questions, append: appendQuestion, remove: removeQuestion } = useFieldArray({
    control,
    name: "questions"
  });

  const onSubmit = (data: CreateContestForm) => {
    // Format dates to replace T with space for MySQL backend expectations
    const formattedData = {
      ...data,
      startTime: data.startTime.replace("T", " "),
      endTime: data.endTime.replace("T", " "),
      recruiterEmail: auth.email || ""
    };

    createMutation.mutate({ data: formattedData }, {
      onSuccess: () => setLocation("/recruiter-dashboard"),
      onError: (err: any) => alert(err.response?.data?.message || "Failed to create contest")
    });
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto pb-20">
        <div className="mb-10 border-b border-white/10 pb-8 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-display font-black text-foreground uppercase tracking-tight">Create Challenge</h1>
            <p className="text-muted-foreground mt-2">Design problems, configure limits, and secure hidden test cases.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-12">
          
          {/* Settings Section */}
          <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-white/10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
            <h2 className="text-xl font-bold flex items-center gap-3 text-foreground mb-8">
              <Calendar className="text-primary w-6 h-6"/> Contest Configuration
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Title</label>
                <input {...register("title")} type="text" placeholder="HackerRank Elite Oct '26" className="w-full bg-secondary/50 border border-white/10 p-4 rounded-xl outline-none focus:ring-2 ring-primary text-foreground font-bold" />
                {errors.title && <p className="text-destructive text-xs mt-1">{errors.title.message}</p>}
              </div>
              <div>
                <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Duration (Min)</label>
                <input {...register("duration")} type="number" className="w-full bg-secondary/50 border border-white/10 p-4 rounded-xl outline-none focus:ring-2 ring-primary text-foreground" />
                {errors.duration && <p className="text-destructive text-xs mt-1">{errors.duration.message}</p>}
              </div>
              <div>
                <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Start Time</label>
                <input {...register("startTime")} type="datetime-local" className="w-full bg-secondary/50 border border-white/10 p-4 rounded-xl outline-none focus:ring-2 ring-primary text-foreground" />
                {errors.startTime && <p className="text-destructive text-xs mt-1">{errors.startTime.message}</p>}
              </div>
              <div>
                <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">End Time</label>
                <input {...register("endTime")} type="datetime-local" className="w-full bg-secondary/50 border border-white/10 p-4 rounded-xl outline-none focus:ring-2 ring-primary text-foreground" />
                {errors.endTime && <p className="text-destructive text-xs mt-1">{errors.endTime.message}</p>}
              </div>
            </div>
          </div>

          {/* Questions List */}
          <div className="space-y-8">
            {questions.map((q, qIndex) => (
              <QuestionBuilder 
                key={q.id} 
                index={qIndex} 
                register={register} 
                control={control}
                remove={() => removeQuestion(qIndex)}
                canRemove={questions.length > 1}
                errors={errors.questions?.[qIndex]}
              />
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-6 mt-16 pt-8 border-t border-white/10">
            <button 
              type="button" 
              onClick={() => appendQuestion({ qTitle: "", description: "", inputFormat: "", outputFormat: "", constraints: "", points: 10, testCases: [{ input: "", output: "", isHidden: false }] })}
              className="flex-1 py-5 border-2 border-dashed border-white/20 rounded-2xl text-muted-foreground font-bold hover:bg-white/5 hover:text-foreground hover:border-white/40 transition-all uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" /> Add Problem
            </button>
            
            <button 
              type="submit" 
              disabled={createMutation.isPending}
              className="flex-[2] py-5 bg-gradient-to-r from-primary to-accent text-white rounded-2xl font-black text-xl shadow-glow hover:scale-[1.02] transition-transform uppercase flex items-center justify-center gap-3 tracking-tighter disabled:opacity-50"
            >
              {createMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Rocket className="w-6 h-6"/> Publish Challenge</>}
            </button>
          </div>

        </form>
      </div>
    </Layout>
  );
}

// Sub-component to manage nested field arrays cleanly
function QuestionBuilder({ index, register, control, remove, canRemove, errors }: any) {
  const { fields: testCases, append, remove: removeTc } = useFieldArray({
    control,
    name: `questions.${index}.testCases`
  });

  return (
    <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden shadow-xl">
      <div className="bg-secondary/30 px-8 py-5 flex justify-between items-center border-b border-white/5">
        <div className="flex items-center gap-4">
          <span className="bg-primary/20 text-primary w-10 h-10 rounded-xl flex items-center justify-center font-black">Q{index + 1}</span>
          <h3 className="text-lg font-bold text-foreground uppercase tracking-wide">Problem Setup</h3>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 bg-background px-4 py-2 rounded-xl border border-white/5">
            <span className="text-[10px] font-black text-muted-foreground uppercase">Points</span>
            <input {...register(`questions.${index}.points`)} type="number" className="w-12 bg-transparent outline-none font-bold text-primary text-lg text-right" />
          </div>
          {canRemove && (
            <button type="button" onClick={remove} className="p-2 text-destructive/70 hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors">
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className="p-8 space-y-6">
        <div>
          <input {...register(`questions.${index}.qTitle`)} type="text" placeholder="Problem Title (e.g. Two Sum)" className="w-full bg-background border border-white/10 p-4 rounded-xl text-xl font-bold focus:border-primary outline-none" />
          {errors?.qTitle && <p className="text-destructive text-xs mt-1">{errors.qTitle.message}</p>}
        </div>
        
        <div>
          <textarea {...register(`questions.${index}.description`)} placeholder="Full markdown description..." className="w-full bg-background border border-white/10 p-5 rounded-xl h-40 outline-none resize-y font-mono text-sm leading-relaxed focus:border-primary" />
          {errors?.description && <p className="text-destructive text-xs mt-1">{errors.description.message}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="text-[10px] font-black text-muted-foreground flex items-center gap-2 mb-2"><AlignLeft size={14}/> INPUT FORMAT</label>
            <textarea {...register(`questions.${index}.inputFormat`)} className="w-full bg-background border border-white/10 p-4 rounded-xl h-28 outline-none text-sm focus:border-primary" />
          </div>
          <div>
            <label className="text-[10px] font-black text-muted-foreground flex items-center gap-2 mb-2"><Code2 size={14}/> OUTPUT FORMAT</label>
            <textarea {...register(`questions.${index}.outputFormat`)} className="w-full bg-background border border-white/10 p-4 rounded-xl h-28 outline-none text-sm focus:border-primary" />
          </div>
          <div>
            <label className="text-[10px] font-black text-muted-foreground flex items-center gap-2 mb-2"><ShieldCheck size={14}/> CONSTRAINTS</label>
            <textarea {...register(`questions.${index}.constraints`)} className="w-full bg-background border border-white/10 p-4 rounded-xl h-28 outline-none text-sm focus:border-primary" />
          </div>
        </div>

        {/* Test Cases */}
        <div className="mt-8 pt-8 border-t border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2"><Text size={16}/> Test Cases</h3>
            <button type="button" onClick={() => append({ input: "", output: "", isHidden: false })} className="flex items-center gap-2 text-primary hover:text-primary-foreground hover:bg-primary bg-primary/10 px-4 py-2 rounded-lg transition-all font-bold text-xs">
              <Plus size={14}/> Add Case
            </button>
          </div>

          <div className="space-y-4">
            {testCases.map((tc, tcIndex) => (
              <div key={tc.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-secondary/30 p-4 rounded-xl border border-white/5">
                <div className="md:col-span-5">
                  <textarea {...register(`questions.${index}.testCases.${tcIndex}.input`)} placeholder="Input" className="w-full bg-background border border-white/10 p-3 rounded-lg h-24 text-sm font-mono resize-none focus:border-primary" />
                </div>
                <div className="md:col-span-5">
                  <textarea {...register(`questions.${index}.testCases.${tcIndex}.output`)} placeholder="Expected Output" className="w-full bg-background border border-white/10 p-3 rounded-lg h-24 text-sm font-mono resize-none focus:border-primary" />
                </div>
                <div className="md:col-span-1 flex flex-col items-center justify-center">
                  <span className="text-[9px] font-black text-muted-foreground mb-2 uppercase text-center">Hidden?</span>
                  <input {...register(`questions.${index}.testCases.${tcIndex}.isHidden`)} type="checkbox" className="w-5 h-5 accent-primary cursor-pointer rounded border-white/20 bg-background" />
                </div>
                <div className="md:col-span-1 flex justify-center">
                  {testCases.length > 1 && (
                    <button type="button" onClick={() => removeTc(tcIndex)} className="p-3 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive hover:text-destructive-foreground transition-all">
                      <Trash2 size={18}/>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
