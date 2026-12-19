# Vercel Deployment Steps

## Prerequisites
1. Vercel account (free at vercel.com)
2. GitHub account with repository access
3. Web browser

## Deployment Method 1: Vercel Git Integration (Recommended)

### Step 1: Connect GitHub Repository
1. Go to https://vercel.com/dashboard
2. Click "Add New..." → "Project"
3. Click "Continue with GitHub"
4. Search for "KWARA_AI_LOCKFARE" repository
5. Click "Import" next to the repository

### Step 2: Configure Project
1. **Project Name**: lockfare-demo (or any name you prefer)
2. **Framework**: Next.js (auto-detected)
3. **Root Directory**: Leave as is (root)
4. **Build and Output Settings**: Use default settings

### Step 3: Environment Variables (Optional)
If you want AI-powered features:
1. Click "Environment Variables"
2. Add:
   ```
   OPENROUTER_API_KEY=your_actual_openrouter_api_key
   OPENROUTER_MODEL=qwen/qwen3-coder
   ```
3. Note: Application works perfectly without these - template fallbacks will be used

### Step 4: Deploy
1. Click "Deploy"
2. Wait for build to complete (~2-3 minutes)
3. Click "Go to Dashboard" or visit your deployed URL

## Deployment Method 2: Vercel CLI

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Deploy from Local Machine
```bash
# Navigate to project directory
cd KWARA_AI_LOCKFARE

# Deploy to Vercel
vercel --prod
```

### Step 3: Follow Prompts
1. Log in to your Vercel account
2. Select team (or personal)
3. Choose project name
4. Confirm settings
5. Wait for deployment

## Post-Deployment Verification

### Critical Path Test
1. Open deployed URL in incognito/private browser
2. Click "Demo preset" button
3. Verify Tanke to Challenge, Taxi, Rain pre-filled
4. Click "Get fair fare" 
5. Verify fair price calculation (₦1,300)
6. Click "Start negotiating"
7. Make offer using quick chips
8. Verify driver response and AI co-pilot
9. Complete negotiation to lock fare
10. Verify final confirmation screen

### Mobile Responsiveness Test
1. Open in Chrome DevTools
2. Toggle device toolbar
3. Select iPhone SE (375px) or customize to 390px
4. Verify all elements fit within viewport
5. Verify no horizontal scrolling
6. Verify tap targets are appropriately sized

### Offline Mode Test
1. In Vercel dashboard, temporarily remove environment variables
2. Reload application
3. Verify all screens still work
4. Verify template fallback messages appear
5. Verify no functionality is broken

## Success Indicators

✅ Application loads at custom URL (e.g., lockfare-demo.vercel.app)
✅ Demo preset works and shows correct flow
✅ Mobile layout is perfect at 390px width
✅ No console errors in browser DevTools
✅ All 4 screens are navigable end-to-end
✅ AI fallback works when API key unset

## Troubleshooting

### Common Issues

1. **Build Failures**:
   - Ensure Node.js 18+ is used
   - Check package.json dependencies
   - Verify TypeScript compilation

2. **Mobile Layout Issues**:
   - Check viewport meta tag in app/layout.tsx
   - Verify CSS constraints in app/globals.css
   - Test on actual mobile device

3. **API Key Problems**:
   - Verify OPENROUTER_API_KEY format
   - Check OpenRouter dashboard for quota
   - Test with curl command if needed

### Support Resources

- **Repository**: https://github.com/BLY-001/KWARA_AI_LOCKFARE
- **Issues**: Check GitHub issues for known problems
- **Contact**: Repository maintainers for deployment help