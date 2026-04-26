import { useState, useEffect } from 'react';
import { FeatureTour } from './FeatureTour';
import { EnhancedOnboardingScreen } from './EnhancedOnboardingScreen';

interface OnboardingManagerProps {
  onComplete: () => void; // Passed down from App.tsx to grant access to the dashboard
}

export function OnboardingManager({ onComplete }: OnboardingManagerProps) {
  // We use local state to track if they are currently viewing the tour
  const [showTour, setShowTour] = useState(true);

  // Optional: Check local storage so they don't see the tour every single time 
  // they skip the setup and reopen the app.
  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenSmartWattsTour');
    if (hasSeenTour) {
      setShowTour(false);
    }
  }, []);

  const handleTourComplete = () => {
    // Mark the tour as seen so it doesn't pop up again on refresh
    localStorage.setItem('hasSeenSmartWattsTour', 'true');
    // Transition to the Enhanced Onboarding data setup
    setShowTour(false);
  };

  if (showTour) {
    return <FeatureTour onTourComplete={handleTourComplete} />;
  }

  // If the tour is skipped or finished, render the data collection screen.
  // The 'onComplete' prop passed here will either trigger after Firebase saves, 
  // OR immediately if they click "Skip and finish later" (delaying the save for next login).
  return <EnhancedOnboardingScreen onComplete={onComplete} />;
}