import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/PageHeader";
import { useAuth } from "@/lib/auth";

export function Dashboard() {
  const { student, logout } = useAuth();
  const navigate = useNavigate();

  if (!student) return null;

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div>
      <PageHeader title={`Welcome, ${student.name}`} />
      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <Link to="/course-details">
            <Card className="h-full border-border/50 bg-card/30 p-6 text-center backdrop-blur-md transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10">
              <h3 className="text-lg font-semibold text-foreground">📚 Course</h3>
              <p className="mt-2 text-muted-foreground">{student.course}</p>
            </Card>
          </Link>
          <Link to="/year-info">
            <Card className="h-full border-border/50 bg-card/30 p-6 text-center backdrop-blur-md transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10">
              <h3 className="text-lg font-semibold text-foreground">🎓 Year</h3>
              <p className="mt-2 text-muted-foreground">{student.year}</p>
            </Card>
          </Link>
          <Link to="/attendance-sheet">
            <Card className="h-full border-border/50 bg-card/30 p-6 text-center backdrop-blur-md transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10">
              <h3 className="text-lg font-semibold text-foreground">✅ Attendance</h3>
              <p className="mt-2 text-muted-foreground">{student.attendance}</p>
            </Card>
          </Link>
        </div>

        <Button onClick={handleLogout} className="mt-8">
          Logout
        </Button>
      </section>
    </div>
  );
}
