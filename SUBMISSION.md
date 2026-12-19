# LockFare: AI-Powered Pre-Boarding Ride Negotiation for Ilorin

LockFare helps riders in Ilorin, Nigeria agree on fair fares with drivers BEFORE leaving home. The AI explains pricing and coaches negotiation offers. A simulated driver follows fixed rules. Both sides lock the fare, pickup location, and a 4-digit code. All data is sample data for demonstration.

## AI Tools and Agents Used

This application was built with the assistance of **Cline**, an AI coding agent, using **OpenRouter API** with the **Qwen3 Coder** model for natural language processing. The implementation uses plain fetch (no external SDKs) with template-based fallback systems for offline/caching scenarios, 3-second timeout for API calls with graceful degradation, and tiny output tokens (<100 tokens per request) for cost efficiency.

## 5-Slide Presentation Outline

### Slide 1: Problem & Solution
**Problem**: Ride fare disputes in Ilorin due to lack of pre-agreed pricing
**Solution**: LockFare - Agree on fair fares BEFORE boarding with AI pricing transparency

### Slide 2: Core Features
- **Fair Pricing Engine**: Transparent calculations based on distance, time, conditions
- **AI Negotiation Coach**: Real-time offer suggestions during driver negotiations  
- **Pre-Boarding Agreement**: Lock fare, pickup, and 4-digit code before departure
- **Offline Capability**: Template fallbacks work perfectly without internet/AI

### Slide 3: Technology Stack
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **AI Integration**: OpenRouter API with Qwen3 Coder model
- **State Management**: Client-side only (no database/storage)
- **Mobile-First**: Designed for 390px width (iPhone SE size)

### Slide 4: User Flow
1. **Plan Trip**: Select route, vehicle, conditions
2. **See Fair Fare**: AI-calculated price with explanation
3. **Negotiate**: Chat with simulated driver, get AI coaching
4. **Lock Ride**: Confirm fare, get code, show to driver

### Slide 5: Impact & Innovation
- **Local Impact**: Solves real fare dispute problem in Ilorin transportation
- **AI Innovation**: Natural language explanations prevent pricing hallucination
- **Building with AI**: Plain-code pricing engine + AI for human-readable copy
- **Feasibility**: Works today with fallbacks for any network/API conditions