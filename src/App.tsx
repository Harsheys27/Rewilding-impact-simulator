import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import "@/styles/cinematic.css";
import "@/styles/interaction-polish.css";
import { InteractionPolish } from "@/components/motion/InteractionPolish";

const Landing = lazy(() => import("./pages/Landing"));
const RegionExperience = lazy(() => import("./pages/RegionExperience"));
const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div
    className="cinematic-loader"
    role="status"
    aria-live="polite"
  >
    <div className="loader-orbit" aria-hidden="true">
      <div className="loader-ring" />
      <div className="loader-ring" />
      <div className="loader-ring" />
      <div className="loader-core" />
    </div>

    <div className="text-center space-y-3">
      <p className="font-data text-xs tracking-[0.24em] text-primary">
        REWILDING
      </p>

      <p className="font-editorial text-2xl">
        Preparing your environment.
      </p>

      <p className="text-xs text-muted-foreground">
        Loading application module
      </p>
    </div>
  </div>
);

const RouteContent = () => {
  const { pathname } = useLocation();
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes key={pathname}>
            <Route
              path="/"
              element={
                <div className="route-enter">
                  <Landing />
                </div>
              }
            />
            <Route
              path="/region/:regionId"
              element={
                <div className="route-enter">
                  <RegionExperience />
                </div>
              }
            />
            <Route
              path="/simulator"
              element={
                <div className="route-enter">
                  <Index />
                </div>
              }
            />
            <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <InteractionPolish />
        <RouteContent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
