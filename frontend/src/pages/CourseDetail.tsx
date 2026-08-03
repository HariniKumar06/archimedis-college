import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { api, ApiError } from "@/lib/api";
import type { Course } from "@/lib/types";

export function CourseDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<{ course: Course; about: string | null } | null>(null);

  useEffect(() => {
    if (!slug) return;
    api
      .get<{ course: Course; about: string | null }>(`/courses/${slug}`)
      .then(setData)
      .catch((err) => {
        if (err instanceof ApiError) {
          navigate("/courses", { state: { flash: "Course not found." } });
        }
      });
  }, [slug, navigate]);

  if (!data) return null;

  const { course, about } = data;

  return (
    <div>
      <PageHeader title={course.name} />
      <section className="mx-auto max-w-3xl space-y-6 px-6 py-12">
        <p className="text-muted-foreground">
          <strong className="text-foreground">Duration:</strong> {course.duration} &nbsp;|&nbsp;{" "}
          <strong className="text-foreground">Seats:</strong> {course.seats}
        </p>

        {about && (
          <div>
            <h2 className="mb-3 text-xl font-semibold text-primary">About the Department</h2>
            <div className="space-y-4">
              {about.split("\n\n").map((para, i) => (
                <p key={i} className="leading-relaxed text-muted-foreground">
                  {para}
                </p>
              ))}
            </div>
          </div>
        )}

        <Button asChild variant="outline">
          <Link to="/courses">Back to Courses</Link>
        </Button>
      </section>
    </div>
  );
}
