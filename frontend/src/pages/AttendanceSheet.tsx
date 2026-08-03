import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AttendanceRecord } from "@/lib/types";

export function AttendanceSheet() {
  const { student } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [presentCount, setPresentCount] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    api
      .get<{ records: AttendanceRecord[]; present_count: number; total: number }>(
        "/attendance-sheet"
      )
      .then((res) => {
        setRecords(res.records);
        setPresentCount(res.present_count);
        setTotal(res.total);
      });
  }, []);

  if (!student) return null;

  return (
    <div>
      <PageHeader title="My Attendance" />
      <section className="mx-auto max-w-3xl space-y-6 px-6 py-12">
        <p className="text-muted-foreground">
          <strong className="text-foreground">Overall Attendance:</strong> {presentCount} / {total}{" "}
          classes attended ({student.attendance})
        </p>

        <div className="overflow-x-auto rounded-lg border border-border/50">
          <table className="w-full text-left text-sm">
            <thead className="bg-card/50 text-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Subject</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              {records.map((record, i) => (
                <tr key={i} className="border-t border-border/50">
                  <td className="px-4 py-3">{record.date}</td>
                  <td className="px-4 py-3">{record.subject}</td>
                  <td
                    className={cn(
                      "px-4 py-3 font-medium",
                      record.status === "Present" ? "text-emerald-400" : "text-red-400"
                    )}
                  >
                    {record.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Button asChild variant="outline">
          <Link to="/dashboard">Back to Dashboard</Link>
        </Button>
      </section>
    </div>
  );
}
