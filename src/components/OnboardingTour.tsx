import { useState, useEffect } from 'react';
import { X, ArrowRight, CheckCircle } from 'lucide-react';

interface OnboardingStep {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const steps: OnboardingStep[] = [
  {
    title: 'Welcome to Queue Management',
    description: 'Manage your queues efficiently with real-time updates, customer notifications, and powerful analytics.',
    icon: <CheckCircle className="w-8 h-8 text-blue-600" />,
  },
  {
    title: 'Create Your First Queue',
    description: 'Start by creating a queue for your business. You can customize the name, capacity, and estimated wait time.',
    icon: <CheckCircle className="w-8 h-8 text-blue-600" />,
  },
  {
    title: 'QR Code Check-In',
    description: 'Generate QR codes for each queue. Customers can scan to join instantly and receive WhatsApp notifications.',
    icon: <CheckCircle className="w-8 h-8 text-blue-600" />,
  },
  {
    title: 'Track Customer History',
    description: 'View returning customers, their visit history, and average wait times to provide personalized service.',
    icon: <CheckCircle className="w-8 h-8 text-blue-600" />,
  },
  {
    title: 'Monitor Analytics',
    description: 'Track performance metrics, peak hours, and customer satisfaction to optimize your operations.',
    icon: <CheckCircle className="w-8 h-8 text-blue-600" />,
  },
];

export default function OnboardingTour({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenOnboarding');
    if (!hasSeenTour) {
      setShow(true);
    }
  }, []);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleComplete = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    setShow(false);
    onComplete();
  };

  if (!show) return null;

  const step = steps[currentStep];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-8">
        <div className="flex justify-between items-start mb-6">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
            {step.icon}
          </div>
          <button
            onClick={handleSkip}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">{step.title}</h2>
          <p className="text-gray-600 dark:text-gray-400">{step.description}</p>
        </div>

        <div className="flex items-center space-x-2 mb-6">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`h-2 flex-1 rounded-full transition-colors ${
                index <= currentStep
                  ? 'bg-blue-600'
                  : 'bg-gray-200 dark:bg-gray-700'
              }`}
            />
          ))}
        </div>

        <div className="flex space-x-3">
          {currentStep > 0 && (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-white font-medium transition-colors"
            >
              Back
            </button>
          )}
          <button
            onClick={handleNext}
            className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
          >
            <span>{currentStep === steps.length - 1 ? 'Get Started' : 'Next'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={handleSkip}
          className="w-full text-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 mt-4"
        >
          Skip Tour
        </button>
      </div>
    </div>
  );
}
