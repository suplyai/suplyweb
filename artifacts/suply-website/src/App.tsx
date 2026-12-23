import React from "react";
import { Switch, Route, Redirect, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ClerkProvider, SignIn, SignUp } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import PresentationPage from "@/pages/presentations/PresentationPage";
import AdminPresentationsPage from "@/pages/presentations/AdminPresentationsPage";
import PilotsPage from "@/pages/admin/PilotsPage";
import OutboundPage from "@/pages/admin/OutboundPage";
import LookupsPage from "@/pages/admin/LookupsPage";
import ClaimsRoiPage from "@/pages/admin/ClaimsRoiPage";
import Home from "@/pages/Home";
import TermsPage from "@/pages/TermsPage";
import PrivacyPage from "@/pages/PrivacyPage";
import CookiePage from "@/pages/CookiePage";
import TrustPage from "@/pages/TrustPage";
import PartnersPage from "@/pages/PartnersPage";
import ScanPage from "@/pages/ScanPage";
import InstallAndroidPage from "@/pages/InstallAndroidPage";
import HubblePage from "@/pages/HubblePage";
import AssessmentPage from "@/pages/assessment/AssessmentPage";
import CalculatorPage from "@/pages/CalculatorPage";
import ColdChainReport2026Page from "@/pages/ColdChainReport2026Page";
import ColdChainReport2027Page from "@/pages/cold-chain-2027/ColdChainReport2027Page";
import FieldGuidePage from "@/pages/field-guide/FieldGuidePage";
import FieldGuideArticlePage from "@/pages/field-guide/FieldGuideArticlePage";
import FaqPage from "@/pages/FaqPage";
import SustainabilityPage from "@/pages/SustainabilityPage";
import HowItWorksPage from "@/pages/how-it-works/HowItWorksPage";
import CarriersPage from "@/pages/CarriersPage";
import StayConnectedPage from "@/pages/StayConnectedPage";
import ComparisonPage from "@/pages/ComparisonPage";
import OutcomesPage from "@/pages/OutcomesPage";
import DevicesPage from "@/pages/DevicesPage";
import ElNinoPage from "@/pages/el-nino/ElNinoPage";
import { CollectiveIntelligencePage } from "@/pages/collective-intelligence/CollectiveIntelligencePage";
import { LangProvider } from "@/i18n/LangContext";
import { LangSwitch } from "@/components/LangSwitch";
import { ScrollProgress } from "@/components/ScrollProgress";
import { AfterHydration } from "@/components/AfterHydration";
import { EngageWidget } from "@/components/EngageWidget";
import EchoPilotPage from "@/pages/EchoPilotPage";
import { RouteHead } from "@/seo/RouteHead";

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#0a0a0a",
    colorForeground: "#0a0a0a",
    colorMutedForeground: "#5f5f5f",
    colorDanger: "#dc2626",
    colorBackground: "#ffffff",
    colorInput: "#ffffff",
    colorInputForeground: "#0a0a0a",
    colorNeutral: "#d4d4d4",
    fontFamily: "Inter, sans-serif",
    borderRadius: "12px",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-[18px] w-[440px] max-w-full overflow-hidden shadow-2xl",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "font-sans font-semibold text-suply-black",
    headerSubtitle: "font-sans text-suply-black/60",
    formFieldLabel: "font-sans text-suply-black/70",
    footerActionLink: "font-sans text-suply-black underline underline-offset-4",
    footerActionText: "font-sans text-suply-black/55",
    dividerText: "font-sans text-suply-black/45",
    formButtonPrimary: "bg-suply-black hover:bg-suply-black/85 text-suply-white",
    formFieldInput: "border-suply-black/15 focus:border-suply-black",
    dividerLine: "bg-suply-black/10",
    alert: "font-sans",
  },
};

function SignInPage() {
  return (
    <div className="suply-legacy min-h-[100dvh] bg-suply-black px-5 py-10 flex items-center justify-center">
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
      />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="suply-legacy min-h-[100dvh] bg-suply-black px-5 py-10 flex items-center justify-center">
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={`${basePath}/sign-in`}
      />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/sign-in/*?" component={SignInPage} />
      <Route path="/sign-up/*?" component={SignUpPage} />
      <Route path="/assessment" component={AssessmentPage} />
      <Route path="/calculator" component={CalculatorPage} />
      <Route path="/field-guide" component={FieldGuidePage} />
      <Route path="/field-guide/:slug">{(params) => <FieldGuideArticlePage slug={params.slug} />}</Route>
      <Route path="/cold-chain-2027" component={ColdChainReport2027Page} />
      <Route path="/cold-chain-2026" component={ColdChainReport2026Page} />
      <Route path="/faq">
        <FaqPage lang="en" />
      </Route>
      <Route path="/sustainability" component={SustainabilityPage} />
      <Route path="/how-it-works" component={HowItWorksPage} />
      <Route path="/es/how-it-works">
        <LangProvider lang="es">
          <HowItWorksPage />
        </LangProvider>
      </Route>
      <Route path="/es/faq">
        <FaqPage lang="es" />
      </Route>
      <Route path="/connectivity" component={HubblePage} />
      <Route path="/carriers" component={CarriersPage} />
      <Route path="/scan" component={ScanPage} />
      <Route path="/install/android" component={InstallAndroidPage} />
      {/* The app support page was retired; old links (app store listings) land on the home page. */}
      <Route path="/echo-support">
        <Redirect to="/" replace />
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
      <Route path="/partners" component={PartnersPage} />
      <Route path="/trust" component={TrustPage} />
      <Route path="/terms" component={TermsPage} />
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/cookies" component={CookiePage} />
      <Route path="/pilot/10"><EchoPilotPage deviceCount={10} /></Route>
      <Route path="/pilot/5"><EchoPilotPage deviceCount={5} /></Route>
      <Route path="/pilot/2"><EchoPilotPage deviceCount={2} /></Route>
      <Route path="/es/pilot/10"><EchoPilotPage deviceCount={10} lang="es" /></Route>
      <Route path="/es/pilot/5"><EchoPilotPage deviceCount={5} lang="es" /></Route>
      <Route path="/es/pilot/2"><EchoPilotPage deviceCount={2} lang="es" /></Route>
      <Route path="/admin/presentations">
        <div className="suply-legacy">
          <AdminPresentationsPage />
        </div>
      </Route>
      <Route path="/admin/pilots">
        <div className="suply-legacy">
          <PilotsPage />
        </div>
      </Route>
      <Route path="/admin/outbound">
        <div className="suply-legacy">
          <OutboundPage />
        </div>
      </Route>
      <Route path="/admin/lookups">
        <div className="suply-legacy">
          <LookupsPage />
        </div>
      </Route>
      <Route path="/admin/claims">
        <div className="suply-legacy">
          <ClaimsRoiPage />
        </div>
      </Route>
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
      <Route path="/:slug">
        {(params) => <PresentationPage slug={params.slug} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Suply team access",
            subtitle: "Sign in to the protected operations area",
          },
        },
        signUp: {
          start: {
            title: "Create your Suply team account",
            subtitle: "Use your approved work email address",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AfterHydration>
            <ScrollProgress />
          </AfterHydration>
          <RouteHead />
          <Router />
          <AfterHydration>
            <LangSwitch />
            <EngageWidget />
            <Toaster />
          </AfterHydration>
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

export default function RootApp() {
  return (
    <WouterRouter base={basePath}>
      <App />
    </WouterRouter>
  );
}
