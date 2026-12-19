'use client';

import React from 'react';
import { VehicleType } from '../lib/engine';

interface DriverCardProps {
  vehicle: VehicleType;
  eta: number; // minutes
}

export default function DriverCard({ vehicle, eta }: DriverCardProps) {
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

  const { name, plate } = getDriverInfo();

  return (
    <div className="bg-surface border border-muted rounded-xl p-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">{name}</h3>
        <span className="text-sm text-muted bg-background px-2 py-1 rounded">
          {plate}
        </span>
      </div>
      <div className="flex items-center text-sm text-muted">
        <span>ETA: {eta} min</span>
      </div>
    </div>
  );
}