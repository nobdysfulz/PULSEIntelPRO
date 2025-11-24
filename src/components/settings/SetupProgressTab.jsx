import React, { useContext, useMemo } from 'react';
import { UserContext } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Circle, ArrowRight, Sparkles } from 'lucide-react';
import { getSetupNotifications } from '../onboarding/setupNotifications';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { createPageUrl } from '@/utils';

export default function SetupProgressTab() {
  const { user, onboarding, userAgentSubscription } = useContext(UserContext);
  const navigate = useNavigate();

  const allNotifications = useMemo(() => {
    return getSetupNotifications(user, onboarding, userAgentSubscription);
  }, [user, onboarding, userAgentSubscription]);

  // Calculate total setup progress
  const totalSteps = 7; // Total possible setup steps
  const completedSteps = totalSteps - allNotifications.length;
  const progressPercentage = Math.round((completedSteps / totalSteps) * 100);

  // Group notifications by category
  const coreSteps = allNotifications.filter(n => n.category === 'core');
  const subscriberSteps = allNotifications.filter(n => n.category === 'subscriber');
  const callCenterSteps = allNotifications.filter(n => n.category === 'callcenter');

  const handleStepClick = (actionUrl) => {
    navigate(createPageUrl(actionUrl));
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#1E293B]">Setup Progress</h2>
              <p className="text-sm text-[#64748B]">Complete these steps to unlock all features</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-[#1E293B]">{progressPercentage}%</div>
            <div className="text-xs text-[#64748B]">Complete</div>
          </div>
        </div>

        {/* Progress Bar */}
        <Progress value={progressPercentage} className="h-3" />

        <div className="mt-4 text-center">
          {allNotifications.length === 0 ? (
            <div className="flex items-center justify-center gap-2 text-green-600">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-sm font-medium">All setup steps completed!</span>
            </div>
          ) : (
            <p className="text-sm text-[#64748B]">
              {allNotifications.length} {allNotifications.length === 1 ? 'step' : 'steps'} remaining
            </p>
          )}
        </div>
      </div>

      {/* Core Setup Section */}
      {coreSteps.length > 0 && (
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-6">
          <h3 className="text-base font-semibold text-[#1E293B] mb-4">Core Setup</h3>
          <div className="space-y-3">
            {coreSteps.map((step) => (
              <SetupStepItem key={step.id} step={step} onStepClick={handleStepClick} />
            ))}
          </div>
        </div>
      )}

      {/* Subscriber Features Section */}
      {subscriberSteps.length > 0 && (
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-6">
          <h3 className="text-base font-semibold text-[#1E293B] mb-4">AI Agent Features</h3>
          <div className="space-y-3">
            {subscriberSteps.map((step) => (
              <SetupStepItem key={step.id} step={step} onStepClick={handleStepClick} />
            ))}
          </div>
        </div>
      )}

      {/* Call Center Features Section */}
      {callCenterSteps.length > 0 && (
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-6">
          <h3 className="text-base font-semibold text-[#1E293B] mb-4">Call Center Setup</h3>
          <div className="space-y-3">
            {callCenterSteps.map((step) => (
              <SetupStepItem key={step.id} step={step} onStepClick={handleStepClick} />
            ))}
          </div>
        </div>
      )}

      {/* Completed Steps Summary */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-6">
        <h3 className="text-base font-semibold text-[#1E293B] mb-4">Completed Steps</h3>
        {completedSteps > 0 ? (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle2 className="w-5 h-5" />
            <span className="text-sm font-medium">
              {completedSteps} of {totalSteps} steps completed
            </span>
          </div>
        ) : (
          <p className="text-sm text-[#64748B]">No steps completed yet. Get started above!</p>
        )}
      </div>
    </div>
  );
}

function SetupStepItem({ step, onStepClick }) {
  return (
    <button
      onClick={() => onStepClick(step.actionUrl)}
      className="w-full flex items-center justify-between p-4 border border-[#E2E8F0] rounded-lg hover:border-[#7C3AED] hover:bg-[#7C3AED]/5 transition-all group"
    >
      <div className="flex items-center gap-4 flex-1">
        <div className="flex-shrink-0 w-10 h-10 bg-[#F8FAFC] rounded-full flex items-center justify-center text-xl group-hover:bg-[#7C3AED]/10 transition-colors">
          {step.icon}
        </div>
        <div className="text-left flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-sm font-semibold text-[#1E293B] group-hover:text-[#7C3AED] transition-colors">
              {step.title}
            </h4>
            {step.priority === 'high' && (
              <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded">
                High Priority
              </span>
            )}
          </div>
          <p className="text-xs text-[#64748B]">{step.description}</p>
        </div>
      </div>
      <ArrowRight className="w-5 h-5 text-[#94A3B8] group-hover:text-[#7C3AED] group-hover:translate-x-1 transition-all flex-shrink-0" />
    </button>
  );
}