import { Alert, AlertDescription } from "@/components/ui/alert";

export function FlashMessages({
  messages,
  variant = "default",
}: {
  messages: string[];
  variant?: "default" | "destructive";
}) {
  if (messages.length === 0) return null;

  return (
    <div className="mx-auto mb-6 flex max-w-3xl flex-col gap-2 px-6">
      {messages.map((message, i) => (
        <Alert key={i} variant={variant}>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ))}
    </div>
  );
}
