export type UserRole = 'student' | 'recruiter';

export interface AuthState {
  email: string | null;
  name: string | null;
  role: UserRole | null;
  isAuthenticated: boolean;
}

export const getAuth = (): AuthState => {
  const email = localStorage.getItem("userEmail");
  const name = localStorage.getItem("userName");
  const role = localStorage.getItem("userRole") as UserRole | null;
  
  return {
    email,
    name,
    role,
    isAuthenticated: !!email && !!role
  };
};

export const setAuth = (email: string, name: string, role: string) => {
  localStorage.setItem("userEmail", email);
  localStorage.setItem("userName", name);
  localStorage.setItem("userRole", role);
};

export const clearAuth = () => {
  localStorage.removeItem("userEmail");
  localStorage.removeItem("userName");
  localStorage.removeItem("userRole");
};
