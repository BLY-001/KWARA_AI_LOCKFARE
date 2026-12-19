'use client';

import React, { useState, useEffect } from 'react';
import { FareResult } from '../lib/engine';

interface FairFareScreenProps {
  fareResult: FareResult;
  budget: number | null;
  onNavigate: () => void;
  onBack: () => void;
}

export default function FairFareScreen({
  fareResult,
  budget,
  onNavigate,
  onBack
}: FairFareScreenProps) {
  const [reasonText, setReasonText] = useState<string>(fareResult.reason);
  const [loading, setLoading] = useState<boolean>(true);

  // Calculate percentage positions for the markers
  const fairPercentage = ((fareResult.fair - fareResult.low) / (fareResult.high - fareResult.low)) * 100;
  
  // Determine budget fit
  const getBudgetFit = (): string => {
    if (!budget) return '';
    
    if (budget < fareResult.low) {
      return 'Below fair range — tight budget';
    } else if (budget >= fareResult.low && budget <= fareResult.fair) {
      return 'Within fair range — good target';
    } else if (budget > fareResult.fair && budget <= fareResult.high) {
      return 'Above fair — room to negotiate down';
    } else {
      return 'Comfortably above fair range';
    }
  };

  const budgetFit = getBudgetFit();

  // Fetch AI-generated reason
  useEffect(() => {
    const fetchReason = async () => {
      try {
        const response = await fetch('/api/wording', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'reason',
            facts: {
              km: parseFloat(fareResult.reason.split(' ')[0]),
              vehicle: fareResult.reason.split(' ')[2],
              condition: fareResult.reason.includes('rain') ? 'Rain' : 
                        fareResult.reason.includes('rush hour') ? 'Rush hour' : 'Normal',
              low: fareResult.low,
              fair: fareResult.fair,
              high: fareResult.high
            }
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          setReasonText(data.text);
        }
      } catch (error) {
        console.error('Failed to fetch AI reason:', error);
        // Keep the template reason if AI fails
      } finally {
        setLoading(false);
      }
    };

    fetchReason();
  }, [fareResult]);

  return (
    <div className="space-y-8">
      {/* Back button */}
      <button
        onClick={onBack}
        className="text-muted hover:text-ink transition-colors"
      >
        ← Back
      </button>

      {/* Fair Fare Display */}
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-2">Fair Price</h2>
        <div className="text-4xl font-bold text-primary mb-6">
          ₦{fareResult.fair.toLocaleString()}
        </div>
        
        {/* Price Range Bar */}
        <div className="mb-8">
          <div className="relative h-4 bg-muted rounded-full mb-2">
            <div 
              className="absolute inset-y-0 left-0 bg-accent rounded-full"
              style={{ width: `${((fareResult.high - fareResult.low) / fareResult.high) * 100}%` }}
            ></div>
            <div 
              className="absolute top-1/2 w-6 h-6 bg-primary rounded-full transform -translate-y-1/2 border-4 border-white shadow"
              style={{ left: `${fairPercentage}%` }}
            ></div>
            {/* Budget marker if budget exists */}
            {budget && (
              <div 
                className="absolute top-1/2 w-4 h-4 bg-green-500 rounded-full transform -translate-y-1/2 border-2 border-white shadow"
                style={{ 
                  left: `${Math.min(100, Math.max(0, ((budget - fareResult.low) / (fareResult.high - fareResult.low)) * 100))}%` 
                }}
              ></div>
            )}
          </div>
          <div className="flex justify-between text-sm text-muted">
            <span>₦{fareResult.low.toLocaleString()}</span>
            <span>₦{fareResult.high.toLocaleString()}</span>
          </div>
        </div>

        {/* Budget Fit Badge */}
        {budget && budgetFit && (
          <div className="mb-6">
            <div className="inline-block px-3 py-1 bg-surface border border-muted rounded-full text-sm">
              {budgetFit}
            </div>
          </div>
        )}

        {/* Reason */}
        <div className="bg-surface p-4 rounded-xl border border-muted mb-8">
          <p className="text-lg">
            {loading ? 'Generating reason...' : reasonText}
          </p>
          <div className="text-xs text-muted mt-2">
            {loading ? 'Words by AI' : 'Words by AI'}
          </div>
        </div>

        {/* Start Negotiating Button */}
        <button
          onClick={onNavigate}
          className="w-full py-4 bg-primary text-white rounded-xl font-semibold text-lg hover:bg-opacity-90 transition-all"
        >
          Start negotiating
        </button>
      </div>
    </div>
  );
}