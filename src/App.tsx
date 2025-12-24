import { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import LandingPage from './components/LandingPage';
import DashboardLayout from './components/Dashboard/DashboardLayout';
import Overview from './components/Dashboard/Overview';
import QueueManagement from './components/Dashboard/QueueManagement';
import QueueDetail from './components/Dashboard/QueueDetail';
import Analytics from './components/Dashboard/Analytics';
import Settings from './components/Dashboard/Settings';
import CustomerHistory from './components/Dashboard/CustomerHistory';
import StaffManagement from './components/Dashboard/StaffManagement';
import PublicQueueDisplay from './components/PublicQueueDisplay';
import OnboardingTour from './components/OnboardingTour';

type View = 'overview' | 'queues' | 'analytics' | 'settings' | 'customers' | 'staff';

function App() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<View>('overview');
  const [selectedQueueId, setSelectedQueueId] = useState<string | null>(null);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    const path = window.location.pathname;
    const queueMatch = path.match(/^\/queue\/([a-z0-9-]+)$/);

    if (queueMatch) {
      const slug = queueMatch[1];
      window.history.replaceState({}, '', `/queue/${slug}`);
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const path = window.location.pathname;
  const queueMatch = path.match(/^\/queue\/([a-z0-9-]+)$/);

  if (queueMatch) {
    return <PublicQueueDisplay slug={queueMatch[1]} />;
  }

  if (!user) {
    return <LandingPage />;
  }

  const handleSelectQueue = (queueId: string) => {
    setSelectedQueueId(queueId);
  };

  const handleBackToQueues = () => {
    setSelectedQueueId(null);
  };

  const renderContent = () => {
    if (selectedQueueId) {
      return <QueueDetail queueId={selectedQueueId} onBack={handleBackToQueues} />;
    }

    switch (currentView) {
      case 'overview':
        return (
          <Overview
            onCreateQueue={() => setCurrentView('queues')}
            onSelectQueue={handleSelectQueue}
            onBusinessIdLoad={setBusinessId}
          />
        );
      case 'queues':
        return <QueueManagement onSelectQueue={handleSelectQueue} />;
      case 'analytics':
        return <Analytics />;
      case 'customers':
        return businessId ? <CustomerHistory businessId={businessId} /> : null;
      case 'staff':
        return businessId ? <StaffManagement businessId={businessId} /> : null;
      case 'settings':
        return <Settings />;
      default:
        return null;
    }
  };

  return (
    <>
      <DashboardLayout currentView={currentView} onViewChange={setCurrentView}>
        {renderContent()}
      </DashboardLayout>
      {showOnboarding && <OnboardingTour onComplete={() => setShowOnboarding(false)} />}
    </>
  );
}

export default App;
