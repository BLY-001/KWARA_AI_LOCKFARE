'use client';

import React from 'react';
import { Route, VehicleType, Condition } from '../lib/engine';

interface FareLockedScreenProps {
  route: Route;
  vehicle: VehicleType;
  condition: Condition;
  finalFare: number;
  savings: number;
  onReset: () => void;
}

export default function FareLockedScreen({ 
  route, 
  vehicle, 
  condition, 
  finalFare, 
  savings,
  onReset
}: FareLockedScreenProps) {
  // Generate sample driver name and plate based on vehicle type
  const getDriverInfo = () => {
    switch (vehicle) {
      case 'Bike':
        return { name: 'Sample Driver (Bike)', plate: 'DEMO 101' };
      case 'Taxi':
        return { name: 'Sample Driver (Taxi)', plate: 'DEMO 202' };
      case 'Car':
        return { name: 'Sample Driver (Car)', plate: 'DEMO 303' };
      default:
        return { name: 'Sample Driver', plate: 'DEMO 000' };
    }
  };

  // Generate random 4-digit code
  const generateCode = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const { name, plate } = getDriverInfo();
  const code = generateCode();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-semibold mb-2">Ride Locked</h1>
        <div className="text-sm text-center text-muted bg-surface py-2 px-4 rounded-lg">
          Demo with sample data
        </div>
      </div>

      {/* Fare Card */}
      <div className="bg-surface border border-muted rounded-xl p-6 text-center">
        <div className="mb-2">
          <span className="text-sm text-muted">Final Fare</span>
        </div>
        <div className="text-4xl font-bold text-primary mb-6">
          ₦{finalFare.toLocaleString()}
        </div>

        {/* Route Info */}
        <div className="mb-6 text-left">
          <div className="flex justify-between py-2 border-b border-muted">
            <span className="text-muted">Route</span>
            <span className="font-medium">{route.name}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-muted">
            <span className="text-muted">Vehicle</span>
            <span className="font-medium">{vehicle}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-muted">
            <span className="text-muted">Driver</span>
            <span className="font-medium">{name}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-muted">
            <span className="text-muted">Plate</span>
            <span className="font-medium">{plate}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-muted">
            <span className="text-muted">ETA</span>
            <span className="font-medium">4 min</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-muted">Code</span>
            <span className="font-mono font-bold text-lg">{code}</span>
          </div>
        </div>

        {/* Savings */}
        <div className="bg-primary bg-opacity-10 rounded-lg p-4 mb-6">
          <div className="text-primary font-semibold">
            You saved ₦{savings.toLocaleString()}!
          </div>
        </div>

        {/* Instructions */}
        <div className="text-sm text-muted mb-6">
          Show this code to your driver. Your ride is confirmed.
        </div>

        {/* Start New Trip Button */}
        <button
          onClick={onReset}
          className="w-full py-4 bg-primary text-white rounded-xl font-semibold text-lg hover:bg-opacity-90 transition-all"
        >
          Start new trip
        </button>
      </div>

      {/* Demo badge */}
      <div className="fixed top-4 right-4 text-xs bg-surface px-2 py-1 rounded-full shadow-sm">
        <span className="text-primary">Price by code</span> | <span className="text-accent">Words by AI</span>
      </div>
    </div>
  );
}