import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

const Landing = lazy(() => import("./pages/Landing"));
const RegionExperience = lazy(() => import("./pages/RegionExperience"));
const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div
    className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background"
    role="status"
    aria-live="polite"
  >
    <div
      className="h-10 w-10 rounded-full border-2 border-primary/20 border-t-primary motion-safe:animate-spin"
      aria-hidden="true"
    />

    <p className="text-sm tracking-widest text-muted-foreground">
      LOADING ECOSYSTEM
    </p>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />

      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route
              path="/region/:regionId"
              element={<RegionExperience />}
            />
            <Route path="/simulator" element={<Index />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;