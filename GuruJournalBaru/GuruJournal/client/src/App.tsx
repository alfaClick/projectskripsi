import { Switch, Route } from 'wouter';
import { AuthProvider } from '@/lib/auth';
import { Toaster } from '@/components/ui/toaster';
import LoginPage from '@/pages/LoginPage';
import AdminDashboard from '@/pages/AdminDashboard';
import GuruDashboard from '@/pages/GuruDashboard';
import KelasDetailPage from '@/pages/KelasDetailPage';
import KepsekDashboard from '@/pages/KepsekDashboard';

function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/guru" component={GuruDashboard} />
      <Route path="/guru/kelas/:kelas" component={KelasDetailPage} />
      <Route path="/kepsek" component={KepsekDashboard} />
      <Route component={LoginPage} />
    </Switch>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster />
      <Router />
    </AuthProvider>
  );
}
