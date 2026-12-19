'use client';

import { useState, useEffect } from 'react';
import { Route, VehicleType, Condition, calcFare, SAMPLE_ROUTES, VEHICLE_RATES, CONDITION_MULTIPLIERS } from '../lib/engine';
import TripScreen from '../components/TripScreen';
import FairFareScreen from '../components/FairFareScreen';
import NegotiateScreen from '../components/NegotiateScreen';
import FareLockedScreen from '../components/FareLockedScreen';

export default function Home() {
  // Trip state
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType | null>(null);
  const [selectedCondition, setSelectedCondition] = useState<Condition | null>(null);
  const [budget, setBudget] = useState<number | null>(null);
  
  // Fair fare state
  const [fairFareResult, setFairFareResult] = useState<ReturnType<typeof calcFare> | null>(null);
  const [showFairFare, setShowFairFare] = useState(false);
  const [showNegotiate, setShowNegotiate] = useState(false);
  const [showFareLocked, setShowFareLocked] = useState(false);
  
  // Final fare state
  const [finalFare, setFinalFare] = useState<number>(0);
  const [savings, setSavings] = useState<number>(0);
  
  // Reset function
  const resetTrip = () => {
    setSelectedRoute(null);
    setSelectedVehicle(null);
    setSelectedCondition(null);
    setBudget(null);
    setFairFareResult(null);
    setShowFairFare(false);
    setShowNegotiate(false);
    setShowFareLocked(false);
    setFinalFare(0);
    setSavings(0);
  };

  // Handle getting fair fare
  const handleGetFairFare = () => {
    if (selectedRoute && selectedVehicle && selectedCondition) {
      const result = calcFare(selectedRoute, selectedVehicle, selectedCondition);
      setFairFareResult(result);
      setShowFairFare(true);
    }
  };

  // Handle demo preset
  const handleDemoPreset = () => {
    const tankeToChallenge = SAMPLE_ROUTES[0]; // Tanke to Challenge
    setSelectedRoute(tankeToChallenge);
    setSelectedVehicle('Taxi');
    setSelectedCondition('Rain');
    setBudget(null);
  };

  // Handle start negotiating
  const handleStartNegotiating = () => {
    setShowNegotiate(true);
  };

  // Handle lock fare
  const handleLockFare = (lockedFare: number, lockedSavings: number) => {
    setFinalFare(lockedFare);
    setSavings(lockedSavings);
    setShowFareLocked(true);
  };

  // Clear stale state when inputs change
  useEffect(() => {
    if (selectedRoute || selectedVehicle || selectedCondition || budget) {
      setFairFareResult(null);
      setShowFairFare(false);
      setShowNegotiate(false);
      setShowFareLocked(false);
      setFinalFare(0);
      setSavings(0);
    }
  }, [selectedRoute, selectedVehicle, selectedCondition, budget]);

  return (
    <main className="flex-1 container mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-center mb-2">LockFare</h1>
        <div className="text-sm text-center text-muted bg-surface py-2 px-4 rounded-lg">
          Demo with sample data
        </div>
      </div>

      {!showFairFare && !showNegotiate && !showFareLocked ? (
        <TripScreen
          selectedRoute={selectedRoute}
          selectedVehicle={selectedVehicle}
          selectedCondition={selectedCondition}
          budget={budget}
          onRouteChange={(route) => {
            setSelectedRoute(route);
          }}
          onVehicleChange={(vehicle) => {
            setSelectedVehicle(vehicle);
          }}
          onConditionChange={(condition) => {
            setSelectedCondition(condition);
          }}
          onBudgetChange={(newBudget) => {
            setBudget(newBudget);
          }}
          onGetFairFare={handleGetFairFare}
          onDemoPreset={handleDemoPreset}
          routes={SAMPLE_ROUTES}
          vehicleTypes={Object.keys(VEHICLE_RATES) as VehicleType[]}
          conditions={Object.keys(CONDITION_MULTIPLIERS) as Condition[]}
        />
      ) : showFairFare && fairFareResult && !showNegotiate && !showFareLocked ? (
        <FairFareScreen
          fareResult={fairFareResult}
          budget={budget}
          onNavigate={handleStartNegotiating}
          onBack={() => {
            setShowFairFare(false);
          }}
        />
      ) : showNegotiate && selectedRoute && selectedVehicle && selectedCondition && fairFareResult && !showFareLocked ? (
        <NegotiateScreen
          route={selectedRoute}
          vehicle={selectedVehicle}
          condition={selectedCondition}
          fareResult={fairFareResult}
          onLockFare={handleLockFare}
          onBack={() => {
            if (showNegotiate) {
              setShowNegotiate(false);
            } else {
              setShowFairFare(false);
            }
          }}
        />
      ) : showFareLocked && selectedRoute && selectedVehicle && selectedCondition ? (
        <FareLockedScreen
          route={selectedRoute}
          vehicle={selectedVehicle}
          condition={selectedCondition}
          finalFare={finalFare}
          savings={savings}
          onReset={resetTrip}
        />
      ) : null}

      {/* Demo badge */}
      <div className="fixed top-4 right-4 text-xs bg-surface px-2 py-1 rounded-full shadow-sm">
        <span className="text-primary">Price by code</span> | <span className="text-accent">Words by AI</span>
      </div>
    </main>
  );
}