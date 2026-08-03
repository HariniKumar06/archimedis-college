export function PageHeader({ title }: { title: string }) {
  return (
    <section className="border-b border-border/50 bg-card/20 py-12 text-center backdrop-blur-sm">
      <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
    </section>
  );
}
