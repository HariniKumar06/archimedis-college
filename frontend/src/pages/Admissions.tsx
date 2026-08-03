import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";

export function Admissions() {
  return (
    <div>
      <PageHeader title="Admissions" />
      <section className="mx-auto max-w-3xl space-y-8 px-6 py-12">
        <div>
          <h2 className="mb-3 text-xl font-semibold text-primary">How to Apply</h2>
          <ol className="list-inside list-decimal space-y-2 text-muted-foreground">
            <li>Fill out the online application form</li>
            <li>Submit required documents (transcripts, ID proof)</li>
            <li>Attend the entrance interview</li>
            <li>Receive your admission decision</li>
          </ol>
        </div>
        <div>
          <h2 className="mb-2 text-xl font-semibold text-primary">Eligibility</h2>
          <p className="leading-relaxed text-muted-foreground">
            Applicants must have completed higher secondary education with a minimum of 50%
            aggregate marks.
          </p>
        </div>
        <div>
          <h2 className="mb-2 text-xl font-semibold text-primary">Register for Admission</h2>
          <p className="leading-relaxed text-muted-foreground">
            Ready to take the next step? Register your details below and our admissions team will
            contact you to schedule your appointment.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/register">Register for Admission</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/contact">Contact Admissions Office</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
