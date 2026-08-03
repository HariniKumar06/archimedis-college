import { Outlet } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export function AppShell() {
  return (
    <div className="flex min-h-screen flex-col text-foreground">
      <div className="app-grid-background" aria-hidden="true" />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
