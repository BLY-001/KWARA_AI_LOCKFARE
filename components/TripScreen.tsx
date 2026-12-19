'use client';

import React, { useState } from 'react';
import { Route, VehicleType, Condition, round50 } from '../lib/engine';

interface TripScreenProps {
  selectedRoute: Route | null;
  selectedVehicle: VehicleType | null;
  selectedCondition: Condition | null;
  budget: number | null;
  onRouteChange: (route: Route | null) => void;
  onVehicleChange: (vehicle: VehicleType | null) => void;
  onConditionChange: (condition: Condition | null) => void;
  onBudgetChange: (budget: number | null) => void;
  onGetFairFare: () => void;
  onDemoPreset: () => void;
  routes: Route[];
  vehicleTypes: VehicleType[];
  conditions: Condition[];
}

export default function TripScreen({
  selectedRoute,
  selectedVehicle,
  selectedCondition,
  budget,
  onRouteChange,
  onVehicleChange,
  onConditionChange,
  onBudgetChange,
  onGetFairFare,
  onDemoPreset,
  routes,
  vehicleTypes,
  conditions
}: TripScreenProps) {
  const [budgetDraft, setBudgetDraft] = useState<string>('');
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const isFormComplete = selectedRoute && selectedVehicle && selectedCondition;

  const handleBudgetChange = (value: string) => {
    setBudgetDraft(value);
    setBudgetError(null);
    
    // Allow empty input
    if (value === '') {
      onBudgetChange(null);
      return;
    }
    
    // Remove non-numeric characters
    const numericValue = value.replace(/[^0-9]/g, '');
    
    // Convert to number
    const numValue = numericValue ? parseInt(numericValue, 10) : null;
    
    if (numValue === null) {
      onBudgetChange(null);
      return;
    }
    
    // Store the draft value but don't validate range until blur/submit
    onBudgetChange(numValue);
  };

  const handleBudgetBlur = () => {
    if (budgetDraft === '') {
      setBudgetError(null);
      return;
    }
    
    const numericValue = budgetDraft.replace(/[^0-9]/g, '');
    const numValue = numericValue ? parseInt(numericValue, 10) : null;
    
    if (numValue !== null) {
      // Validate range on blur
      if (numValue < 200 || numValue > 50000) {
        setBudgetError('Budget should be between ₦200 and ₦50,000');
      } else {
        // Apply round50 normalization
        const rounded = round50(numValue);
        onBudgetChange(rounded);
        setBudgetDraft(rounded.toString());
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Demo Preset Button */}
      <div className="text-center">
        <button
          onClick={onDemoPreset}
          className="text-sm text-primary underline hover:text-opacity-70 transition-opacity"
        >
          Demo preset
        </button>
      </div>

      {/* Route Selection */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Select Route</h2>
        <select
          value={selectedRoute?.name || ''}
          onChange={(e) => {
            const route = routes.find(r => r.name === e.target.value) || null;
            onRouteChange(route);
          }}
          className="w-full p-4 border border-muted rounded-xl bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Choose a route</option>
          {routes.map((route) => (
            <option key={route.name} value={route.name}>
              {route.name} ({route.km} km, {route.minutes} min)
            </option>
          ))}
        </select>
      </div>

      {/* Vehicle Selection */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Vehicle Type</h2>
        <div className="grid grid-cols-3 gap-3">
          {vehicleTypes.map((vehicle) => (
            <button
              key={vehicle}
              onClick={() => onVehicleChange(vehicle === selectedVehicle ? null : vehicle)}
              className={`py-4 px-2 rounded-xl border-2 transition-all ${
                selectedVehicle === vehicle
                  ? 'border-primary bg-primary bg-opacity-10'
                  : 'border-muted hover:border-primary'
              }`}
            >
              <div className="font-medium">{vehicle}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Condition Selection */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Condition</h2>
        <div className="grid grid-cols-3 gap-3">
          {conditions.map((condition) => (
            <button
              key={condition}
              onClick={() => onConditionChange(condition === selectedCondition ? null : condition)}
              className={`py-4 px-2 rounded-xl border-2 transition-all ${
                selectedCondition === condition
                  ? 'border-primary bg-primary bg-opacity-10'
                  : 'border-muted hover:border-primary'
              }`}
            >
              <div className="font-medium">{condition}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Budget Input */}
      <div>
        <h2 className="text-xl font-semibold mb-2">Budget / Max Price (₦, optional)</h2>
        <p className="text-sm text-muted mb-3">
          Private preference for coaching (not a hard lock or real payment)
        </p>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={budgetDraft || budget?.toString() || ''}
          onChange={(e) => handleBudgetChange(e.target.value)}
          onBlur={handleBudgetBlur}
          placeholder="Enter maximum amount"
          className="w-full p-4 border border-muted rounded-xl bg-surface focus:outline-none focus:ring-2 focus:ring-primary min-h-[48px]"
        />
        {budgetError && (
          <p className="text-sm text-danger mt-2">{budgetError}</p>
        )}
      </div>

      {/* Get Fair Fare Button */}
      <button
        onClick={onGetFairFare}
        disabled={!isFormComplete}
        className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${
          isFormComplete
            ? 'bg-primary text-white hover:bg-opacity-90'
            : 'bg-muted text-white cursor-not-allowed'
        }`}
      >
        Get fair fare
      </button>
    </div>
  );
}