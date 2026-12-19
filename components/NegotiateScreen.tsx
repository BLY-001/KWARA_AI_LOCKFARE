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

export default function NegotiateScreen({ 
  route, 
  vehicle, 
  condition, 
  fareResult,
  onLockFare,
  onBack
}: NegotiateScreenProps) {
  // Negotiation state
  const [offers, setOffers] = useState<number[]>([]);
  const [currentAsk, setCurrentAsk] = useState<number>(fareResult.high);
  const [chatMessages, setChatMessages] = useState<Array<{speaker: 'Rider' | 'Driver', message: string}>>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showLastPrice, setShowLastPrice] = useState<boolean>(false);
  const [coPilotAdvice, setCoPilotAdvice] = useState<CoPilotAdvice | null>(null);
  
  // Initialize with driver's first ask
  useEffect(() => {
    setChatMessages([
      { speaker: 'Driver', message: `My price is ₦${currentAsk.toLocaleString()}` }
    ]);
    
    // Get initial co-pilot advice
    const advice = coPilot(fareResult, null, currentAsk);
    setCoPilotAdvice(advice);
  }, [currentAsk, fareResult]);

  // Handle rider offer
  const handleOffer = async (offer: number) => {
    // Add rider's offer to chat
    const newOffers = [...offers, offer];
    setOffers(newOffers);
    
    // Add to chat messages
    setChatMessages(prev => [...prev, { speaker: 'Rider', message: `I offer ₦${offer.toLocaleString()}` }]);
    
    // Show loading state
    setIsLoading(true);
    
    // Simulate driver thinking (700ms delay)
    await new Promise(resolve => setTimeout(resolve, 700));
    
    // Get driver response
    const response: DriverResponse = driverReply(
      offer, 
      fareResult, 
      currentAsk, 
      newOffers.length
    );
    
    // Update current ask
    setCurrentAsk(response.ask);
    
    // Add driver response to chat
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
    
    // Get new co-pilot advice
    const advice = coPilot(fareResult, response, currentAsk);
    setCoPilotAdvice(advice);
    
    // Hide loading state
    setIsLoading(false);
  };

  // Handle accept last price
  const handleAcceptLastPrice = () => {
    const savings = fareResult.high - currentAsk;
    onLockFare(currentAsk, savings);
  };

  // Handle walk away
  const handleWalkAway = () => {
    onBack(); // Just go back to fair fare screen
  };

  // Generate offer chips (80%, 95%, 100% of fair)
  const offerChips = [
    Math.round(fareResult.fair * 0.8),
    Math.round(fareResult.fair * 0.95),
    fareResult.fair
  ].map(amount => Math.round(amount / 50) * 50); // Round to nearest 50

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={onBack}
        className="text-muted hover:text-ink transition-colors"
      >
        ← Back
      </button>

      {/* Driver Card */}
      <DriverCard vehicle={vehicle} eta={4} />

      {/* Chat Messages */}
      <div className="space-y-2 mb-6">
        {chatMessages.map((msg, index) => (
          <ChatBubble 
            key={index}
            speaker={msg.speaker as 'Rider' | 'Driver'} 
            message={msg.message} 
            onMessageUpdate={(newMessage) => {
              // Update the message in chatMessages
              setChatMessages(prev => prev.map((m, i) => 
                i === index ? { ...m, message: newMessage } : m
              ));
            }}
          />
        ))}
        {isLoading && <ChatBubble speaker="Driver" message="" isLoading />}
      </div>

      {/* Offers Left Counter */}
      <div className="text-center text-sm text-muted mb-4">
        Offers left: {3 - offers.length} of 3
      </div>

      {/* Offer Chips */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Quick Offers</h3>
        <OfferChips 
          offers={offerChips}
          onSelectOffer={handleOffer}
          disabled={isLoading || showLastPrice || offers.length >= 3}
        />
      </div>

      {/* Custom Offer Input */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Custom Offer</h3>
        <CustomOfferInput
          min={Math.max(200, Math.round(fareResult.fair * 0.5 / 50) * 50)}
          max={Math.min(20000, Math.round(fareResult.fair * 1.5 / 50) * 50)}
          onSubmit={handleOffer}
          disabled={isLoading || showLastPrice || offers.length >= 3}
        />
      </div>

      {/* Co-Pilot Card */}
      {coPilotAdvice && (
        <CoPilotCard
          suggested={coPilotAdvice.suggested}
          chance={coPilotAdvice.chance}
          tip={coPilotAdvice.tip}
          onSuggest={() => handleOffer(coPilotAdvice.suggested)}
          disabled={isLoading || showLastPrice || offers.length >= 3}
        />
      )}

      {/* Last Price / Accept Section */}
      {showLastPrice && (
        <div className="bg-surface border border-muted rounded-xl p-4 mb-6">
          <h3 className="text-lg font-semibold mb-2">Last Price</h3>
          <div className="text-2xl font-bold text-primary mb-4">
            ₦{currentAsk.toLocaleString()}
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAcceptLastPrice}
              className="flex-1 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.98]"
            >
              Accept ₦{currentAsk.toLocaleString()}
            </button>
            <button
              onClick={handleWalkAway}
              className="flex-1 py-3 bg-danger text-white rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.98]"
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
    





    setChatMessages(prev => [...prev, { speaker: 'Driver', message: driverMessage }]);
    
    // Update co-pilot advice
    const advice = coPilot(fareResult, offer, response.ask);
    setCoPilotAdvice(advice);
    
    // Hide loading state
    setIsLoading(false);
    
    // Check if we should show last price (after 3 offers)
    if (newOffers.length >= 3 && response.action !== 'accept') {
      setShowLastPrice(true);
    }
    
    // If driver accepts, lock the fare
    if (response.action === 'accept') {
      const savings = fareResult.high - response.ask;
      setTimeout(() => onLockFare(response.ask, savings), 500);
    }
  }

  // Handle accept last price
  };

  // Handle accept last price
  const handleAcceptLastPrice = () => {
    const savings = fareResult.high - currentAsk;
    onLockFare(currentAsk, savings);
  };

  // Handle walk away
  const handleWalkAway = () => {
    onBack(); // Just go back to fair fare screen
  };

  // Generate offer chips (80%, 95%, 100% of fair)
  const offerChips = [
    Math.round(fareResult.fair * 0.8),
    Math.round(fareResult.fair * 0.95),
    fareResult.fair
  ].map(amount => Math.round(amount / 50) * 50); // Round to nearest 50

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

      {/* Chat Messages */}
      <div className="space-y-2 mb-6">
        {chatMessages.map((msg, index) => (
          <ChatBubble 
            key={index}
            speaker={msg.speaker as 'Rider' | 'Driver'} 
            message={msg.message} 
            onMessageUpdate={(newMessage) => {
              // Update the message in chatMessages
              setChatMessages(prev => prev.map((m, i) => 
                i === index ? { ...m, message: newMessage } : m
              ));
            }}
          />
        ))}
        {isLoading && <ChatBubble speaker="Driver" message="" isLoading />}
      </div>

      {/* Offers Left Counter */}
      <div className="text-center text-sm text-muted mb-4">
        Offers left: {3 - offers.length} of 3
      </div>

      {/* Offer Chips */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Quick Offers</h3>
        <OfferChips 
          offers={offerChips}
          onSelectOffer={handleOffer}
          disabled={isLoading || showLastPrice || offers.length >= 3}
        />
      </div>

      {/* Custom Offer Input */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Custom Offer</h3>
        <CustomOfferInput
          min={Math.max(200, Math.round(fareResult.fair * 0.5 / 50) * 50)}
          max={Math.min(20000, Math.round(fareResult.fair * 1.5 / 50) * 50)}
          onSubmit={handleOffer}
          disabled={isLoading || showLastPrice || offers.length >= 3}
        />
      </div>

      {/* Co-Pilot Card */}
      {coPilotAdvice && (
        <CoPilotCard
          suggested={coPilotAdvice.suggested}
          chance={coPilotAdvice.chance}
          tip={coPilotAdvice.tip}
          onSuggest={() => handleOffer(coPilotAdvice.suggested)}
          disabled={isLoading || showLastPrice || offers.length >= 3}
        />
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