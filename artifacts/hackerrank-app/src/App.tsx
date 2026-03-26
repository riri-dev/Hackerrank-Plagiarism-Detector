import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

// Pages
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import StudentDashboard from "@/pages/student/dashboard";
import Compete from "@/pages/student/compete";
import JoinContest from "@/pages/student/join-contest";
import TestPage from "@/pages/student/test";
import Submissions from "@/pages/student/submissions";
import Profile from "@/pages/student/profile";
import RecruiterDashboard from "@/pages/recruiter/dashboard";
import CreateContest from "@/pages/recruiter/create-contest";
import ManageContest from "@/pages/recruiter/manage-contest";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Register} />
      
      {/* Student Routes */}
      <Route path="/student-dashboard" component={StudentDashboard} />
      <Route path="/compete" component={Compete} />
      <Route path="/join-contest" component={JoinContest} />
      <Route path="/test/:testID" component={TestPage} />
      <Route path="/submissions" component={Submissions} />
      <Route path="/profile" component={Profile} />
      
      {/* Recruiter Routes */}
      <Route path="/recruiter-dashboard" component={RecruiterDashboard} />
      <Route path="/create-contest" component={CreateContest} />
      <Route path="/manage-contest/:id" component={ManageContest} />
      <Route path="/view-results/:id" component={ManageContest} /> {/* Alias for manage-contest with submissions tab open */}
      
      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
