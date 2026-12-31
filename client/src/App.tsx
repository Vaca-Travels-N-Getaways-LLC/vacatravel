import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { usePageSeo } from "@/lib/seo";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import DashboardLayout from "./components/DashboardLayout";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import BookItYourself from "./pages/BookItYourself";
import Home from "./pages/Home";
import MemberDashboard from "./pages/MemberDashboard";
import Policies from "./pages/Policies";

function MemberRoute() {
  return <DashboardLayout><MemberDashboard /></DashboardLayout>;
}

function Router() {
  // make sure to consider if you need authentication for certain routes
  usePageSeo();
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/book-it-yourself"} component={BookItYourself} />
      <Route path={"/member"} component={MemberRoute} />
      <Route path={"/policies"} component={Policies} />
      <Route path={"/privacy-policy"} component={Policies} />
      <Route path={"/subscription-policy"} component={Policies} />
      <Route path={"/cancellation-policy"} component={Policies} />
      <Route path={"/refund-policy"} component={Policies} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
