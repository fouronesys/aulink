import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { Shell } from '@/components/shell';
import { RoleProvider } from '@/lib/app';
import NotFound from '@/pages/not-found';
import Dashboard from '@/pages/dashboard';
import Plan from '@/pages/plan';
import Topics from '@/pages/topics';
import TopicDetail from '@/pages/topic-detail';
import Assignments from '@/pages/assignments';
import AssignmentDetail from '@/pages/assignment-detail';
import Review from '@/pages/review';

const queryClient = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } } });

function Router() {
  return (
    <Shell>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/plan" component={Plan} />
          <Route path="/temas" component={Topics} />
          <Route path="/temas/:id" component={TopicDetail} />
          <Route path="/evaluaciones" component={Assignments} />
          <Route path="/evaluaciones/:id" component={AssignmentDetail} />
          <Route path="/revision" component={Review} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Shell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RoleProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
        </RoleProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
