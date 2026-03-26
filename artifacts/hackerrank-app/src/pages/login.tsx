import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLogin } from "@workspace/api-client-react";
import { setAuth } from "@/lib/auth";
import { Terminal, Lock, Mail, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const [errorMsg, setErrorMsg] = useState("");
  
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema)
  });

  const loginMutation = useLogin();

  const onSubmit = (data: LoginForm) => {
    setErrorMsg("");
    loginMutation.mutate({ data }, {
      onSuccess: (res) => {
        if (res.Login && res.email && res.name && res.role) {
          setAuth(res.email, res.name, res.role);
          if (res.role === 'recruiter') {
            setLocation("/recruiter-dashboard");
          } else {
            setLocation("/student-dashboard");
          }
        } else {
          setErrorMsg("Invalid server response format");
        }
      },
      onError: (err: any) => {
        setErrorMsg(err.response?.data?.message || "Invalid credentials");
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex">
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="glass-panel p-8 sm:p-10 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent" />
            
            <div className="mb-10">
              <Link href="/" className="inline-block mb-6 cursor-pointer">
                <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-10 h-10" />
              </Link>
              <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Welcome back</h1>
              <p className="text-muted-foreground mt-2">Log in to continue to HackerRank.</p>
            </div>

            {errorMsg && (
              <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <p className="text-sm text-destructive-foreground font-medium">{errorMsg}</p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <input
                    {...register("email")}
                    type="email"
                    className="block w-full pl-11 pr-4 py-3.5 bg-secondary/50 border border-white/10 rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all sm:text-sm"
                    placeholder="name@example.com"
                  />
                </div>
                {errors.email && <p className="mt-2 text-xs text-destructive">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <input
                    {...register("password")}
                    type="password"
                    className="block w-full pl-11 pr-4 py-3.5 bg-secondary/50 border border-white/10 rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all sm:text-sm"
                    placeholder="••••••••"
                  />
                </div>
                {errors.password && <p className="mt-2 text-xs text-destructive">{errors.password.message}</p>}
              </div>

              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="w-full flex justify-center items-center py-4 px-4 rounded-xl text-sm font-bold text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary focus:ring-offset-background transition-all hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed mt-8"
              >
                {loginMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Log in"}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link href="/signup" className="font-semibold text-primary hover:text-primary/80 transition-colors">
                Sign up
              </Link>
            </p>
          </div>
        </motion.div>
      </div>

      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-card border-l border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent z-0" />
        <div className="absolute inset-0 flex items-center justify-center p-12 z-10">
          <div className="max-w-md text-center">
            <Terminal className="w-16 h-16 text-primary mx-auto mb-8 opacity-80" />
            <h2 className="text-4xl font-display font-bold text-foreground mb-6 leading-tight">
              Powering the world's technical hiring.
            </h2>
            <p className="text-lg text-muted-foreground">
              One assessment every 8 seconds. Join the global standard for technical screening.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
