'use client';

import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { HeroSection } from '@/components/HeroSection';
import { HowItWorksSection } from '@/components/HowItWorksSection';
import { TeachersSection } from '@/components/TeachersSection';
import { PlansSection } from '@/components/PlansSection';
import { StudentLeadForm } from '@/components/StudentLeadForm';
import { TeacherLeadForm } from '@/components/TeacherLeadForm';
import { TrialFloatingButton } from '@/components/TrialFloatingButton';
import { TrialBookingModal } from '@/components/TrialBookingModal';
import { Footer } from '@/components/Footer';
import { SHOW_TEACHER_SECTION } from '@/lib/features';
import { useLocalPricing } from '@/hooks/useLocalPricing';

export function LandingPageClient() {
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [trialModalOpen, setTrialModalOpen] = useState(false);
  const { pricing, overrideCurrency, setCurrencyOverride } = useLocalPricing();

  function openTrialFlow() {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setTrialModalOpen(true);
      return;
    }

    const target = document.getElementById('quiero-aprender');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleSelectPlan(planName: string) {
    setSelectedPlan(planName);
    openTrialFlow();
  }

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <Navbar onBookTrial={() => setTrialModalOpen(true)} />
      <main>
        <HeroSection onBookTrial={() => setTrialModalOpen(true)} />
        <HowItWorksSection />
        <TeachersSection />
        <PlansSection
          onSelectPlan={handleSelectPlan}
          pricing={pricing}
          overrideCurrency={overrideCurrency}
          onCurrencyChange={setCurrencyOverride}
        />
        <StudentLeadForm
          selectedPlan={selectedPlan}
          onClearPlan={() => setSelectedPlan('')}
          pricing={pricing}
        />
        {SHOW_TEACHER_SECTION && <TeacherLeadForm />}
      </main>
      <Footer />
      <TrialFloatingButton onClick={() => setTrialModalOpen(true)} />
      <TrialBookingModal
        open={trialModalOpen}
        onClose={() => setTrialModalOpen(false)}
        selectedPlan={selectedPlan}
        onClearPlan={() => setSelectedPlan('')}
        pricing={pricing}
      />
      <MobileBottomNav />
    </div>
  );
}
