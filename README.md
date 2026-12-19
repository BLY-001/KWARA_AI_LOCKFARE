# LockFare — AI-Powered Pre-Boarding Ride Negotiation

LockFare is a mobile-first web app where riders in Ilorin, Nigeria agree on a fair fare with drivers BEFORE leaving home. The AI explains fair prices and coaches rider offers. A simulated driver negotiates by fixed rules. Both sides lock the fare, pickup, and a code. All data is sample data.

## Features

- **Fair Pricing**: Transparent fare calculation based on distance, time, and conditions
- **AI Coaching**: Intelligent co-pilot suggests optimal offers during negotiation
- **Pre-Agreement**: Lock fare before boarding to avoid disputes
- **Budget Guidance**: Optional budget input for personal price coaching (private preference, not binding)
- **Sample Data**: Demo with predefined routes and vehicles

## Technology Stack

- **Frontend**: Next.js (App Router) with TypeScript and Tailwind CSS
- **Testing**: Vitest for unit tests
- **Deployment**: Vercel
- **State Management**: Browser-based state (no database)
- **AI Integration**: Server route `/api/wording` for AI calls

## Domain Specifications

### Vehicle Rates (₦)
- **Bike**: Base 150, per km 80, per minute 5
- **Taxi**: Base 300, per km 120, per minute 12
- **Car**: Base 500, per km 200, per minute 20

### Condition Multipliers
- Normal: 1.00
- Rush hour: 1.15
- Rain: 1.20

### Rounding
All calculations use `round50(x) = floor(x / 50 + 0.5) * 50`

## Sample Routes
1. Tanke to Challenge: 5.0 km, 15 min
2. Geri Alimi to Post Office: 3.0 km, 10 min
3. Offa Garage to Tanke: 4.0 km, 13 min
4. Fate to Sango: 6.0 km, 18 min

## Development Setup

```bash
# Run the setup script
./setup.sh

# Install dependencies
npm install

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run development server
npm run dev
```

## Project Structure

```
├── app/
│   ├── api/wording/route.ts     # AI wording API endpoint
│   ├── layout.tsx               # Root layout with metadata
│   ├── page.tsx                 # Main page with state management
│   └── globals.css              # Global styles and design system
├── components/
│   ├── TripScreen.tsx           # Route selection and inputs with budget guidance
│   ├── FairFareScreen.tsx       # Fair price display, range, and budget fit
│   ├── NegotiateScreen.tsx      # Interactive negotiation with turn status
│   ├── FareLockedScreen.tsx      # Confirmation screen
│   ├── DriverCard.tsx           # Driver information display
│   ├── ChatBubble.tsx           # Conversation bubbles
│   ├── OfferChips.tsx           # Quick offer suggestions
│   ├── CustomOfferInput.tsx     # Custom offer with stepper
│   └── CoPilotCard.tsx           # AI co-pilot advice with fair-price preview
├── lib/
│   ├── engine.ts                # Core business logic
│   └── templates.ts              # Fallback templates for AI content
├── tests/
│   └── engine.test.ts           # Unit tests
├── AGENT_LOG.md                 # Development log
├── DEMO_SCRIPT.md               # Demo walkthrough
└── SUBMISSION.md                # Hackathon submission details
```

## AI Agents and Tools Used

This project was built with the assistance of **Cline**, an AI coding agent, using the following technologies:

- **OpenRouter API** with **Qwen3 Coder** model for natural language processing
- **Plain fetch** implementation (no external SDKs)
- **Template-based fallback system** for offline/caching scenarios
- **3-second timeout** for API calls with graceful degradation
- **Tiny output tokens** (<100 tokens per request) for cost efficiency

All AI-generated content is validated against fare numbers from the request facts to prevent hallucination.

## Simulated Data Disclaimer

⚠️ **Important**: This is a demo application with sample data only. No real rides, payments, or driver connections are established. All data including routes, vehicles, drivers, and fares are simulated for demonstration purposes.

## Security

- **No secrets committed**: Environment variables are properly ignored in `.gitignore`
- **Server-side API keys**: OPENROUTER_API_KEY never exposed to client
- **Secure fallbacks**: Application works perfectly even when AI key is unset
- **Input validation**: All fare numbers are validated against allowed sets

## Mobile-First Design

- **Target width**: 390px (iPhone SE size)
- **Touch targets**: All interactive elements ≥ 48px
- **Responsive layout**: Adapts to all screen sizes
- **Accessibility**: Proper focus states and semantic HTML
- **Performance**: Optimized for mobile networks

## Checkpoints

1. ✅ Engine and tests (`lib/engine.ts`, `lib/templates.ts`)
2. ✅ Trip screen and fair fare screen
3. ✅ Negotiate screen
4. ✅ Fare locked card
5. ✅ AI wording route
6. ✅ Phone polish and deployment preparation
7. ✅ Recent polish fixes and enhancements

## Skip List (Not Implemented)

- Login/authentication
- Payments
- Maps or GPS
- Real drivers
- Notifications
- Ratings
- WhatsApp integration
- Admin page
- Database
- Driver app
