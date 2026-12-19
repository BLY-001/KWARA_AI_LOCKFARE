'use client';

import React, { useState } from 'react';

interface CustomOfferInputProps {
  initialValue?: number;
  min: number;
  max: number;
  onSubmit: (offer: number) => void;
  disabled?: boolean;
}

export default function CustomOfferInput({ 
  initialValue = 0,
  min,
  max,
  onSubmit,
  disabled = false
}: CustomOfferInputProps) {
  const [offer, setOffer] = useState<number>(initialValue);

  const handleIncrement = () => {
    if (!disabled && offer + 50 <= max) {
      setOffer(prev => prev + 50);
    }
  };

  const handleDecrement = () => {
    if (!disabled && offer - 50 >= min) {
      setOffer(prev => prev - 50);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disabled && offer >= min && offer <= max) {
      onSubmit(offer);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="flex items-center gap-2">
        <div className="flex-1 flex items-center bg-surface border border-muted rounded-full overflow-hidden">
          <button
            type="button"
            onClick={handleDecrement}
            disabled={disabled || offer - 50 < min}
            className="px-4 py-3 text-xl font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-background transition-colors"
          >
            -
          </button>
          
          <div className="flex-1 text-center">
            <input
              type="number"
              value={offer}
              onChange={(e) => setOffer(Number(e.target.value))}
              disabled={disabled}
              min={min}
              max={max}
              className="w-full text-center bg-transparent border-none outline-none py-3 text-lg font-semibold [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          
          <button
            type="button"
            onClick={handleIncrement}
            disabled={disabled || offer + 50 > max}
            className="px-4 py-3 text-xl font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-background transition-colors"
          >
            +
          </button>
        </div>
        
        <button
          type="submit"
          disabled={disabled || offer < min || offer > max}
          className={`px-6 py-3 rounded-full font-semibold whitespace-nowrap ${
            disabled || offer < min || offer > max
              ? 'bg-muted text-white cursor-not-allowed'
              : 'bg-primary text-white hover:bg-opacity-90 active:scale-95'
          }`}
        >
          Offer
        </button>
      </div>
      
      <div className="text-xs text-muted text-center mt-2">
        Range: ₦{min.toLocaleString()} - ₦{max.toLocaleString()}
      </div>
    </form>
  );
}