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
import { Footer } from '@/components/Footer';
import { SHOW_TEACHER_SECTION } from '@/lib/features';

export function LandingPageClient() {
  const [selectedPlan, setSelectedPlan] = useState<string>('');

  function handleSelectPlan(planName: string) {
    setSelectedPlan(planName);
    const target = document.getElementById('quiero-aprender');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div className="min-h-screen bg-white pb-24 text-[#111111] md:pb-0">
      <Navbar />
      <main>
        <HeroSection />
        <HowItWorksSection />
        <TeachersSection />
        <PlansSection onSelectPlan={handleSelectPlan} />
        <StudentLeadForm
          selectedPlan={selectedPlan}
          onClearPlan={() => setSelectedPlan('')}
        />
        {SHOW_TEACHER_SECTION && <TeacherLeadForm />}
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
