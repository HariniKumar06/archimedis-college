import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/layout/PageHeader";
import { FlashMessages } from "@/components/layout/FlashMessages";
import { GlassCheckoutCard } from "@/components/ui/glass-checkout-card-shadcnui";
import { api, ApiError } from "@/lib/api";
import type { Course } from "@/lib/types";

interface RegisterMeta {
  faculties: string[];
  degree_levels: string[];
  states: string[];
  courses: Course[];
  captcha: string;
}

const initialForm = {
  name: "",
  email: "",
  mobile: "",
  otp: "",
  whatsapp: "",
  state: "",
  city: "",
  faculty: "",
  degree: "",
  program: "",
  captcha_input: "",
  consent: false,
};

type Step = "form" | "payment" | "done";

export function Register() {
  const [meta, setMeta] = useState<RegisterMeta | null>(null);
  const [form, setForm] = useState(initialForm);
  const [messages, setMessages] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [refreshingCaptcha, setRefreshingCaptcha] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState<Step>("form");
  const [reference, setReference] = useState<string | null>(null);

  useEffect(() => {
    api.get<RegisterMeta>("/register/meta").then(setMeta);
  }, []);

  function updateField<K extends keyof typeof initialForm>(
    key: K,
    value: (typeof initialForm)[K]
  ) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSendOtp() {
    setSendingOtp(true);
    setMessages([]);
    try {
      const res = await api.post<{ ok: boolean; message: string; captcha: string }>(
        "/register/send-otp",
        { mobile: form.mobile }
      );
      setMeta((m) => (m ? { ...m, captcha: res.captcha } : m));
      setMessages([res.message]);
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleRefreshCaptcha() {
    setRefreshingCaptcha(true);
    try {
      const res = await api.post<{ captcha: string }>("/register/refresh-captcha");
      setMeta((m) => (m ? { ...m, captcha: res.captcha } : m));
    } finally {
      setRefreshingCaptcha(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors([]);
    setMessages([]);
    try {
      const res = await api.post<{ success: boolean; reference: string; message: string }>(
        "/register/submit",
        form
      );
      setReference(res.reference);
      setStep("payment");
    } catch (err) {
      if (err instanceof ApiError && Array.isArray(err.body?.errors)) {
        setErrors(err.body.errors);
        if (err.body.captcha) {
          setMeta((m) => (m ? { ...m, captcha: err.body.captcha } : m));
        }
      } else {
        setErrors(["Something went wrong. Please try again."]);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "payment" && reference) {
    return (
      <div>
        <PageHeader title="Application Fee" />
        <section className="flex justify-center px-6 py-12">
          <GlassCheckoutCard reference={reference} onPaid={() => setStep("done")} />
        </section>
      </div>
    );
  }

  if (step === "done" && reference) {
    return (
      <div>
        <PageHeader title="You're All Set" />
        <section className="mx-auto max-w-xl px-6 py-12 text-center">
          <Card className="border-border/50 bg-card/30 p-8 backdrop-blur-md">
            <p className="text-lg text-foreground">
              🎉 Appointment registered! Your reference number is{" "}
              <span className="font-semibold text-primary">{reference}</span>.
            </p>
            <p className="mt-2 text-muted-foreground">
              Our admissions team will contact you within 2 working days.
            </p>
            <Button asChild className="mt-6">
              <Link to="/">Back to Home</Link>
            </Button>
          </Card>
        </section>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="🎓 Register for Admission" />
      <section className="mx-auto max-w-2xl px-6 py-12">
        {messages.length > 0 && <FlashMessages messages={messages} />}
        {errors.length > 0 && <FlashMessages messages={errors} variant="destructive" />}

        <Card className="border-border/50 bg-card/30 p-6 backdrop-blur-md">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">👤 Full Name *</Label>
              <Input
                id="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                required
                className="border-border/50 bg-background/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">✉️ Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email address"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                required
                className="border-border/50 bg-background/50"
              />
            </div>

            <div className="flex items-end gap-3">
              <div className="flex-1 space-y-2">
                <Label htmlFor="mobile">📞 Mobile Number *</Label>
                <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-background/50 px-3">
                  <span className="text-sm text-muted-foreground">+91</span>
                  <Input
                    id="mobile"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    placeholder="10-digit mobile number"
                    value={form.mobile}
                    onChange={(e) => updateField("mobile", e.target.value)}
                    required
                    className="border-0 bg-transparent px-0 focus-visible:ring-0"
                  />
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleSendOtp}
                disabled={sendingOtp || !form.mobile}
              >
                {sendingOtp ? "Sending…" : "Send OTP"}
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="otp">🔐 Enter OTP *</Label>
              <Input
                id="otp"
                maxLength={4}
                placeholder="4-digit OTP"
                value={form.otp}
                onChange={(e) => updateField("otp", e.target.value)}
                required
                className="border-border/50 bg-background/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="whatsapp">💬 WhatsApp Number (optional)</Label>
              <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-background/50 px-3">
                <span className="text-sm text-muted-foreground">+91</span>
                <Input
                  id="whatsapp"
                  maxLength={10}
                  placeholder="10-digit WhatsApp number"
                  value={form.whatsapp}
                  onChange={(e) => updateField("whatsapp", e.target.value)}
                  className="border-0 bg-transparent px-0 focus-visible:ring-0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>📍 State *</Label>
                <Select value={form.state} onValueChange={(v) => updateField("state", v)}>
                  <SelectTrigger className="w-full border-border/50 bg-background/50">
                    <SelectValue placeholder="Select State" />
                  </SelectTrigger>
                  <SelectContent>
                    {meta?.states.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">🏙️ City *</Label>
                <Input
                  id="city"
                  placeholder="Enter your city"
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  required
                  className="border-border/50 bg-background/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>🏛️ Faculty/College *</Label>
              <Select value={form.faculty} onValueChange={(v) => updateField("faculty", v)}>
                <SelectTrigger className="w-full border-border/50 bg-background/50">
                  <SelectValue placeholder="Select Faculty/College" />
                </SelectTrigger>
                <SelectContent>
                  {meta?.faculties.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>🎓 Degree *</Label>
                <Select value={form.degree} onValueChange={(v) => updateField("degree", v)}>
                  <SelectTrigger className="w-full border-border/50 bg-background/50">
                    <SelectValue placeholder="Select Degree" />
                  </SelectTrigger>
                  <SelectContent>
                    {meta?.degree_levels.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>📘 Program *</Label>
                <Select value={form.program} onValueChange={(v) => updateField("program", v)}>
                  <SelectTrigger className="w-full border-border/50 bg-background/50">
                    <SelectValue placeholder="Select Program" />
                  </SelectTrigger>
                  <SelectContent>
                    {meta?.courses.map((c) => (
                      <SelectItem key={c.name} value={c.name}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-lg border border-dashed border-primary/50 bg-primary/5 px-4 py-2 font-mono text-lg tracking-[0.3em] text-primary">
                {meta?.captcha ?? "······"}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleRefreshCaptcha}
                disabled={refreshingCaptcha}
                title="Refresh captcha"
              >
                <RefreshCw className={refreshingCaptcha ? "animate-spin" : ""} />
              </Button>
              <Input
                placeholder="Enter Captcha"
                value={form.captcha_input}
                onChange={(e) => updateField("captcha_input", e.target.value)}
                required
                className="flex-1 border-border/50 bg-background/50"
              />
            </div>

            <label htmlFor="consent" className="flex items-start gap-3 text-sm text-muted-foreground">
              <Checkbox
                id="consent"
                checked={form.consent}
                onCheckedChange={(checked) => updateField("consent", checked === true)}
                className="mt-0.5"
              />
              <span>
                I authorise Archimedis College &amp; its representatives to contact me with
                updates and notifications via Email/SMS/WhatsApp/Call.
              </span>
            </label>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Submitting…" : "Register Appointment"}
            </Button>
          </form>
        </Card>
      </section>
    </div>
  );
}
