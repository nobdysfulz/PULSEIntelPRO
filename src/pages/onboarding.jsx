import React, { useState, useContext, useEffect } from 'react';
import { UserContext } from '../components/context/UserContext';
import { UserOnboarding, UserMarketConfig, UserPreferences } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { X, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import MarketConfigForm from '../components/market/MarketConfigForm';
import ProfileSetup from '../components/onboarding/modules/core/ProfileSetup';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function OnboardingPage() {
  const { user, refreshUserData, onboarding } = useContext(UserContext);
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    coachingStyle: 'balanced',
    activityMode: 'get_moving'
  });

  // Parse URL parameters to determine initial step
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const stepParam = params.get('step');
    
    if (stepParam) {
      const stepMap = {
        'profile': 1,
        'market': 2,
        'coaching': 3,
        'preferences': 3,
        'activity': 4
      };
      
      const stepNumber = stepMap[stepParam];
      if (stepNumber) {
        setCurrentStep(stepNumber);
      }
    }
  }, []);

  const steps = [
    {
      id: 'profile',
      title: 'Profile Information',
      description: 'Tell us about yourself',
      component: (
        <ProfileSetup 
          onComplete={async () => {
            try {
              const currentOnboardings = await UserOnboarding.filter({ userId: user.id });
              if (currentOnboardings.length > 0) {
                await UserOnboarding.update(currentOnboardings[0].id, {
                  profileCompleted: true,
                  profileCompletionDate: new Date().toISOString()
                });
              } else {
                await UserOnboarding.create({
                  userId: user.id,
                  profileCompleted: true,
                  profileCompletionDate: new Date().toISOString()
                });
              }
              toast.success('Profile setup complete');
              await refreshUserData();
              handleNext();
            } catch (error) {
              console.error('Error marking profile setup complete:', error);
              toast.error('Failed to mark profile setup as complete');
            }
          }}
        />
      )
    },
    {
      id: 'market',
      title: 'Define Your Market Area',
      description: 'Help us understand your primary territory so we can provide hyper-local market intelligence.',
      component: (
        <div className="space-y-6">
          <MarketConfigForm
            userId={user?.id}
            onSaveComplete={async () => {
              try {
                const currentOnboardings = await UserOnboarding.filter({ userId: user.id });
                if (currentOnboardings.length > 0) {
                  await UserOnboarding.update(currentOnboardings[0].id, {
                    marketSetupCompleted: true,
                    marketCompletionDate: new Date().toISOString()
                  });
                } else {
                  await UserOnboarding.create({
                    userId: user.id,
                    marketSetupCompleted: true,
                    marketCompletionDate: new Date().toISOString(),
                    preferencesCompleted: false
                  });
                }
                toast.success('Market setup complete!');
                await refreshUserData();
                handleNext();
              } catch (error) {
                console.error('Error marking market setup complete:', error);
                toast.error('Failed to mark market setup as complete.');
              }
            }}
          />
        </div>
      )
    },
    {
      id: 'coaching',
      title: 'Coaching Style',
      description: 'How would you like PULSE to coach you?',
      component: (
        <div className="space-y-4">
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-[#F8FAFC] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-[#7C3AED]" />
            </div>
            <h3 className="text-xl font-semibold text-[#1E293B] mb-2">Coaching Style</h3>
            <p className="text-sm text-[#475569]">How would you like PULSE to coach you?</p>
          </div>

          <div className="space-y-3">
            {[
              { value: 'supportive', label: 'Supportive', desc: 'Gentle encouragement and positive reinforcement' },
              { value: 'balanced', label: 'Balanced', desc: 'Mix of support and accountability' },
              { value: 'direct', label: 'Direct', desc: 'Straightforward feedback and challenges' }
            ].map((style) => (
              <button
                key={style.value}
                onClick={() => setFormData({ ...formData, coachingStyle: style.value })}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                  formData.coachingStyle === style.value
                    ? 'border-[#7C3AED] bg-[#F8FAFC]'
                    : 'border-[#E2E8F0] hover:border-[#7C3AED]/50'
                }`}
              >
                <div className="font-medium text-[#1E293B]">{style.label}</div>
                <div className="text-sm text-[#475569] mt-1">{style.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )
    },
    {
      id: 'activity',
      title: 'Activity Level',
      description: 'How many daily tasks would you like?',
      component: (
        <div className="space-y-4">
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-[#F8FAFC] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-[#7C3AED]" />
            </div>
            <h3 className="text-xl font-semibold text-[#1E293B] mb-2">Activity Level</h3>
            <p className="text-sm text-[#475569]">How many daily tasks would you like?</p>
          </div>

          <div className="space-y-3">
            {[
              { value: 'get_moving', label: 'Get Moving', desc: '3-5 tasks per day' },
              { value: 'building_momentum', label: 'Building Momentum', desc: '5-7 tasks per day' },
              { value: 'do_the_most', label: 'Do The Most', desc: '7-10 tasks per day' },
              { value: 'tried_it_all', label: 'Tried It All', desc: '10+ tasks per day' }
            ].map((mode) => (
              <button
                key={mode.value}
                onClick={() => setFormData({ ...formData, activityMode: mode.value })}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                  formData.activityMode === mode.value
                    ? 'border-[#7C3AED] bg-[#F8FAFC]'
                    : 'border-[#E2E8F0] hover:border-[#7C3AED]/50'
                }`}
              >
                <div className="font-medium text-[#1E293B]">{mode.label}</div>
                <div className="text-sm text-[#475569] mt-1">{mode.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )
    }
  ];

  const totalSteps = steps.length;

  const handleNext = async () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      await handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      // Save preferences
      const preferences = await UserPreferences.filter({ userId: user.id });
      if (preferences.length > 0) {
        await UserPreferences.update(preferences[0].id, {
          coachingStyle: formData.coachingStyle,
          activityMode: formData.activityMode
        });
      } else {
        await UserPreferences.create({
          userId: user.id,
          coachingStyle: formData.coachingStyle,
          activityMode: formData.activityMode
        });
      }

      // Update onboarding status
      const onboardings = await UserOnboarding.filter({ userId: user.id });
      if (onboardings.length > 0) {
        await UserOnboarding.update(onboardings[0].id, {
          preferencesCompleted: true,
          preferencesCompletionDate: new Date().toISOString(),
          onboardingCompleted: true,
          onboardingCompletionDate: new Date().toISOString()
        });
      } else {
        await UserOnboarding.create({
          userId: user.id,
          preferencesCompleted: true,
          preferencesCompletionDate: new Date().toISOString(),
          onboardingCompleted: true,
          onboardingCompletionDate: new Date().toISOString(),
          marketSetupCompleted: false
        });
      }

      toast.success('Onboarding completed!');
      await refreshUserData();
      navigate(createPageUrl('Dashboard'));
    } catch (error) {
      console.error('Error completing onboarding:', error);
      toast.error('Failed to complete onboarding.');
    } finally {
      setSaving(false);
    }
  };

  const currentStepData = steps[currentStep - 1];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <title>Getting Started - PULSE Intelligence</title>
      <meta name="description" content="Complete your PULSE Intelligence setup to unlock all features and personalized insights." />
      
      <Card className="max-w-2xl w-full bg-white border border-[#E2E8F0]">
        <div className="flex items-center justify-between p-6 border-b border-[#E2E8F0]">
          <div>
            <h2 className="text-2xl font-bold text-[#1E293B]">Welcome to PULSE Intelligence</h2>
            <p className="text-sm text-[#475569] mt-1">Let's get you set up in a few quick steps</p>
          </div>
          <button onClick={() => navigate(createPageUrl('Dashboard'))} className="text-[#475569] hover:text-[#1E293B]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Indicator */}
        <div className="p-6 border-b border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-[#475569]">Step {currentStep} of {totalSteps}</span>
            <span className="text-sm font-medium text-[#7C3AED]">{Math.round((currentStep / totalSteps) * 100)}%</span>
          </div>
          <div className="w-full bg-[#E2E8F0] rounded-full h-2">
            <div
              className="bg-[#7C3AED] h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        <CardContent className="p-6">
          {currentStepData && currentStepData.component}
        </CardContent>

        <div className="flex items-center justify-between p-6 border-t border-[#E2E8F0]">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1 || saving}
          >
            Back
          </Button>
          <Button
            onClick={handleNext}
            disabled={saving}
          >
            {currentStep === totalSteps ? (saving ? 'Saving...' : 'Complete Setup') : 'Next'}
          </Button>
        </div>
      </Card>
    </div>
  );
}