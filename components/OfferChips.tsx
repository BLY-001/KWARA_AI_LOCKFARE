'use client';

import React from 'react';

interface OfferChipsProps {
  offers: number[];
  onSelectOffer: (offer: number) => void;
  disabled?: boolean;
}

export default function OfferChips({ 
  offers, 
  onSelectOffer,
  disabled = false
}: OfferChipsProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {offers.map((offer, index) => (
        <button
          key={index}
          onClick={() => onSelectOffer(offer)}
          disabled={disabled}
          className={`px-4 py-2 rounded-full font-medium transition-all ${
            disabled
              ? 'bg-muted text-white cursor-not-allowed'
              : 'bg-accent text-ink hover:bg-opacity-80 active:scale-95'
          }`}
        >
          ₦{offer.toLocaleString()}
        </button>
      ))}
    </div>
  );
}