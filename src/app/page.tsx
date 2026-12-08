import React from "react";
import DownloadSection from "@/components/landing/DownloadSection";
import FAQSection from "@/components/landing/FAQSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import Footer from "@/components/landing/Footer";
import HeroSection from "@/components/landing/HeroSection";
import HowItWorks from "@/components/landing/HowItWorks";
import Navbar from "@/components/landing/Navbar";
import OpenSourceSection from "@/components/landing/OpenSourceSection";
import PrivacySection from "@/components/landing/PrivacySection";

export default function HomePage() {
  return (
    <div className="landing-root min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <FeaturesSection />
        <HowItWorks />
        <PrivacySection />
        <DownloadSection />
        <OpenSourceSection />
        <FAQSection />
      </main>
      <Footer />
    </div>
  );
}
