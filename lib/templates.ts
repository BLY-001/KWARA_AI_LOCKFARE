// Templates for fallback messaging when AI is unavailable

export const FARE_REASON_TEMPLATES = {
  rain: '{km} km {vehicle} trip in rain: +20% demand uplift',
  rushHour: '{km} km {vehicle} trip at rush hour: +15% demand uplift',
  normal: '{km} km {vehicle} trip in normal conditions'
};

export const DRIVER_MESSAGE_TEMPLATES = {
  accept: 'I accept your offer of ₦{amount}',
  reject: 'That\'s too low. My minimum is ₦{amount}',
  counter: 'I can do ₦{amount} for this trip'
};

export const COPILOT_TIP_TEMPLATES = {
  goodOffer: 'This is a good offer to make',
  acceptOffer: 'Accept this offer',
  lowChance: 'This offer might be too low'
};