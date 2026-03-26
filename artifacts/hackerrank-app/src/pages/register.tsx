import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRegister } from "@workspace/api-client-react";
import { ShieldCheck, User, Mail, Lock, Code2, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

const registerSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
  role: z.enum(["student", "recruiter"])
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const [errorMsg, setErrorMsg] = useState("");
  
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "student"
    }
  });

  const selectedRole = watch("role");
  const registerMutation = useRegister();

  const onSubmit = (data: RegisterForm) => {
    setErrorMsg("");
    registerMutation.mutate({ 
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        role: data.role
      } 
    }, {
      onSuccess: () => {
        setLocation("/login");
      },
      onError: (err: any) => {
        setErrorMsg(err.response?.data?.message || "Registration failed");
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col py-12 px-4 sm:px-6 lg:px-8 relative">
      <div className="absolute top-8 left-8">
        <Link href="/" className="inline-block cursor-pointer">
          <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-10 h-10" />
        </Link>
      </div>
      <div className="absolute top-8 right-8">
        <Link href="/login" className="text-sm font-semibold text-muted-foreground hover:text-foreground bg-white/5 px-4 py-2 rounded-lg border border-white/10 transition-colors">
          Log in instead
        </Link>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl mx-auto mt-12"
      >
        <div className="text-center mb-10">
          <h1 className="text-4xl font-display font-bold text-foreground">Start your free trial</h1>
          <p className="mt-3 text-muted-foreground">Join the platform that defines technical excellence.</p>
        </div>

        <div className="glass-panel p-8 sm:p-10 rounded-3xl">
          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
              <p className="text-sm text-destructive-foreground font-medium">{errorMsg}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4">I want to...</label>
              <div className="grid grid-cols-2 gap-4">
                <div 
                  onClick={() => setValue("role", "student")}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-4 ${selectedRole === 'student' ? 'border-primary bg-primary/10' : 'border-white/10 bg-secondary/50 hover:border-white/20'}`}
                >
                  <div className={`p-2 rounded-lg ${selectedRole === 'student' ? 'bg-primary text-primary-foreground' : 'bg-white/5 text-muted-foreground'}`}>
                    <Code2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className={`font-bold text-sm ${selectedRole === 'student' ? 'text-primary' : 'text-foreground'}`}>Take Tests</p>
                    <p className="text-xs text-muted-foreground mt-1">Practice and compete</p>
                  </div>
                </div>

                <div 
                  onClick={() => setValue("role", "recruiter")}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-4 ${selectedRole === 'recruiter' ? 'border-accent bg-accent/10' : 'border-white/10 bg-secondary/50 hover:border-white/20'}`}
                >
                  <div className={`p-2 rounded-lg ${selectedRole === 'recruiter' ? 'bg-accent text-accent-foreground' : 'bg-white/5 text-muted-foreground'}`}>
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className={`font-bold text-sm ${selectedRole === 'recruiter' ? 'text-accent' : 'text-foreground'}`}>Create Tests</p>
                    <p className="text-xs text-muted-foreground mt-1">Screen candidates</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">First Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <input {...register("firstName")} type="text" className="block w-full pl-11 pr-4 py-3.5 bg-secondary/50 border border-white/10 rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all sm:text-sm" placeholder="John" />
                </div>
                {errors.firstName && <p className="mt-1 text-xs text-destructive">{errors.firstName.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Last Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <input {...register("lastName")} type="text" className="block w-full pl-11 pr-4 py-3.5 bg-secondary/50 border border-white/10 rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all sm:text-sm" placeholder="Doe" />
                </div>
                {errors.lastName && <p className="mt-1 text-xs text-destructive">{errors.lastName.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Work Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                </div>
                <input {...register("email")} type="email" className="block w-full pl-11 pr-4 py-3.5 bg-secondary/50 border border-white/10 rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all sm:text-sm" placeholder="name@company.com" />
              </div>
              {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <input {...register("password")} type="password" className="block w-full pl-11 pr-4 py-3.5 bg-secondary/50 border border-white/10 rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all sm:text-sm" placeholder="••••••••" />
                </div>
                {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Confirm Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <input {...register("confirmPassword")} type="password" className="block w-full pl-11 pr-4 py-3.5 bg-secondary/50 border border-white/10 rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all sm:text-sm" placeholder="••••••••" />
                </div>
                {errors.confirmPassword && <p className="mt-1 text-xs text-destructive">{errors.confirmPassword.message}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={registerMutation.isPending}
              className={`w-full flex justify-center items-center py-4 px-4 rounded-xl text-sm font-bold text-white transition-all shadow-lg hover:-translate-y-0.5 mt-8 disabled:opacity-50 disabled:cursor-not-allowed ${selectedRole === 'recruiter' ? 'bg-accent hover:bg-accent/90 shadow-accent/20' : 'bg-primary hover:bg-primary/90 shadow-primary/20 hover:shadow-glow'}`}
            >
              {registerMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Account"}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
