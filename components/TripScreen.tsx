'use client';

import React from 'react';
import { Route, VehicleType, Condition } from '../lib/engine';

interface TripScreenProps {
  selectedRoute: Route | null;
  selectedVehicle: VehicleType | null;
  selectedCondition: Condition | null;
  onRouteChange: (route: Route | null) => void;
  onVehicleChange: (vehicle: VehicleType | null) => void;
  onConditionChange: (condition: Condition | null) => void;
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
  onRouteChange,
  onVehicleChange,
  onConditionChange,
  onGetFairFare,
  onDemoPreset,
  routes,
  vehicleTypes,
  conditions
}: TripScreenProps) {
  const isFormComplete = selectedRoute && selectedVehicle && selectedCondition;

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