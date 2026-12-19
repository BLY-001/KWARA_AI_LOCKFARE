import { describe, it, expect } from 'vitest';
import { 
  round50, 
  calcFare, 
  validateOffer, 
  driverReply, 
  coPilot,
  VEHICLE_RATES,
  CONDITION_MULTIPLIERS,
  SAMPLE_ROUTES
} from '../lib/engine';

describe('LockFare Engine', () => {
  // Test helper function
  const getRouteByName = (name: string) => {
    const route = SAMPLE_ROUTES.find(r => r.name === name);
    if (!route) throw new Error(`Route ${name} not found`);
    return route;
  };

  describe('round50', () => {
    it('should round to the nearest 50', () => {
      expect(round50(100)).toBe(100);
      expect(round50(125)).toBe(150);
      expect(round50(174)).toBe(150);
      expect(round50(175)).toBe(200);
      expect(round50(1234)).toBe(1250);
    });
  });

  describe('calcFare', () => {
    it('should calculate correct fare for Tanke to Challenge, Taxi, Rain: low 1150, fair 1300, high 1500 (raw 1080)', () => {
      const route = getRouteByName('Tanke to Challenge');
      const result = calcFare(route, 'Taxi', 'Rain');
      
      expect(result.raw).toBe(1080);
      expect(result.fair).toBe(1300);
      expect(result.low).toBe(1150);
      expect(result.high).toBe(1500);
      expect(result.reason).toBe('5 km Taxi trip in rain: +20% demand uplift');
    });

    it('should calculate correct fare for same trip, Normal: 1000 / 1100 / 1250', () => {
      const route = getRouteByName('Tanke to Challenge');
      const result = calcFare(route, 'Taxi', 'Normal');
      
      expect(result.fair).toBe(1100);
      expect(result.low).toBe(1000);
      expect(result.high).toBe(1250);
      expect(result.reason).toBe('5 km Taxi trip in normal conditions');
    });

    it('should calculate correct fares for all vehicle types with Normal conditions', () => {
      // Bike fares
      let route = getRouteByName('Tanke to Challenge');
      let result = calcFare(route, 'Bike', 'Normal');
      expect(result.fair).toBe(650);
      
      route = getRouteByName('Geri Alimi to Post Office');
      result = calcFare(route, 'Bike', 'Normal');
      expect(result.fair).toBe(450);
      
      route = getRouteByName('Offa Garage to Tanke');
      result = calcFare(route, 'Bike', 'Normal');
      expect(result.fair).toBe(550);
      
      route = getRouteByName('Fate to Sango');
      result = calcFare(route, 'Bike', 'Normal');
  describe('validateOffer', () => {
    it('should validate offers correctly', () => {
      const fair = 1300;
      
      // Valid offers
      expect(validateOffer(1000, fair)).toBe(1000);
      expect(validateOffer(1250, fair)).toBe(1250);
      expect(validateOffer(1500, fair)).toBe(1500);
      
      // Invalid offers
      expect(validateOffer(0, fair)).toBe('Enter an amount between ₦650 and ₦1950');
      expect(validateOffer(999999, fair)).toBe('Enter an amount between ₦650 and ₦1950');
      expect(validateOffer(196, fair)).toBe('Enter an amount between ₦650 and ₦1950');
      expect(validateOffer(1951, fair)).toBe('Enter an amount between ₦650 and ₦1950');
    });
  });

  describe('driverReply', () => {
    const route = getRouteByName('Tanke to Challenge');
    const fare = calcFare(route, 'Taxi', 'Rain'); // fair: 1300, high: 1500

    it('should accept offers >= currentAsk or >= fair', () => {
      // First offer 1500: accept
      let response = driverReply(1500, fare, fare.high, 1);
      expect(response.action).toBe('accept');
      expect(response.ask).toBe(1500);

      // First offer 1300: accept
      response = driverReply(1300, fare, fare.high, 1);
      expect(response.action).toBe('accept');
      expect(response.ask).toBe(1300);
    });

    it('should reject very low offers', () => {
      // First offer 500 (< 0.70 * 1300 = 910): reject, ask stays 1500
      const response = driverReply(500, fare, fare.high, 1);
      expect(response.action).toBe('reject');
      expect(response.ask).toBe(fare.high);
    });

    it('should counter offers between 0.70 and 0.90 of fair', () => {
      // First offer 1000 (between 910 and 1170): counter = round50((1300 + 1500) / 2) = 1400
      const response = driverReply(1000, fare, fare.high, 1);
      expect(response.action).toBe('counter');
      expect(response.ask).toBe(1400);
    });

    it('should handle offer sequences correctly', () => {
      // Offers 1000, then 1250, then 1300
      let response;

      // First offer 1000: counter 1400
      response = driverReply(1000, fare, fare.high, 1);
      expect(response.action).toBe('counter');
      expect(response.ask).toBe(1400);

      // Second offer 1250: counter 1350
      response = driverReply(1250, fare, 1400, 2);
      expect(response.action).toBe('counter');
      expect(response.ask).toBe(1350);

      // Third offer 1300: accept at 1300
      response = driverReply(1300, fare, 1350, 3);
      expect(response.action).toBe('accept');
      expect(response.ask).toBe(1300);
    });

    it('should handle exhausted offers scenario', () => {
  describe('coPilot', () => {
    const route = getRouteByName('Tanke to Challenge');
    const fare = calcFare(route, 'Taxi', 'Rain'); // fair: 1300, high: 1500

    it('should provide correct advice', () => {
      // No previous offer
      let advice = coPilot(fare, null, 1500);
      expect(advice.suggested).toBe(1250); // round50(0.95 * 1300) = 1250
      expect(advice.chance).toBe(85); // >= 0.95 gives 85
      expect(advice.acceptIsFair).toBe(true); // 1500 <= 1500
      
      // With previous offer
      advice = coPilot(fare, 1000, 1500);
      expect(advice.suggested).toBe(1250); // max(1250, 1050) = 1250
      expect(advice.chance).toBe(85);
      expect(advice.acceptIsFair).toBe(true);
      
      // When suggested equals currentAsk
      advice = coPilot(fare, null, 1250);
      expect(advice.suggested).toBe(1250);
      expect(advice.tip).toBe('Accept this offer');
    });
  });

  describe('Property-based tests', () => {
    it('should ensure counter is always above offer, at most current ask, and at least low', () => {
      // Test with various combinations
      SAMPLE_ROUTES.forEach(route => {
        Object.keys(VEHICLE_RATES).forEach(vehicleType => {
          Object.keys(CONDITION_MULTIPLIERS).forEach(condition => {
            const fare = calcFare(route, vehicleType as any, condition as any);
            
            // Test with a range of offers
            const testOffers = [
              fare.low - 100,
              fare.low,
              fare.fair * 0.8,
              fare.fair * 0.95,
              fare.fair,
              fare.high
            ];
            
            testOffers.forEach(offer => {
              if (offer > 0 && offer < 50000) { // reasonable range
                const response = driverReply(offer, fare, fare.high, 1);
                
                // Only check counter responses
                if (response.action === 'counter') {
                  expect(response.ask).toBeGreaterThanOrEqual(offer);
                  expect(response.ask).toBeLessThanOrEqual(fare.high);
                  expect(response.ask).toBeGreaterThanOrEqual(fare.low);
                }
              }
            });
          });
        });
      });
    });
  });
});
      // Offers 1000, 1000, 1000: counters 1400, 1350, 1350 (last price 1350)
      let response;

      response = driverReply(1000, fare, fare.high, 1);
      expect(response.action).toBe('counter');
      expect(response.ask).toBe(1400);

      response = driverReply(1000, fare, 1400, 2);
      expect(response.action).toBe('counter');
      expect(response.ask).toBe(1350);

      response = driverReply(1000, fare, 1350, 3);
      expect(response.action).toBe('counter');
      expect(response.ask).toBe(1350);
    });
  });
      expect(result.fair).toBe(700);

      // Taxi fares
      route = getRouteByName('Tanke to Challenge');
      result = calcFare(route, 'Taxi', 'Normal');
      expect(result.fair).toBe(1100);
      
      route = getRouteByName('Geri Alimi to Post Office');
      result = calcFare(route, 'Taxi', 'Normal');
      expect(result.fair).toBe(800);
      
      route = getRouteByName('Offa Garage to Tanke');
      result = calcFare(route, 'Taxi', 'Normal');
      expect(result.fair).toBe(950);
      
      route = getRouteByName('Fate to Sango');
      result = calcFare(route, 'Taxi', 'Normal');
      expect(result.fair).toBe(1250);

      // Car fares
      route = getRouteByName('Tanke to Challenge');
      result = calcFare(route, 'Car', 'Normal');
      expect(result.fair).toBe(1800);
      
      route = getRouteByName('Geri Alimi to Post Office');
      result = calcFare(route, 'Car', 'Normal');
      expect(result.fair).toBe(1300);
      
      route = getRouteByName('Offa Garage to Tanke');
      result = calcFare(route, 'Car', 'Normal');
      expect(result.fair).toBe(1550);
      
      route = getRouteByName('Fate to Sango');
      result = calcFare(route, 'Car', 'Normal');
      expect(result.fair).toBe(2050);
    });
  });
});