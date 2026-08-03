import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/layout/PageHeader";
import { FlashMessages } from "@/components/layout/FlashMessages";
import { api, ApiError } from "@/lib/api";

export function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [flash, setFlash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.post<{ success: boolean; message: string }>("/contact", {
        name,
        email,
        message,
      });
      setFlash(res.message);
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader title="Contact Us" />
      <section className="mx-auto max-w-xl space-y-6 px-6 py-12">
        {flash && <FlashMessages messages={[flash]} />}
        {error && <FlashMessages messages={[error]} variant="destructive" />}

        <Card className="border-border/50 bg-card/30 p-6 backdrop-blur-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="border-border/50 bg-background/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="border-border/50 bg-background/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                className="border-border/50 bg-background/50"
              />
            </div>
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Sending…" : "Send Message"}
            </Button>
          </form>
        </Card>

        <div className="space-y-1 text-center text-sm text-muted-foreground">
          <p>📍 123 College Road, Chennai, Tamil Nadu</p>
          <p>📞 +91 98765 43210</p>
          <p>✉️ info@archimediscollege.edu</p>
        </div>
      </section>
    </div>
  );
}
