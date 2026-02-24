# Copilot Instructions

## Project: Daily Allowance Budgeting Web App

### Tech Stack
- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **State**: React hooks + localStorage (MVP, no database)
- **Language**: TypeScript

### Core Logic
1. User sets a Monthly Budget (e.g., ₱10,000).
2. App calculates Daily Allowance = Monthly Budget / Days in current month.
3. Every midnight, Daily Allowance is added to the Current Balance pool (Daily Drop).
4. Unspent balance rolls over — new daily allowance is simply added.
5. User can manually add (+) or subtract (-) amounts with optional labels.

### Design Guidelines
- Mobile-first, clean UI with large readable text.
- Hero section: large "Available to Spend" balance display.
- Action bar: prominent + and - buttons.
- History list: today's transactions and daily drops shown below.
- Use Philippine Peso (₱) as currency symbol.

### File Structure
- `app/page.tsx` — main page
- `app/layout.tsx` — root layout
- `hooks/useBudget.ts` — custom hook for all budget logic
- `components/` — reusable UI components
