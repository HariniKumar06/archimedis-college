import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/PageHeader";
import { FlashMessages } from "@/components/layout/FlashMessages";
import { api } from "@/lib/api";
import type { Course } from "@/lib/types";

export function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const location = useLocation();
  const flash = (location.state as { flash?: string } | null)?.flash;

  useEffect(() => {
    api.get<Course[]>("/courses").then(setCourses).catch(() => setCourses([]));
  }, []);

  return (
    <div>
      <PageHeader title="Our Courses" />
      <section className="mx-auto max-w-5xl px-6 py-12">
        {flash && <FlashMessages messages={[flash]} variant="destructive" />}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course) => (
            <Card
              key={course.slug}
              className="flex flex-col justify-between border-border/50 bg-card/30 p-6 backdrop-blur-md transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10"
            >
              <div>
                <h3 className="text-lg font-semibold text-foreground">{course.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">Duration: {course.duration}</p>
                <p className="text-sm text-muted-foreground">Seats Available: {course.seats}</p>
              </div>
              <Button asChild variant="outline" className="mt-4">
                <Link to={`/courses/${course.slug}`}>Learn More</Link>
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
