import { renderToString } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import type { HelmetServerState } from "react-helmet-async";
import { Router } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AfterHydration } from "@/components/AfterHydration";
import { Switch, Route } from "wouter";
import { LangProvider } from "@/i18n/LangContext";
import Home from "@/pages/Home";
import TermsPage from "@/pages/TermsPage";
import PrivacyPage from "@/pages/PrivacyPage";
import CookiePage from "@/pages/CookiePage";
import TrustPage from "@/pages/TrustPage";
import PartnersPage from "@/pages/PartnersPage";
import HubblePage from "@/pages/HubblePage";
import ScanPage from "@/pages/ScanPage";
import InstallAndroidPage from "@/pages/InstallAndroidPage";
import AssessmentPage from "@/pages/assessment/AssessmentPage";
import CarriersPage from "@/pages/CarriersPage";
import CalculatorPage from "@/pages/CalculatorPage";
import ColdChainReport2026Page from "@/pages/ColdChainReport2026Page";
import ColdChainReport2027Page from "@/pages/cold-chain-2027/ColdChainReport2027Page";
import FieldGuidePage from "@/pages/field-guide/FieldGuidePage";
import FieldGuideArticlePage from "@/pages/field-guide/FieldGuideArticlePage";
import FaqPage from "@/pages/FaqPage";
import SustainabilityPage from "@/pages/SustainabilityPage";
import HowItWorksPage from "@/pages/how-it-works/HowItWorksPage";
import StayConnectedPage from "@/pages/StayConnectedPage";
import ComparisonPage from "@/pages/ComparisonPage";
import OutcomesPage from "@/pages/OutcomesPage";
import DevicesPage from "@/pages/DevicesPage";
import ElNinoPage from "@/pages/el-nino/ElNinoPage";
import { CollectiveIntelligencePage } from "@/pages/collective-intelligence/CollectiveIntelligencePage";
import EchoPilotPage from "@/pages/EchoPilotPage";

function SSRRouter() {
  return (
    <Switch>
      <Route path="/pilot/10"><EchoPilotPage deviceCount={10} /></Route>
      <Route path="/pilot/5"><EchoPilotPage deviceCount={5} /></Route>
      <Route path="/pilot/2"><EchoPilotPage deviceCount={2} /></Route>
      <Route path="/es/pilot/10"><EchoPilotPage deviceCount={10} lang="es" /></Route>
      <Route path="/es/pilot/5"><EchoPilotPage deviceCount={5} lang="es" /></Route>
      <Route path="/es/pilot/2"><EchoPilotPage deviceCount={2} lang="es" /></Route>
      <Route path="/assessment" component={AssessmentPage} />
      <Route path="/calculator" component={CalculatorPage} />
      <Route path="/field-guide" component={FieldGuidePage} />
      <Route path="/field-guide/:slug">{(params) => <FieldGuideArticlePage slug={params.slug} />}</Route>
      <Route path="/cold-chain-2027" component={ColdChainReport2027Page} />
      <Route path="/cold-chain-2026" component={ColdChainReport2026Page} />
      <Route path="/faq">
        <FaqPage lang="en" />
      </Route>
      <Route path="/es/faq">
        <FaqPage lang="es" />
      </Route>
      <Route path="/sustainability" component={SustainabilityPage} />
      <Route path="/how-it-works" component={HowItWorksPage} />
      <Route path="/es/how-it-works">
        <LangProvider lang="es">
          <HowItWorksPage />
        </LangProvider>
      </Route>
      <Route path="/stay-connected">
        <StayConnectedPage lang="en" />
      </Route>
      <Route path="/es/stay-connected">
        <StayConnectedPage lang="es" />
      </Route>
      <Route path="/outcomes">
        <OutcomesPage lang="en" />
      </Route>
      <Route path="/es/outcomes">
        <OutcomesPage lang="es" />
      </Route>
      <Route path="/devices">
        <DevicesPage lang="en" />
      </Route>
      <Route path="/es/devices">
        <DevicesPage lang="es" />
      </Route>
      <Route path="/el-nino">
        <ElNinoPage lang="en" />
      </Route>
      <Route path="/es/el-nino">
        <ElNinoPage lang="es" />
      </Route>
      <Route path="/collective-intelligence">
        <CollectiveIntelligencePage lang="en" />
      </Route>
      <Route path="/es/collective-intelligence">
        <CollectiveIntelligencePage lang="es" />
      </Route>
      <Route path="/data-loggers-vs-cold-chain-intelligence">
        <ComparisonPage lang="en" />
      </Route>
      <Route path="/es/data-loggers-vs-cold-chain-intelligence">
        <ComparisonPage lang="es" />
      </Route>
      <Route path="/connectivity" component={HubblePage} />
      <Route path="/carriers" component={CarriersPage} />
      <Route path="/terms" component={TermsPage} />
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/cookies" component={CookiePage} />
      <Route path="/trust" component={TrustPage} />
      <Route path="/partners" component={PartnersPage} />
      <Route path="/scan" component={ScanPage} />
      <Route path="/install/android" component={InstallAndroidPage} />
      <Route path="/es">
        <LangProvider lang="es">
          <Home />
        </LangProvider>
      </Route>
      <Route path="/">
        <LangProvider lang="en">
          <Home />
        </LangProvider>
      </Route>
    </Switch>
  );
}

export function render(url: string): { html: string; helmet: HelmetServerState | null } {
  const ctx: { helmet?: HelmetServerState | null } = {};
  const qc = new QueryClient();

  const html = renderToString(
    <HelmetProvider context={ctx}>
      <QueryClientProvider client={qc}>
        <TooltipProvider>
          {/* Mirrors App.tsx: the scroll bar, language prompt, chat and toasts
              appear only after hydration, but their slots keep the tree's shape. */}
          <AfterHydration />
          <Router hook={() => [url, () => {}]}>
            <SSRRouter />
          </Router>
          <AfterHydration />
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );

  return { html, helmet: ctx.helmet ?? null };
}
