import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import NotFound from '@/pages/not-found';

import Home from '@/pages/Home';
import AIAssistant from '@/pages/AIAssistant';
import SchemesFinder from '@/pages/SchemesFinder';
import DocumentChecklist from '@/pages/DocumentChecklist';
import ComplaintRegistration from '@/pages/ComplaintRegistration';
import ComplaintTracking from '@/pages/ComplaintTracking';
import About from '@/pages/About';
import { LanguageProvider } from '@/lib/language-context';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/ai-assistant" component={AIAssistant} />
      <Route path="/schemes" component={SchemesFinder} />
      <Route path="/documents" component={DocumentChecklist} />
      <Route path="/complaints" component={ComplaintRegistration} />
      <Route path="/track" component={ComplaintTracking} />
      <Route path="/about" component={About} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
