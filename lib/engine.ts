// Domain types
export type VehicleType = 'Bike' | 'Taxi' | 'Car';
export type Condition = 'Normal' | 'Rush hour' | 'Rain';

export interface Route {
  name: string;
  km: number;
  minutes: number;
}

export interface VehicleRates {
  base: number;
  perKm: number;
  perMin: number;
}

export interface FareResult {
  raw: number;
  fair: number;
  low: number;
  high: number;
  reason: string;
}

export interface DriverResponse {
  action: 'accept' | 'reject' | 'counter';
  ask: number;
  message?: string;
}

export interface CoPilotAdvice {
  suggested: number;
  chance: number;
  tip: string;
  acceptIsFair: boolean;
}

// Domain constants
export const VEHICLE_RATES: Record<VehicleType, VehicleRates> = {
  Bike: { base: 150, perKm: 80, perMin: 5 },
  Taxi: { base: 300, perKm: 120, perMin: 12 },
  Car: { base: 500, perKm: 200, perMin: 20 }
};

export const CONDITION_MULTIPLIERS: Record<Condition, number> = {
  Normal: 1.00,
  'Rush hour': 1.15,
  Rain: 1.20
};

export const SAMPLE_ROUTES: Route[] = [
  { name: 'Tanke to Challenge', km: 5.0, minutes: 15 },
  { name: 'Geri Alimi to Post Office', km: 3.0, minutes: 10 },
  { name: 'Offa Garage to Tanke', km: 4.0, minutes: 13 },
  { name: 'Fate to Sango', km: 6.0, minutes: 18 }
];

// Helper functions
export function round50(x: number): number {
  return Math.floor(x / 50 + 0.5) * 50;
}

// Main functions
export function calcFare(route: Route, vehicle: VehicleType, condition: Condition): FareResult {
  const rates = VEHICLE_RATES[vehicle];
  const multiplier = CONDITION_MULTIPLIERS[condition];
  
  const raw = rates.base + rates.perKm * route.km + rates.perMin * route.minutes;
  const fair = round50(raw * multiplier);
  const low = round50(0.9 * fair);
  const high = round50(1.15 * fair);
  
  // Generate reason string
  let reason: string;
  if (condition === 'Rain') {
    reason = `${route.km} km ${vehicle} trip in rain: +20% demand uplift`;
  } else if (condition === 'Rush hour') {
    reason = `${route.km} km ${vehicle} trip at rush hour: +15% demand uplift`;
  } else {
    reason = `${route.km} km ${vehicle} trip in normal conditions`;
  }
  
  return { raw, fair, low, high, reason };
}

export function validateOffer(offer: number, fair: number): number | string {
  // Check if offer is a finite number
  if (!isFinite(offer)) {
    return 'Enter an amount between ₦' + round50(0.5 * fair) + ' and ₦' + round50(1.5 * fair);
  }
  
  const minOffer = Math.max(200, round50(0.5 * fair));
  const maxOffer = Math.min(20000, round50(1.5 * fair));
  
  if (offer < minOffer || offer > maxOffer) {
    return 'Enter an amount between ₦' + minOffer + ' and ₦' + maxOffer;
  }
  
  // Round to nearest 50 if valid
  return round50(offer);
}

export function driverReply(offer: number, fare: FareResult, currentAsk: number, offerCount: number): DriverResponse {
  // First ask is fare.high
  if (currentAsk === 0) {
    currentAsk = fare.high;
  }
  
  // 1. offer >= currentAsk OR offer >= fair: accept at offer
  if (offer >= currentAsk || offer >= fare.fair) {
    return { action: 'accept', ask: offer };
  }
  
  // 2. offer < 0.70 * fair: reject; ask stays the same
  if (offer < 0.70 * fare.fair) {
    return { action: 'reject', ask: currentAsk };
  }
  
  // 3. offer < 0.90 * fair: counter = round50((fair + currentAsk) / 2)
  if (offer < 0.90 * fare.fair) {
    const counter = round50((fare.fair + currentAsk) / 2);
    return { action: 'counter', ask: counter };
  }
  
  // 4. otherwise (0.90 * fair <= offer < fair): counter = max(round50((offer + currentAsk) / 2), low)
  let counter = round50((offer + currentAsk) / 2);
  counter = Math.max(counter, fare.low);
  
  // 5. counter = min(counter, currentAsk). If counter - offer <= 50, accept at offer instead
  counter = Math.min(counter, currentAsk);
  if (counter - offer <= 50) {
    return { action: 'accept', ask: offer };
  }
  
  // After the rider's 3rd offer with no deal, show the driver's current ask as the "last price"
  if (offerCount >= 3) {
    return { action: 'counter', ask: currentAsk };
  }
  
  return { action: 'counter', ask: counter };
}

export function coPilot(fare: FareResult, lastOffer: number | null, currentAsk: number): CoPilotAdvice {
  // suggested = max(round50(0.95 * fair), (lastOffer or 0) + 50), capped at currentAsk
  const suggestedBase = round50(0.95 * fare.fair);
  const lastOfferPlus50 = (lastOffer || 0) + 50;
  let suggested = Math.max(suggestedBase, lastOfferPlus50);
  suggested = Math.min(suggested, currentAsk);
  
  // acceptIsFair = currentAsk <= high
  const acceptIsFair = currentAsk <= fare.high;
  
  // Chance calculation
  const ratio = suggested / fare.fair;
  let chance: number;
  if (ratio >= 1.00) {
    chance = 95;
  } else if (ratio >= 0.95) {
    chance = 85;
  } else if (ratio >= 0.90) {
    chance = 65;
  } else if (ratio >= 0.80) {
    chance = 35;
  } else if (ratio >= 0.70) {
    chance = 15;
  } else {
    chance = 5;
  }
  
  // Tip generation
  let tip = '';
  if (suggested === currentAsk) {
    tip = 'Accept this offer';
  } else {
    tip = 'This is a good offer to make';
  }
  
  return { suggested, chance, tip, acceptIsFair };
}