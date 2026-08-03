import { PageHeader } from "@/components/layout/PageHeader";

export function About() {
  return (
    <div>
      <PageHeader title="About Us" />
      <section className="mx-auto max-w-3xl space-y-8 px-6 py-12">
        <div>
          <h2 className="mb-2 text-xl font-semibold text-primary">Our Story</h2>
          <p className="leading-relaxed text-muted-foreground">
            Archimedis College was founded in 1985 with a mission to provide quality education
            accessible to all. Over the decades, we have grown into a trusted institution known
            for academic excellence and strong industry connections.
          </p>
        </div>
        <div>
          <h2 className="mb-2 text-xl font-semibold text-primary">Our Mission</h2>
          <p className="leading-relaxed text-muted-foreground">
            To empower students with knowledge, skills, and values that prepare them for
            successful careers and responsible citizenship.
          </p>
        </div>
        <div>
          <h2 className="mb-2 text-xl font-semibold text-primary">Our Vision</h2>
          <p className="leading-relaxed text-muted-foreground">
            To be a leading institution recognized for innovation in teaching, research, and
            community engagement.
          </p>
        </div>
      </section>
    </div>
  );
}
