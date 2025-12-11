import { AnomalyDashboard } from "@/components/anomaly-dashboard";
import { AnomalyEyeLogo } from "@/components/icons";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center space-x-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2">
            <AnomalyEyeLogo className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">AnomalyEye</span>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <AnomalyDashboard />
      </main>
      <footer className="py-6 md:px-8 md:py-0">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built by an expert AI engineer.
          </p>
        </div>
      </footer>
    </div>
  );
}
