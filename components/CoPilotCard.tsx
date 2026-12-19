'use client';

import React, { useState, useEffect } from 'react';

interface CoPilotCardProps {
  suggested: number;
  chance: number;
  tip: string;
  onSuggest: () => void;
  disabled?: boolean;
}

export default function CoPilotCard({ 
  suggested, 
  chance, 
  tip,
  onSuggest,
  disabled = false
}: CoPilotCardProps) {
  const [copilotTip, setCopilotTip] = useState<string>(tip);
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch AI-generated co-pilot tip
  useEffect(() => {
    const fetchCopilotTip = async () => {
      try {
        const response = await fetch('/api/wording', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'copilot',
            facts: {
              suggested,
              chance
            }
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          setCopilotTip(data.text);
        }
      } catch (error) {
        console.error('Failed to fetch AI co-pilot tip:', error);
        // Keep the template tip if AI fails
      } finally {
        setLoading(false);
      }
    };

    fetchCopilotTip();
  }, [suggested, chance]);

  return (
    <div className="bg-surface border border-muted rounded-xl p-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-ink">AI Co-Pilot</h3>
        <span className="text-xs text-muted">Words by AI</span>
      </div>
      
      <div className="mb-3">
        <p className="text-sm text-ink mb-2">
          {loading ? 'Generating advice...' : copilotTip}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold text-accent">
            Suggested: ₦{suggested.toLocaleString()}
          </span>
          <span className="text-sm text-muted">
            ({chance}% chance)
          </span>
        </div>
      </div>
      
      <button
        onClick={onSuggest}
        disabled={disabled}
        className={`w-full py-2 text-sm rounded-lg font-medium ${
          disabled
            ? 'bg-muted text-white cursor-not-allowed'
            : 'bg-accent text-ink hover:bg-opacity-80 active:scale-[0.98]'
        }`}
      >
        Use Suggested Offer
      </button>
    </div>
  );
}