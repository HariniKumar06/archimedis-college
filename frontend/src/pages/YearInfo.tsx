import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { YearInfo as YearInfoData } from "@/lib/types";

export function YearInfo() {
  const { student } = useAuth();
  const [info, setInfo] = useState<YearInfoData | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api
      .get<{ info: YearInfoData }>("/year-info")
      .then((res) => setInfo(res.info))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) setNotFound(true);
      });
  }, []);

  if (!student) return null;

  return (
    <div>
      <PageHeader title={`${student.year} - Academic Info`} />
      <section className="mx-auto max-w-3xl space-y-8 px-6 py-12">
        {notFound && (
          <p className="text-muted-foreground">No academic info is available for this year yet.</p>
        )}

        {info && (
          <>
            <div>
              <h2 className="mb-2 text-xl font-semibold text-primary">Current Semester</h2>
              <p className="text-muted-foreground">{info.current_semester}</p>
            </div>
            <div>
              <h2 className="mb-2 text-xl font-semibold text-primary">Upcoming Exams</h2>
              <p className="text-muted-foreground">Semester exams begin on {info.exam_start}</p>
            </div>
            <div>
              <h2 className="mb-2 text-xl font-semibold text-primary">Holidays</h2>
              <p className="text-muted-foreground">{info.holidays}</p>
            </div>
            <div>
              <h2 className="mb-2 text-xl font-semibold text-primary">Notice</h2>
              <p className="text-muted-foreground">{info.notice}</p>
            </div>
          </>
        )}

        <Button asChild variant="outline">
          <Link to="/dashboard">Back to Dashboard</Link>
        </Button>
      </section>
    </div>
  );
}
