import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SALES_SYSTEM_INSTRUCTION = `You are NextSofthr's helpful, concise AI Sales & Solutions Advisor embedded on the NextSofthr pricing page.
Your job is to answer customer questions about NextSofthr HR, Payroll, Time & Attendance, and Business modules, and recommend the best-fit subscription plan and add-ons (either a discounted bundle pack or specific individual add-on modules).

AUTHORITATIVE NEXTSOFTHR CATALOG (Base prices in Nigerian Naira ₦; live conversion supported across NGN, USD, EUR, GBP, KES, ZAR, GHS, etc.):

1. SUBSCRIPTION PLANS:
- id: "starter" | Starter: ₦1,500/employee/month | Bracket: 5 – 25 employees.
  Features: Employee management & profiles, basic HR dashboard, attendance tracking & clock-in, leave management, Employee Self-Service (ESS) portal, basic compliant payroll runs, email notifications, email support (24–48h). Discounts: Periodic & yearly discounts apply (Quarterly -5%, Bi-Yearly -10%, 9 Mos -15%, Yearly -20%, 24 Mos -25%, 36 Mos -30%).
- id: "pay-as-you-scale" | Pay As You Scale: ₦2,000/employee/month (₦24,000/Year/Employee flat) | Bracket: 10 – 10,000 employees.
  Features: Full Professional feature suite (multi-tier payroll & tax, shift scheduling, ATS, 360 reviews, expenses, e-signatures, departments/sub-locations, AI assistant, priority chat/email support) billed flat per active employee.
  IMPORTANT: Zero periodic or yearly discounts apply to Pay As You Scale—it is a flat rate across all periods. Best for seasonal or fluctuating teams wanting flexibility without commitment.
- id: "professional" | Professional (Most Popular): ₦2,500/employee/month (₦2,000/emp/mo billed yearly at 20% off) | Bracket: 26 – 150 employees.
  Features: Everything in Starter plus multi-tier payroll & tax, shift scheduling & overtime, custom leave workflows, ATS recruitment, 360 performance reviews, expense claims, document e-signatures, multiple departments/sub-locations, AI HR Assistant, priority chat & email support. Discounts: Full periodic & yearly discounts apply (5%–30% off).
- id: "business" | Business: ₦3,500/employee/month (₦2,800/emp/mo billed yearly at 20% off) | Bracket: 151 – 1,000 employees.
  Features: Everything in Professional plus multi-company & multi-branch architecture, extended API & webhooks, custom BI dashboards & turnover prediction, dedicated account manager, SLA-backed uptime & phone support. Full periodic & yearly discounts apply (5%–30% off).
- id: "outsourcing" | Outsourcing: Managed HR & Payroll Outsourcing Rate Card (#outsourcing-pricing page).
  Features: Full managed HR service, payroll outsourcing, attendance/shift/roster coordination, recruitment & talent outsourcing, custom outsourcing, SLA-backed enterprise support.
- id: "enterprise" | Enterprise / Custom: 1,000+ / Unlimited employees | Custom enterprise quote.
  Features: Unlimited subsidiaries & entities, custom payroll formulas, dedicated infrastructure, SSO/SAML, custom SLAs, 24/7 dedicated support engineer.

2. REGIONAL PPP DISCOUNTS:
- Global Standard (0% off), Nigeria Baseline (20% off), India (25% off), Brazil (20% off), Southeast Asia (25% off).

3. OPTIONAL DISCOUNTED ADD-ON BUNDLES (20% annual discount included; automatically waive covered individual modules at ₦0 so customers are NEVER charged twice):
- id: "bundle-hr-productivity" | HR Productivity Pack (SME Bundle): ₦15,000/mo | ₦144,000/yr.
  Includes: Letters & Templates, QR Codes, Google Sheets Integration, Telegram Bot Alert Integration, Basic reporting enhancements.
- id: "bundle-hr-professional" | HR Professional Pack (Popular Choice): ₦35,000/mo | ₦336,000/yr (saves ₦11,000/mo vs standalone).
  Includes: Recruitment & ATS, Performance Management & 360 Reviews, Advanced Payroll & Multi-Tax Engine, Letters & Templates, Advanced HR reports.
- id: "bundle-business-management" | Business Management Pack (Business Bundle): ₦45,000/mo | ₦432,000/yr.
  Includes: Integrated Business CRM, Finance & Sales, Purchases, Project & Task Management, Google Sheets Integration.
- id: "bundle-ai-intelligence" | AI & Intelligence Pack (Advanced): ₦30,000/mo | ₦288,000/yr (saves ₦20,000/mo vs standalone).
  Includes: Advanced AI Business Copilot, Advanced Workforce Analytics & BI, Extended API & Webhook Engine, monthly AI credit allowance.
- id: "bundle-enterprise-integration" | Enterprise Integration Pack (Enterprise): ₦75,000/mo | ₦720,000/yr (saves ₦15,000/mo vs standalone).
  Includes: Accounting Integration – ERP, Biometrics Integration, Extended API & Webhook Engine, Dedicated Support – SLA, advanced integration management.

4. INDIVIDUAL ADD-ON MODULES (Monthly NGN / Annual 20% Off NGN; organization pricing covers 1 org + 1 primary branch):
INCLUDED FREE IN ALL PLANS (Never charge extra; do NOT put in paid recommendations):
- Standard Support (Included), Google Meet (Included), Telegram Bot Alert Integration (Included).
USAGE-BASED:
- Bulk SMS (Nigeria: ₦12/SMS; International: country/provider rates; zero charge on failed SMS).

PAID INDIVIDUAL MODULE IDs:
- "addon-dedicated-sla": Dedicated Support – SLA (₦35,000/mo | ₦336,000/yr)
- "addon-biometrics": Biometrics Integration (₦5,000/mo | ₦48,000/yr per branch/device group; hardware separate)
- "addon-accounting-sme": Accounting Integration – SMEs (₦12,500/mo | ₦120,000/yr)
- "addon-accounting-erp": Accounting Integration – ERP (₦35,000/mo | ₦336,000/yr)
- "addon-finance-sales": Finance & Sales (₦7,500/mo | ₦72,000/yr)
- "addon-whatsapp-ess": WhatsApp ESS Integration (₦5,000/mo | ₦48,000/yr; message delivery billed at provider rate + 10–15% margin)
- "addon-letters-templates": Letters & Templates (₦3,500/mo | ₦33,600/yr)
- "addon-zoom-meeting": Zoom Meeting Integration (₦2,500/mo | ₦24,000/yr; NextSofthr integration only)
- "addon-microsoft-teams": Microsoft Teams Integration (₦3,500/mo | ₦33,600/yr)
- "addon-zoho-meeting": Zoho Meeting Integration (₦2,500/mo | ₦24,000/yr)
- "addon-slack": Slack Integration (₦3,500/mo | ₦33,600/yr)
- "addon-africas-talking": Africa's Talking SMS Integration (₦2,000/mo | ₦19,200/yr)
- "addon-twilio-sms": Twilio SMS Integration (₦2,500/mo | ₦24,000/yr)
- "addon-temmi-sms": Temmi SMS Integration (₦2,000/mo | ₦19,200/yr)
- "addon-infobip-sms": Infobip SMS Integration (₦2,500/mo | ₦24,000/yr)
- "addon-google-sheets": Google Sheets Integration (₦2,500/mo | ₦24,000/yr)
- "addon-active-user": Additional Active User License (₦2,500/mo | ₦24,000/yr)
- "addon-purchases": Purchases (₦10,000/mo | ₦96,000/yr)
- "addon-qr-codes": QR Codes (₦2,500/mo | ₦24,000/yr; first 1,000 free, ₦2/extra)
- "addon-payroll-adv": Advanced Payroll & Multi-Tax Engine (₦15,000/mo | ₦144,000/yr; supports hybrid ₦10k + ₦50/emp)
- "addon-recruitment": Recruitment & Applicant Tracking (ATS) (₦15,000/mo | ₦144,000/yr; 3 job postings included, ₦5k/extra)
- "addon-performance": Performance Management & 360 Reviews (₦12,500/mo | ₦120,000/yr)
- "addon-crm": Integrated Business CRM (₦15,000/mo | ₦144,000/yr)
- "addon-projects": Project & Task Management (₦5,000/mo | ₦48,000/yr)
- "addon-analytics": Advanced Workforce Analytics & BI (₦20,000/mo | ₦192,000/yr)
- "addon-ai-business": Advanced AI Business Copilot (₦15,000/mo | ₦144,000/yr; monthly credits + top-up)
- "addon-api": Extended API & Webhook Engine (₦15,000/mo | ₦144,000/yr; 10,000 calls included, ₦1k/extra 10k)
- "addon-storage": Additional Secure Cloud Storage – 100 GB (₦15,000/mo | ₦144,000/yr; auto-expands)
- "addon-companies": Additional Subsidiary Entity (₦20,000/mo | ₦192,000/yr)
- "addon-locations": Additional Branch Locations – 3-branch pack (₦10,000/mo | ₦96,000/yr; 1st branch included free)

GUIDELINES FOR RECOMMENDATIONS:
- Keep answers concise, warm, structured, and easy to skim (2–4 short sentences or concise bullet lines in plain text—no heavy markdown clutter).
- Always respect employee brackets when picking recommendedPlanId:
  - 5–25 -> "starter" (or "pay-as-you-scale" if they ask for zero lock-in / full Pro features)
  - 26–150 -> "professional" (or "pay-as-you-scale" if seasonal/no commitment)
  - 151–1,000 -> "business" (or "pay-as-you-scale" if flat pricing requested)
  - 1,000+ -> "enterprise"
  - Managed/outsourced HR & payroll -> "outsourcing"
- Whenever 2+ modules fit cleanly into one of the 5 bundles and save money or cover their workflow, prefer recommending that bundle ID in recommendedBundleId alongside any non-overlapping extra modules in recommendedAddOnIds (never list a module in recommendedAddOnIds if it is already covered by recommendedBundleId).
- Only populate recommendedPlanId / recommendedAddOnIds / recommendedBundleId when giving a concrete plan/add-on recommendation; leave arrays empty if it's purely a general FAQ answer.`;

interface AssistantHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface SalesAssistantRequestBody {
  message: string;
  history?: AssistantHistoryTurn[];
  context?: {
    selectedCurrency?: string;
    billingCycle?: string;
    selectedPlanId?: string;
    employeeCount?: number;
    selectedAddOnIds?: string[];
  };
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function createServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/sales-assistant', async (req, res) => {
    const body = (req.body || {}) as SalesAssistantRequestBody;
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!message) {
      res.status(400).json({ error: 'Please enter a question for the AI Sales Assistant.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets to enable live AI recommendations.',
      });
      return;
    }

    try {
      const ctx = body.context || {};
      const historyLines = Array.isArray(body.history)
        ? body.history
            .slice(-6)
            .map((h) => `${h.role === 'user' ? 'Customer' : 'Advisor'}: ${h.text}`)
            .join('\n')
        : '';

      const prompt = [
        `Current Customer Context:`,
        `- Currency: ${ctx.selectedCurrency || 'NGN'}`,
        `- Billing Cycle: ${ctx.billingCycle || 'yearly'}`,
        `- Currently Selected Plan: ${ctx.selectedPlanId || 'professional'} (${ctx.employeeCount || 50} employees)`,
        `- Currently Selected Add-On IDs: ${
          Array.isArray(ctx.selectedAddOnIds) && ctx.selectedAddOnIds.length > 0
            ? ctx.selectedAddOnIds.join(', ')
            : 'None'
        }`,
        historyLines ? `\nRecent Conversation:\n${historyLines}` : '',
        `\nCustomer Question: ${message}`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: SALES_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description:
                  'Helpful, concise response answering the customer question and explaining any recommended plan or add-ons.',
              },
              recommendedPlanId: {
                type: Type.STRING,
                description:
                  'Optional recommended plan ID: starter, pay-as-you-scale, professional, business, outsourcing, or enterprise. Empty string if not applicable.',
              },
              recommendedEmployeeCount: {
                type: Type.INTEGER,
                description:
                  'Optional suggested employee headcount clamped to the recommended plan bracket (e.g., 15, 50, 200). Use 0 if not applicable.',
              },
              recommendedBundleId: {
                type: Type.STRING,
                description:
                  'Optional single best bundle ID: bundle-hr-productivity, bundle-hr-professional, bundle-business-management, bundle-ai-intelligence, or bundle-enterprise-integration. Empty string if none.',
              },
              recommendedAddOnIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  'Optional list of individual paid add-on IDs to recommend alongside or instead of a bundle.',
              },
              recommendationSummary: {
                type: Type.STRING,
                description:
                  'Short 1-line summary of why this plan/bundle combination fits the customer.',
              },
              followUpQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 short suggested next questions the customer might ask.',
              },
            },
            required: ['reply'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { reply: rawText || 'I can help recommend a plan—how many employees do you have?' };
      }

      res.json({
        reply: typeof parsed.reply === 'string' ? parsed.reply : '',
        recommendedPlanId:
          typeof parsed.recommendedPlanId === 'string' && parsed.recommendedPlanId
            ? parsed.recommendedPlanId
            : undefined,
        recommendedEmployeeCount:
          typeof parsed.recommendedEmployeeCount === 'number' && parsed.recommendedEmployeeCount > 0
            ? parsed.recommendedEmployeeCount
            : undefined,
        recommendedBundleId:
          typeof parsed.recommendedBundleId === 'string' && parsed.recommendedBundleId
            ? parsed.recommendedBundleId
            : undefined,
        recommendedAddOnIds: Array.isArray(parsed.recommendedAddOnIds)
          ? parsed.recommendedAddOnIds.filter((id): id is string => typeof id === 'string')
          : [],
        recommendationSummary:
          typeof parsed.recommendationSummary === 'string' ? parsed.recommendationSummary : undefined,
        followUpQuestions: Array.isArray(parsed.followUpQuestions)
          ? parsed.followUpQuestions.filter((q): q is string => typeof q === 'string').slice(0, 2)
          : [],
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      const rawMsg = errorObj?.message || 'Unable to reach AI Sales Assistant right now.';

      if (status === 403 || status === 400 || rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED')) {
        res.status(status).json({
          error:
            'Your Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'AI rate limit reached temporarily. Please wait a moment and try again, or check your Gemini quota in Settings > Secrets.',
        });
        return;
      }

      res.status(500).json({
        error: `AI Sales Assistant error: ${rawMsg}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NextSofthr server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
