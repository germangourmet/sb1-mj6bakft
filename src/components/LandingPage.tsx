import { useState } from 'react';
import { ArrowRight, Users, Clock, BarChart3, Smartphone, Shield, Globe } from 'lucide-react';
import SignIn from './Auth/SignIn';
import SignUp from './Auth/SignUp';

export default function LandingPage() {
  const [showSignIn, setShowSignIn] = useState(true);

  const features = [
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Role-based access control for your entire organization.',
    },
    {
      icon: Clock,
      title: 'Real-Time Tracking',
      description: 'Live queue positions and accurate wait time estimates.',
    },
    {
      icon: Smartphone,
      title: 'WhatsApp Notifications',
      description: 'Instant alerts when customers are next in line.',
    },
    {
      icon: BarChart3,
      title: 'Performance Analytics',
      description: 'Data-driven insights to optimize operations.',
    },
    {
      icon: Shield,
      title: 'Enterprise Security',
      description: 'SOC 2 compliant with end-to-end encryption.',
    },
    {
      icon: Globe,
      title: 'Multi-Location Support',
      description: 'Manage queues across all your locations.',
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-lg border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-slate-900 dark:bg-white rounded-lg flex items-center justify-center">
                <span className="text-white dark:text-slate-900 font-bold text-lg">Q</span>
              </div>
              <span className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">Waitlist</span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">Pricing</a>
              <a href="#enterprise" className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">Enterprise</a>
            </nav>
          </div>
        </div>
      </header>

      <main className="pt-16">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-950" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-100 via-transparent to-transparent dark:from-slate-800/20" />

          <div className="relative max-w-7xl mx-auto px-6 lg:px-8 pt-24 pb-20 lg:pt-32 lg:pb-28">
            <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mb-8">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Now serving 10,000+ businesses</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white tracking-tight leading-[1.1] mb-6">
                  Queue management,{' '}
                  <span className="text-slate-500 dark:text-slate-400">simplified.</span>
                </h1>

                <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed mb-10">
                  The modern platform for managing customer flow. Reduce wait times, improve satisfaction, and scale your operations with intelligent queue management.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button className="btn-primary h-12 px-6 text-base">
                    Start free trial
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button className="btn-secondary h-12 px-6 text-base">
                    View demo
                  </button>
                </div>

                <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-8">
                    <div>
                      <p className="text-3xl font-bold text-slate-900 dark:text-white">2M+</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Customers served</p>
                    </div>
                    <div className="w-px h-12 bg-slate-200 dark:bg-slate-800" />
                    <div>
                      <p className="text-3xl font-bold text-slate-900 dark:text-white">40%</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Reduced wait time</p>
                    </div>
                    <div className="w-px h-12 bg-slate-200 dark:bg-slate-800" />
                    <div>
                      <p className="text-3xl font-bold text-slate-900 dark:text-white">4.9</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Customer rating</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:justify-self-end w-full max-w-md">
                <div className="card-elevated p-8">
                  {showSignIn ? (
                    <SignIn onToggle={() => setShowSignIn(false)} />
                  ) : (
                    <SignUp onToggle={() => setShowSignIn(true)} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-24 bg-slate-50 dark:bg-slate-900/50">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-4">
                Everything you need to manage queues
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-400">
                Built for businesses of all sizes, from single locations to enterprise deployments.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={index}
                    className="card p-6 hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300"
                  >
                    <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-5">
                      <Icon className="w-6 h-6 text-slate-700 dark:text-slate-300" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-24 bg-slate-900 dark:bg-slate-950">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-3xl font-bold text-white tracking-tight mb-6">
                  QR code check-in for frictionless customer experience
                </h2>
                <p className="text-lg text-slate-400 leading-relaxed mb-8">
                  Customers scan a QR code, enter their phone number, and receive WhatsApp notifications when it's their turn. No app download required.
                </p>
                <ul className="space-y-4">
                  {[
                    'Instant self-service registration',
                    'Real-time position updates via WhatsApp',
                    'Customizable notification messages',
                    'Analytics on customer behavior',
                  ].map((item, index) => (
                    <li key={index} className="flex items-center gap-3 text-slate-300">
                      <div className="w-5 h-5 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative">
                <div className="aspect-square bg-slate-800 rounded-2xl overflow-hidden flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="w-48 h-48 bg-white rounded-xl mx-auto mb-6 flex items-center justify-center">
                      <div className="grid grid-cols-5 gap-1">
                        {Array.from({ length: 25 }).map((_, i) => (
                          <div key={i} className={`w-6 h-6 rounded-sm ${Math.random() > 0.3 ? 'bg-slate-900' : 'bg-white'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-lg font-semibold text-white mb-2">Scan to Join Queue</p>
                    <p className="text-sm text-slate-400">Your Coffee Shop</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-24">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-4">
              Ready to transform your customer experience?
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">
              Join thousands of businesses using Waitlist to manage their queues.
            </p>
            <button className="btn-primary h-12 px-8 text-base">
              Get started for free
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-900 dark:bg-white rounded-lg flex items-center justify-center">
                <span className="text-white dark:text-slate-900 font-bold">Q</span>
              </div>
              <span className="font-semibold text-slate-900 dark:text-white">Waitlist</span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              2024 Waitlist. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
