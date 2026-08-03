import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { Course } from "@/lib/types";

const highlights = [
  { icon: "🎓", stat: "4000+", label: "Students Enrolled" },
  { icon: "📚", stat: "40+", label: "Courses Offered" },
  { icon: "🏆", stat: "95%", label: "Placement Rate" },
];

const features = [
  {
    icon: "👩‍🏫",
    title: "Expert Faculty",
    description:
      "Learn from experienced professors and industry professionals dedicated to your growth.",
  },
  {
    icon: "🏛️",
    title: "Modern Campus",
    description:
      "Well-equipped labs, libraries, and classrooms designed for a productive learning environment.",
  },
  {
    icon: "💼",
    title: "Career Support",
    description:
      "Dedicated placement cell connecting students with internships and job opportunities.",
  },
];

export function Home() {
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    api.get<Course[]>("/courses").then(setCourses).catch(() => setCourses([]));
  }, []);

  return (
    <div>
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="whitespace-nowrap text-base font-semibold text-foreground sm:text-4xl lg:text-5xl">
          Welcome to Archimedis College
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">Shaping Futures Since 1985</p>
        <Button asChild size="lg" className="mt-8">
          <Link to="/admissions">Apply Now</Link>
        </Button>
      </section>

      <section className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-6 pb-16 sm:grid-cols-3">
        {highlights.map((item) => (
          <Card
            key={item.label}
            className="border-border/50 bg-card/30 p-6 text-center backdrop-blur-md"
          >
            <h3 className="text-2xl font-semibold text-primary">
              {item.icon} {item.stat}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">{item.label}</p>
          </Card>
        ))}
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-16">
        <h2 className="mb-8 text-center text-2xl font-semibold text-primary">Popular Courses</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course) => (
            <Card
              key={course.slug}
              className="flex flex-col justify-between border-border/50 bg-card/30 p-6 backdrop-blur-md transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10"
            >
              <div>
                <h3 className="text-lg font-semibold text-foreground">{course.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">Duration: {course.duration}</p>
                <p className="text-sm text-muted-foreground">Seats: {course.seats}</p>
              </div>
              <Button asChild variant="outline" className="mt-4">
                <Link to={`/courses/${course.slug}`}>Learn More</Link>
              </Button>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-20">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-semibold text-primary">Why Choose Archimedis</h2>
          <p className="mt-2 text-muted-foreground">
            Everything you need for a strong academic foundation and career start.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="border-border/50 bg-card/30 p-6 text-center backdrop-blur-md"
            >
              <span className="text-3xl">{feature.icon}</span>
              <h3 className="mt-3 text-lg font-semibold text-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
