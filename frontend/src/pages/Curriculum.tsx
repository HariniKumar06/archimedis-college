import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Subject } from "@/lib/types";

export function Curriculum() {
  const { student } = useAuth();
  const [subjectsBySemester, setSubjectsBySemester] = useState<Record<string, Subject[]>>({});

  useEffect(() => {
    api
      .get<{ subjects_by_semester: Record<string, Subject[]> }>("/course-details")
      .then((res) => setSubjectsBySemester(res.subjects_by_semester));
  }, []);

  if (!student) return null;

  return (
    <div>
      <PageHeader title={`${student.course} - Curriculum`} />
      <section className="mx-auto max-w-4xl space-y-10 px-6 py-12">
        {Object.entries(subjectsBySemester).map(([semester, subjects]) => (
          <div key={semester}>
            <h2 className="mb-3 text-xl font-semibold text-primary">{semester}</h2>
            <div className="overflow-x-auto rounded-lg border border-border/50">
              <table className="w-full text-left text-sm">
                <thead className="bg-card/50 text-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Subject Code</th>
                    <th className="px-4 py-3 font-semibold">Subject Name</th>
                    <th className="px-4 py-3 font-semibold">Notes</th>
                    <th className="px-4 py-3 font-semibold">Question Bank</th>
                  </tr>
                </thead>
                <tbody className="text-muted-foreground">
                  {subjects.map((subject) => (
                    <tr key={subject.code} className="border-t border-border/50">
                      <td className="px-4 py-3">{subject.code}</td>
                      <td className="px-4 py-3">{subject.name}</td>
                      <td className="px-4 py-3">{subject.notes}</td>
                      <td className="px-4 py-3">{subject.question_bank}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

        <Button asChild variant="outline">
          <Link to="/dashboard">Back to Dashboard</Link>
        </Button>
      </section>
    </div>
  );
}
