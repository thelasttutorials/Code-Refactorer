import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getQueryFn, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export type AuthUser = {
  id: string;
  email: string;
  username: string;
  role: string;
  fullName: string | null;
  createdAt: string;
};

export function useAuth() {
  const { data: user, isLoading } = useQuery<AuthUser | null>({
    queryKey: ["/api/auth/me"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    staleTime: 5 * 60 * 1000,
  });

  return { user: user ?? null, isLoading };
}

export function useLogin() {
  const qc = useQueryClient();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      apiRequest("POST", "/api/auth/login", data).then(r => r.json()),
    onSuccess: (user) => {
      qc.setQueryData(["/api/auth/me"], user);
      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    },
    onError: (err: Error) => {
      toast({ title: "Login Gagal", description: err.message, variant: "destructive" });
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  const [, navigate] = useLocation();

  return useMutation({
    mutationFn: () => apiRequest("POST", "/api/auth/logout").then(r => r.json()),
    onSuccess: () => {
      qc.setQueryData(["/api/auth/me"], null);
      qc.clear();
      navigate("/");
    },
  });
}

export function useRegister() {
  const qc = useQueryClient();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: { email: string; username: string; password: string; fullName?: string }) =>
      apiRequest("POST", "/api/auth/register", data).then(r => r.json()),
    onSuccess: (user) => {
      qc.setQueryData(["/api/auth/me"], user);
      navigate("/dashboard");
    },
    onError: (err: Error) => {
      toast({ title: "Registrasi Gagal", description: err.message, variant: "destructive" });
    },
  });
}
