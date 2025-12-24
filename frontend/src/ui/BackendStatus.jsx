import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function BackendStatus() {
  const [status, setStatus] = useState('checking'); // checking, enabled, disabled
  const [showBanner, setShowBanner] = useState(true);

  useEffect(() => {
    checkBackendStatus();
  }, []);

  const checkBackendStatus = async () => {
    try {
      // Try to call a simple backend function
      const result = await base44.functions.call('rewardSystem', {
        action: 'check_milestones',
        userId: 'test',
      });
      
      setStatus('enabled');
      setShowBanner(false);
    } catch (error) {
      // Backend functions not enabled
      setStatus('disabled');
    }
  };

  if (!showBanner || status === 'enabled') return null;

  if (status === 'checking') {
    return (
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
        <div className="bg-white rounded-full px-4 py-2 shadow-lg border border-stone-200 flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-stone-400" />
          <span className="text-sm text-stone-600">Checking backend status...</span>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-lg"
    >
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-lg">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-medium text-amber-900 mb-1">Backend Functions Not Enabled</h3>
            <p className="text-sm text-amber-700 mb-3">
              Enable backend functions for automation, rewards, and AI features!
            </p>
            <div className="flex gap-2">
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setShowBanner(false)}
                className="border-amber-300 text-amber-700"
              >
                Dismiss
              </Button>
              <Button 
                size="sm"
                className="bg-amber-600 hover:bg-amber-700 text-white"
                onClick={() => window.open('https://docs.base44.com/backend-functions', '_blank')}
              >
                Learn How
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}