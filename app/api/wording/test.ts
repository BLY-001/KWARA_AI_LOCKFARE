// Test file for verifying the wording API
export async function testWordingAPI() {
  try {
    // Test reason generation
    const reasonResponse = await fetch('/api/wording', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'reason',
        facts: {
          km: 5,
          vehicle: 'Taxi',
          condition: 'Rain',
          low: 1150,
          fair: 1300,
          high: 1500
        }
      })
    });
    
    console.log('Reason test:', await reasonResponse.json());
    
    // Test co-pilot generation
    const copilotResponse = await fetch('/api/wording', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'copilot',
        facts: {
          suggested: 1250,
          chance: 85
        }
      })
    });
    
    console.log('Co-pilot test:', await copilotResponse.json());
    
    // Test driver generation
    const driverResponse = await fetch('/api/wording', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'driver',
        facts: {
          action: 'accept',
          amount: 1300
        }
      })
    });
    
    console.log('Driver test:', await driverResponse.json());
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}