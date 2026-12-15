import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Sparkles,
  Send,
  X,
  Check,
  ArrowRight,
  Package,
  Layers,
  Users,
  AlertCircle,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { BillingCycle, CurrencyCode } from '../types';
import {
  PRICING_PLANS,
  ALL_ADDON_CATALOG,
  CURRENCIES,
  clampEmployeesToPlan,
  toggleAddOnWithBundleDeduplication,
} from '../data/pricingData';
import { getBillingCycleConfig, getEffectiveMonthlyPrice } from '../data/billingCycles';

export interface SalesRecommendationPayload {
  planId?: string;
  employeeCount?: number;
  addOnIds: string[];
}

interface AISalesAssistantWidgetProps {
  selectedCurrency: CurrencyCode;
  billingCycle: BillingCycle;
  selectedPlanId: string;
  employeeCount: number;
  selectedAddOnIds: string[];
  pppFactor?: number;
  onApplyRecommendation: (rec: SalesRecommendationPayload) => void;
  onCheckoutRecommendation: (rec: SalesRecommendationPayload) => void;
  onOpenOutsourcing: () => void;
  onOpenEnterpriseSales: () => void;
  hasFloatingCart?: boolean;
}

interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  time: string;
  error?: boolean;
  retryPrompt?: string;
  recommendation?: SalesRecommendationPayload & { summary?: string };
  followUpQuestions?: string[];
  applied?: boolean;
}

const QUICK_PROMPTS = [
  {
    label: 'Best plan for 45 staff',
    prompt:
      'We have 45 employees and need automated payroll, ATS recruitment, and WhatsApp alerts. Which plan and add-ons or bundle should we choose?',
  },
  {
    label: 'Bundle vs individual add-ons',
    prompt:
      'Should we buy individual HR add-ons or one of your discounted bundles? What saves the most?',
  },
  {
    label: 'Biometrics, ERP & SLA',
    prompt:
      'We have 220 staff across branches and need ERP accounting integration, biometrics, and SLA support. What do you recommend?',
  },
  {
    label: 'Pay As You Scale vs Starter',
    prompt:
      'What is the difference between Starter, Pay As You Scale, and Professional plans, and how do annual discounts apply?',
  },
];

export const AISalesAssistantWidget: React.FC<AISalesAssistantWidgetProps> = ({
  selectedCurrency,
  billingCycle,
  selectedPlanId,
  employeeCount,
  selectedAddOnIds,
  pppFactor = 1.0,
  onApplyRecommendation,
  onCheckoutRecommendation,
  onOpenOutsourcing,
  onOpenEnterpriseSales,
  hasFloatingCart = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasSeenBadge, setHasSeenBadge] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [quickHeadcount, setQuickHeadcount] = useState<string>('40');

  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'ai-welcome',
      role: 'assistant',
      text: 'Hi! I’m your NextSofthr AI Sales Advisor. Tell me your team size or HR/payroll needs and I’ll recommend the best plan, optional bundle, or individual modules for you.',
      time: 'Now',
      followUpQuestions: [
        'Which plan fits 20 employees on a budget?',
        'Which bundle includes Recruitment & 360 Reviews?',
      ],
    },
  ]);

  const containerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currencyConfig = CURRENCIES[selectedCurrency] || CURRENCIES['NGN'];
  const cycleConfig = getBillingCycleConfig(billingCycle);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  const handleToggleOpen = () => {
    setIsOpen((prev) => !prev);
    if (!hasSeenBadge) {
      setHasSeenBadge(true);
    }
  };

  const buildSanitizedRecommendation = (data: {
    recommendedPlanId?: string;
    recommendedEmployeeCount?: number;
    recommendedBundleId?: string;
    recommendedAddOnIds?: string[];
    recommendationSummary?: string;
  }): (SalesRecommendationPayload & { summary?: string }) | undefined => {
    const validPlan = data.recommendedPlanId
      ? PRICING_PLANS.find((p) => p.id === data.recommendedPlanId)
      : undefined;

    let addOnIds: string[] = [];
    if (data.recommendedBundleId) {
      addOnIds = toggleAddOnWithBundleDeduplication(addOnIds, data.recommendedBundleId);
    }
    if (Array.isArray(data.recommendedAddOnIds)) {
      for (const id of data.recommendedAddOnIds) {
        addOnIds = toggleAddOnWithBundleDeduplication(addOnIds, id);
      }
    }

    if (!validPlan && addOnIds.length === 0) {
      return undefined;
    }

    const clampedCount =
      validPlan && data.recommendedEmployeeCount
        ? clampEmployeesToPlan(validPlan.id, data.recommendedEmployeeCount)
        : undefined;

    return {
      planId: validPlan?.id,
      employeeCount: clampedCount,
      addOnIds,
      summary: data.recommendationSummary,
    };
  };

  const sendPrompt = async (promptText: string, appendUserBubble: boolean = true) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const historySnapshot = messages
      .filter((m) => !m.error && m.id !== 'ai-welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    if (appendUserBubble) {
      setMessages((prev) => [
        ...prev,
        {
          id: `user-${Date.now()}`,
          role: 'user',
          text: trimmed,
          time: timeNow,
        },
      ]);
      setInputText('');
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/sales-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot,
          context: {
            selectedCurrency,
            billingCycle,
            selectedPlanId,
            employeeCount,
            selectedAddOnIds,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Unable to get recommendation from AI Sales Assistant.');
      }

      const rec = buildSanitizedRecommendation(data);

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Here is my tailored recommendation for your team:',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          recommendation: rec,
          followUpQuestions: Array.isArray(data.followUpQuestions) ? data.followUpQuestions : [],
        },
      ]);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : 'Network error connecting to AI Sales Assistant.';
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          text: errMsg,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          error: true,
          retryPrompt: trimmed,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkApplied = (messageId: string, rec: SalesRecommendationPayload) => {
    onApplyRecommendation(rec);
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, applied: true } : m))
    );
  };

  const handleQuickHeadcountRecommend = () => {
    const num = parseInt(quickHeadcount.replace(/[^\d]/g, ''), 10);
    if (!num || num <= 0) return;
    sendPrompt(
      `Recommend the best NextSofthr subscription plan and any helpful add-on bundle or modules for ${num} employees.`
    );
  };

  return (
    <div
      id="ai-sales-assistant-widget"
      ref={containerRef}
      className={`fixed right-4 sm:right-6 ${isOpen ? 'z-50' : 'z-40'} flex flex-col items-end pointer-events-auto transition-all duration-200 ${
        hasFloatingCart ? 'bottom-40 sm:bottom-28' : 'bottom-36 sm:bottom-24'
      }`}
      aria-label="Floating AI Sales Assistant"
    >
      {/* Assistant Chat Panel */}
      {isOpen && (
        <div
          id="ai-sales-assistant-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-sales-assistant-title"
          className="mb-3 w-[calc(100vw-2rem)] max-w-sm sm:w-[410px] bg-white dark:bg-[#0B132B] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200 flex flex-col max-h-[72vh] sm:max-h-[580px]"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0B132B] via-[#102252] to-[#0265DC] text-white p-4 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#A3E635] text-slate-950 flex items-center justify-center shadow-md shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3
                      id="ai-sales-assistant-title"
                      className="font-display text-sm sm:text-base font-extrabold text-white leading-tight"
                    >
                      AI Sales Advisor
                    </h3>
                    <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#A3E635] text-slate-950">
                      AI Guide
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-100/90">
                    Plan matching • Bundles • Add-on guidance ({selectedCurrency})
                  </p>
                </div>
              </div>

              <button
                type="button"
                id="close-ai-sales-assistant-btn"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                aria-label="Close AI Sales Assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Headcount Finder Bar */}
            <div className="mt-3 p-2 rounded-xl bg-white/10 border border-white/15 flex items-center gap-2 text-xs">
              <Users className="w-3.5 h-3.5 text-[#A3E635] shrink-0" />
              <span className="text-[11px] text-blue-100 shrink-0">Team size:</span>
              <input
                type="number"
                min={1}
                value={quickHeadcount}
                onChange={(e) => setQuickHeadcount(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleQuickHeadcountRecommend();
                  }
                }}
                aria-label="Team headcount for quick recommendation"
                className="w-16 px-2 py-1 rounded-lg bg-slate-950/60 border border-white/20 text-white font-mono font-bold text-xs focus:outline-none focus:ring-1 focus:ring-[#A3E635]"
              />
              <button
                type="button"
                id="ai-quick-recommend-btn"
                onClick={handleQuickHeadcountRecommend}
                disabled={isLoading}
                className="ml-auto px-2.5 py-1 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] disabled:opacity-50 text-slate-950 font-bold text-[11px] transition-colors shrink-0 cursor-pointer"
              >
                Match Plan
              </button>
            </div>
          </div>

          {/* Body: Prompts + Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-slate-800 dark:text-slate-100">
            {/* Quick Topics on initial view */}
            {messages.length <= 2 && (
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#0265DC] dark:text-[#A3E635]" />
                  <span>Quick Sales Questions</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => sendPrompt(q.prompt)}
                      disabled={isLoading}
                      className="text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#111C38] hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0265DC] transition-colors text-left cursor-pointer"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Thread */}
            <div className="space-y-3">
              {messages.map((msg) => {
                const rec = msg.recommendation;
                const recPlan = rec?.planId
                  ? PRICING_PLANS.find((p) => p.id === rec.planId)
                  : undefined;
                const recAddOns = rec
                  ? ALL_ADDON_CATALOG.filter((a) => rec.addOnIds.includes(a.id))
                  : [];

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[92%] rounded-2xl p-3 text-xs leading-relaxed shadow-xs ${
                        msg.role === 'user'
                          ? 'bg-[#0265DC] text-white rounded-tr-xs'
                          : msg.error
                          ? 'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 rounded-tl-xs'
                          : 'bg-slate-100 dark:bg-[#111C38] border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-xs'
                      }`}
                    >
                      {msg.error ? (
                        <div className="space-y-2">
                          <div className="flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                            <span>{msg.text}</span>
                          </div>
                          {msg.retryPrompt && (
                            <button
                              type="button"
                              onClick={() => sendPrompt(msg.retryPrompt!, false)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Retry</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <p className="whitespace-pre-line">{msg.text}</p>
                      )}

                      {/* Actionable Plan / Bundle / Add-on Recommendation Card */}
                      {rec && (recPlan || recAddOns.length > 0) && (
                        <div className="mt-3 p-3 rounded-xl bg-white dark:bg-[#070D1E] border border-blue-200 dark:border-blue-800/70 space-y-2.5 text-slate-900 dark:text-white">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0265DC] dark:text-[#A3E635] flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              <span>Recommended Setup</span>
                            </span>
                            {rec.employeeCount && (
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                                {rec.employeeCount.toLocaleString()} staff
                              </span>
                            )}
                          </div>

                          {recPlan && (
                            <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#111C38] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="font-bold text-xs truncate">
                                  {recPlan.name} Plan
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                  {recPlan.recommendedEmployeeRange}
                                </div>
                              </div>
                              <div className="text-right font-mono font-bold text-xs text-[#0265DC] dark:text-[#A3E635] shrink-0">
                                {recPlan.ctaAction === 'trial'
                                  ? `${currencyConfig.format(
                                      Math.round(
                                        getEffectiveMonthlyPrice(
                                          recPlan.monthlyPrice,
                                          billingCycle,
                                          recPlan.yearlyPrice,
                                          recPlan.allowCycleDiscount !== false
                                        ) *
                                          pppFactor *
                                          1_000_000
                                      ) / 1_000_000
                                    )}/emp/mo`
                                  : recPlan.id === 'outsourcing'
                                  ? 'Rate Card'
                                  : 'Custom Quote'}
                              </div>
                            </div>
                          )}

                          {recAddOns.length > 0 && (
                            <div className="space-y-1">
                              {recAddOns.map((item) => {
                                const unitUSD =
                                  Math.round(
                                    getEffectiveMonthlyPrice(
                                      item.monthlyPrice,
                                      billingCycle,
                                      item.yearlyPrice
                                    ) *
                                      pppFactor *
                                      1_000_000
                                  ) / 1_000_000;
                                return (
                                  <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-lime-50/70 dark:bg-lime-950/20 border border-lime-300/60 dark:border-lime-800/50 text-[11px]"
                                  >
                                    <span className="font-semibold flex items-center gap-1.5 min-w-0 truncate">
                                      {item.isBundle ? (
                                        <Package className="w-3.5 h-3.5 text-emerald-600 dark:text-[#A3E635] shrink-0" />
                                      ) : (
                                        <Layers className="w-3.5 h-3.5 text-[#0265DC] dark:text-blue-400 shrink-0" />
                                      )}
                                      <span className="truncate">{item.name}</span>
                                    </span>
                                    <span className="font-mono font-bold shrink-0">
                                      {currencyConfig.format(unitUSD)}/mo
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Action Buttons based on Plan Action */}
                          {recPlan?.id === 'outsourcing' ? (
                            <button
                              type="button"
                              onClick={() => {
                                onOpenOutsourcing();
                                setIsOpen(false);
                              }}
                              className="w-full py-2 px-3 rounded-lg bg-[#0265DC] hover:bg-[#004DB3] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <span>Explore Outsourcing Prices</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : recPlan?.id === 'enterprise' ? (
                            <button
                              type="button"
                              onClick={() => {
                                onOpenEnterpriseSales();
                                setIsOpen(false);
                              }}
                              className="w-full py-2 px-3 rounded-lg bg-[#0265DC] hover:bg-[#004DB3] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <span>Contact Enterprise Sales</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                              <button
                                type="button"
                                onClick={() => handleMarkApplied(msg.id, rec)}
                                className={`py-2 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                                  msg.applied
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white'
                                }`}
                              >
                                {msg.applied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    <span>Applied!</span>
                                  </>
                                ) : (
                                  <>
                                    <ShoppingBag className="w-3.5 h-3.5" />
                                    <span>Apply to Cart</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  onCheckoutRecommendation(rec);
                                  setIsOpen(false);
                                }}
                                className="py-2 px-2.5 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-slate-950 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <span>Checkout</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Optional Follow-up Chips */}
                      {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                        <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap gap-1.5">
                          {msg.followUpQuestions.map((fq) => (
                            <button
                              key={fq}
                              type="button"
                              disabled={isLoading}
                              onClick={() => sendPrompt(fq)}
                              className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-white/80 dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-[#0265DC] dark:text-blue-300 hover:border-[#0265DC] text-left cursor-pointer"
                            >
                              {fq}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-0.5 px-1">{msg.time}</span>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-slate-100 dark:bg-[#111C38] text-slate-500 dark:text-slate-300 text-xs w-max">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0265DC] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0265DC] animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#A3E635] animate-bounce [animation-delay:0.3s]" />
                  <span className="ml-1 text-[11px]">Finding best plan &amp; modules...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Footer Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(inputText);
            }}
            className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-[#070D1E] shrink-0"
          >
            <div className="flex items-center gap-2">
              <input
                id="ai-sales-assistant-input"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask about plans, bundles, add-ons..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C38] text-slate-900 dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-[#0265DC]"
              />
              <button
                id="ai-sales-assistant-send-btn"
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="p-2.5 rounded-xl bg-[#0265DC] hover:bg-[#004DB3] disabled:opacity-45 text-white shadow-sm transition-all shrink-0 cursor-pointer"
                aria-label="Ask AI Sales Advisor"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-1.5 text-[10px] text-slate-400 flex items-center justify-between px-1">
              <span>{cycleConfig.label} cycle active</span>
              <span>No double billing on bundles</span>
            </div>
          </form>
        </div>
      )}

      {/* Right-Side Floating Launcher Pill & Button */}
      <div className="flex items-center gap-2.5">
        {!isOpen && (
          <button
            type="button"
            id="ai-sales-assistant-pill-btn"
            onClick={handleToggleOpen}
            className="hidden sm:flex items-center gap-2 py-2 px-3.5 rounded-full bg-slate-900 dark:bg-[#111C38] text-white text-xs font-bold shadow-xl border border-lime-400/50 hover:border-[#A3E635] transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#A3E635]" />
            <span>AI Sales Advisor</span>
          </button>
        )}

        <button
          type="button"
          id="ai-sales-assistant-fab"
          onClick={handleToggleOpen}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close AI Sales Advisor' : 'Open AI Sales Advisor'}
          className={`relative p-3.5 sm:p-4 rounded-full shadow-2xl transition-all duration-300 flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-lime-400/40 cursor-pointer ${
            isOpen
              ? 'bg-slate-900 text-white rotate-90 scale-95'
              : 'bg-gradient-to-tr from-[#0B132B] via-[#0265DC] to-[#65A30D] text-white hover:scale-105'
          }`}
          title="AI Sales Advisor — Plan & Add-on Recommendations"
        >
          {isOpen ? (
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          ) : (
            <>
              <Bot className="w-5 h-5 sm:w-6 sm:h-6" />
              {!hasSeenBadge && (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-[#A3E635] text-slate-950 text-[9px] font-black uppercase border border-white dark:border-slate-900 shadow-xs">
                  AI
                </span>
              )}
            </>
          )}
        </button>
      </div>
    </div>
  );
};
