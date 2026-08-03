import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/layout/PageHeader";
import { FlashMessages } from "@/components/layout/FlashMessages";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Student } from "@/lib/types";

export function PortalLogin() {
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectedFrom = (location.state as { from?: string } | null)?.from;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.post<{ success: boolean; student: Student }>("/portal/login", {
        student_id: studentId,
        password,
      });
      login(res.student);
      navigate(redirectedFrom && redirectedFrom !== "/portal" ? redirectedFrom : "/dashboard");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Invalid Student ID or Password. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader title="Student Portal Login" />
      <section className="mx-auto max-w-md px-6 py-12">
        {redirectedFrom && !error && (
          <FlashMessages messages={["Please log in to access the Student Portal."]} />
        )}
        {error && <FlashMessages messages={[error]} variant="destructive" />}

        <Card className="border-border/50 bg-card/30 p-6 backdrop-blur-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="student_id">Student ID</Label>
              <Input
                id="student_id"
                placeholder="e.g. S1001"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
                className="border-border/50 bg-background/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="border-border/50 bg-background/50"
              />
            </div>
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Logging in…" : "Login"}
            </Button>
          </form>
        </Card>
      </section>
    </div>
  );
}
