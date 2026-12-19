# Deployment Guide

## Prerequisites

1. Node.js 18+ installed
2. Git installed
3. Vercel account (free tier sufficient)

## Local Development Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd KWARA_AI_LOCKFARE

# Install dependencies
npm install

# Run development server
npm run dev
```

## Environment Variables

Create a `.env.local` file in the root directory:

```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_MODEL=qwen/qwen3-coder
```

Note: The application works perfectly without an API key - it will use template fallbacks.

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Production Build

```bash
# Build for production
npm run build

# Start production server locally
npm run start
```

## Vercel Deployment

### Method 1: Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy to Vercel
vercel --prod
```

### Method 2: Vercel Git Integration

1. Push your code to GitHub/GitLab
2. Connect your repository to Vercel
3. Vercel will automatically detect Next.js and deploy

### Method 3: Manual Deployment

```bash
# Build the application
npm run build

# The built files will be in the .next directory
# Upload these files to your hosting provider
```

## Mobile Optimization Verification

Before deploying, verify mobile responsiveness:

1. Open Chrome DevTools (F12)
2. Toggle Device Toolbar
3. Select iPhone SE (375px width) or customize to 390px
4. Test all interactive elements have ≥ 48px tap targets
5. Verify no horizontal scrolling
6. Check loading states work properly

## Health Checks

After deployment, verify:

- `https://your-domain.vercel.app/` loads correctly
- `https://your-domain.vercel.app/api/wording` returns health check
- All 4 screens are navigable
- Demo preset works
- Mobile layout is correct at 390px width

## Troubleshooting

### Common Issues

1. **API Key Not Working**: 
   - Verify `.env.local` is in `.gitignore`
   - Check API key format and permissions
   - Test with `curl` command

2. **Build Failures**:
   - Ensure Node.js 18+ is installed
   - Clear node_modules and reinstall
   - Check TypeScript compilation errors

3. **Mobile Layout Issues**:
   - Verify viewport meta tag is present
   - Check CSS for fixed widths > 390px
   - Test on actual mobile device

### Support

For issues, check:
- Console logs in browser DevTools
- Network tab for API call failures
- GitHub issues for known problems