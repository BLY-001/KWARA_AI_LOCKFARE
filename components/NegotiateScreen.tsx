'use client';

import React, { useState, useEffect } from 'react';
import {
  Route,
  VehicleType,
  Condition,
  FareResult,
  DriverResponse,
  CoPilotAdvice,
  driverReply,
  coPilot
} from '../lib/engine';
import DriverCard from './DriverCard';
import ChatBubble from './ChatBubble';
import OfferChips from './OfferChips';
import CustomOfferInput from './CustomOfferInput';
import CoPilotCard from './CoPilotCard';

interface NegotiateScreenProps {
  route: Route;
  vehicle: VehicleType;
  condition: Condition;
  fareResult: FareResult;
  onLockFare: (finalFare: number, savings: number) => void;
  onBack: () => void;
}

type ChatMessage = { speaker: 'Rider' | 'Driver'; message: string };

const MAX_OFFERS = 3;

export default function NegotiateScreen({
  vehicle,
  fareResult,
  onLockFare,
  onBack
}: NegotiateScreenProps) {
  // Negotiation state
  const [offers, setOffers] = useState<number[]>([]);
  const [currentAsk, setCurrentAsk] = useState<number>(fareResult.high);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showLastPrice, setShowLastPrice] = useState<boolean>(false);
  const [coPilotAdvice, setCoPilotAdvice] = useState<CoPilotAdvice | null>(null);

  // Initialise once per fare: the driver opens at the high price
  useEffect(() => {
    setCurrentAsk(fareResult.high);
    setOffers([]);
    setShowLastPrice(false);
    setChatMessages([
      { speaker: 'Driver', message: `My price is ₦${fareResult.high.toLocaleString()}` }
    ]);
    setCoPilotAdvice(coPilot(fareResult, null, fareResult.high));
  }, [fareResult]);

  // Handle rider offer
  const handleOffer = async (offer: number) => {
    const newOffers = [...offers, offer];
    setOffers(newOffers);
    setChatMessages(prev => [
      ...prev,
      { speaker: 'Rider', message: `I offer ₦${offer.toLocaleString()}` }
    ]);

    // Show loading state while the simulated driver "thinks"
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 700));

    // Get driver response (pure code decides the price)
    const response: DriverResponse = driverReply(
      offer,
      fareResult,
      currentAsk,
      newOffers.length
    );
    setCurrentAsk(response.ask);

    let driverMessage = '';
    switch (response.action) {
      case 'accept':
        driverMessage = `I accept your offer of ₦${response.ask.toLocaleString()}`;
        break;
      case 'reject':
        driverMessage = `That's too low. My minimum is ₦${response.ask.toLocaleString()}`;
        break;
      case 'counter':
        driverMessage = `I can do ₦${response.ask.toLocaleString()} for this trip`;
        break;
    }
    setChatMessages(prev => [...prev, { speaker: 'Driver', message: driverMessage }]);

    // Refresh co-pilot advice from the rider's latest offer and the driver's new ask
    setCoPilotAdvice(coPilot(fareResult, offer, response.ask));

    // After the final offer with no deal, show the driver's last price
    if (newOffers.length >= MAX_OFFERS && response.action !== 'accept') {
      setShowLastPrice(true);
    }

    // If the driver accepts, lock the fare
    if (response.action === 'accept') {
      const savings = fareResult.high - response.ask;
      setTimeout(() => onLockFare(response.ask, savings), 500);
    }

    setIsLoading(false);
  };

  // Handle accept last price
  const handleAcceptLastPrice = () => {
    const savings = fareResult.high - currentAsk;
    onLockFare(currentAsk, savings);
  };

  // Handle walk away
  const handleWalkAway = () => {
    onBack();
  };

  // Handle accept current ask
  const handleAcceptCurrentAsk = () => {
    const savings = fareResult.high - currentAsk;
    onLockFare(currentAsk, savings);
  };

  // Handle use AI fair-price suggestion
  const handleUseAISuggestion = () => {
    if (coPilotAdvice) {
      // Ensure the suggested offer doesn't exceed currentAsk and is within guardrails
      const suggestedOffer = Math.min(coPilotAdvice.suggested, currentAsk);
      const validatedOffer = Math.max(
        Math.min(suggestedOffer, fareResult.high),
        fareResult.low
      );
      handleOffer(validatedOffer);
    }
  };

  const inputsDisabled = isLoading || showLastPrice || offers.length >= MAX_OFFERS;

  // Generate offer chips (80%, 95%, 100% of fair), rounded to nearest 50
  const offerChips = [
    fareResult.fair * 0.8,
    fareResult.fair * 0.95,
    fareResult.fair
  ].map(amount => Math.round(amount / 50) * 50);

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={onBack}
        className="text-muted hover:text-ink transition-colors py-3"
      >
        ← Back
      </button>

      {/* Driver Card */}
      <DriverCard vehicle={vehicle} eta={4} />

      {/* Turn Indicator */}
      <div className="text-center py-2">
        <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
          isLoading ? 'bg-warning text-ink' : 
          offers.length % 2 === 0 ? 'bg-accent text-ink' : 'bg-primary text-white'
        }`}>
          {isLoading ? 'Driver thinking...' : 
           offers.length % 2 === 0 ? 'Your turn to offer' : 'Driver\'s turn'}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="space-y-2 mb-6">
        {chatMessages.map((msg, index) => (
          <ChatBubble
            key={index}
            speaker={msg.speaker}
            message={msg.message}
            onMessageUpdate={(newMessage) => {
              setChatMessages(prev =>
                prev.map((m, i) => (i === index ? { ...m, message: newMessage } : m))
              );
            }}
          />
        ))}
        {isLoading && <ChatBubble speaker="Driver" message="" isLoading />}
      </div>

      {/* Offers Left Counter */}
      <div className="text-center text-sm text-muted mb-4">
        Offers left: {Math.max(0, MAX_OFFERS - offers.length)} of {MAX_OFFERS}
      </div>

      {/* Quick Actions */}
      {!isLoading && !showLastPrice && offers.length < MAX_OFFERS && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            onClick={handleAcceptCurrentAsk}
            className="py-3 bg-success text-white rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.98]"
          >
            Accept ₦{currentAsk.toLocaleString()}
          </button>
          <button
            onClick={handleWalkAway}
            className="py-3 bg-danger text-white rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.98]"
          >
            Walk away
          </button>
        </div>
      )}

      {/* Offer Chips */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Quick Offers</h3>
        <OfferChips
          offers={offerChips}
          onSelectOffer={handleOffer}
          disabled={inputsDisabled}
        />
      </div>

      {/* Custom Offer Input */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Custom Offer</h3>
        <CustomOfferInput
          min={Math.max(200, Math.round((fareResult.fair * 0.5) / 50) * 50)}
          max={Math.min(20000, Math.round((fareResult.fair * 1.5) / 50) * 50)}
          onSubmit={handleOffer}
          disabled={inputsDisabled}
        />
      </div>

      {/* Co-Pilot Card */}
      {coPilotAdvice && (
        <div className="space-y-4">
          {/* AI Fair-Price Suggestion Preview */}
          <div className="bg-surface border border-muted rounded-xl p-4">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-sm text-muted">AI fair-price estimate</div>
                <div className="text-lg font-semibold">₦{coPilotAdvice.suggested.toLocaleString()}</div>
              </div>
              <div className="text-xs text-muted">Grounded in engine math</div>
            </div>
          </div>
          
          <CoPilotCard
            suggested={coPilotAdvice.suggested}
            chance={coPilotAdvice.chance}
            tip={coPilotAdvice.tip}
            onSuggest={handleUseAISuggestion}
            disabled={inputsDisabled}
          />
        </div>
      )}

      {/* Last Price / Accept Section */}
      {showLastPrice && (
        <div className="bg-surface border border-muted rounded-xl p-4 mb-6">
          <h3 className="text-lg font-semibold mb-2">Last Price</h3>
          <div className="text-2xl font-bold text-primary mb-4">
            ₦{currentAsk.toLocaleString()}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={handleAcceptLastPrice}
              className="flex-1 py-4 bg-primary text-white rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.98]"
            >
              Accept ₦{currentAsk.toLocaleString()}
            </button>
            <button
              onClick={handleWalkAway}
              className="flex-1 py-4 bg-danger text-white rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.98]"
            >
              Walk away
            </button>
          </div>
        </div>
      )}

      {/* Demo badge */}
      <div className="fixed top-4 right-4 text-xs bg-surface px-2 py-1 rounded-full shadow-sm">
        <span className="text-primary">Price by code</span> | <span className="text-accent">Words by AI</span>
      </div>
    </div>
  );
}

