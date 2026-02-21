'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Progress } from '@/components/ui/progress'
import {
  HiOutlineHome,
  HiOutlineClock,
  HiOutlineMagnifyingGlass,
  HiOutlineChartBarSquare,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineArrowDownTray,
  HiOutlineArrowLeft,
  HiOutlinePlusCircle,
  HiOutlineTrash,
  HiOutlineDocumentText,
  HiOutlineCheckCircle,
  HiOutlineArrowRight,
  HiOutlineBars3,
  HiOutlineXMark,
  HiOutlineLightBulb,
  HiOutlineUserGroup,
  HiOutlineBuildingOffice2,
  HiOutlineGlobeAlt,
  HiOutlinePresentationChartLine,
  HiOutlineExclamationTriangle,
  HiOutlineArrowPath,
  HiOutlineCurrencyDollar,
  HiOutlineSparkles,
} from 'react-icons/hi2'

// ==================== CONSTANTS ====================
const MANAGER_AGENT_ID = "69996273730bbd74d53e8a88"
const STORAGE_KEY = "marketscout_reports"

// ==================== TYPES ====================
interface MarketReport {
  executive_summary: string
  market_size_and_trends: string
  competitive_landscape: string
  customer_insights: string
  pricing_intelligence: string
  key_takeaways: string[]
  recommendations: string[]
  report_title: string
}

interface StoredReport {
  id: string
  report_title: string
  industry: string
  geography: string
  business_idea: string
  date: string
  status: 'completed'
  data: MarketReport
  pdf_url?: string
}

interface FormData {
  businessIdea: string
  targetIndustry: string
  geography: string
  competitors: string
  focusAreas: string
}

interface FormErrors {
  businessIdea?: string
  targetIndustry?: string
}

type ViewType = 'dashboard' | 'report' | 'history'

// ==================== AGENTS ====================
const AGENTS = [
  { id: MANAGER_AGENT_ID, name: 'Market Research Coordinator', purpose: 'Orchestrates all sub-agents and compiles final report' },
  { id: '6999625bdeebc613f1586513', name: 'Industry Trends Agent', purpose: 'Analyzes market size, growth rates, and emerging trends' },
  { id: '6999625b72a2e3b0eaab97af', name: 'Competitive Intelligence Agent', purpose: 'Maps competitors, pricing, strengths and weaknesses' },
  { id: '6999625c1b86f70befdb23e8', name: 'Customer Insights Agent', purpose: 'Builds personas, identifies pain points and demand signals' },
  { id: '6999625c72a2e3b0eaab97b1', name: 'Report Compiler Agent', purpose: 'Compiles findings into a structured market report with PDF' },
]

// ==================== LOADING MESSAGES ====================
const LOADING_MESSAGES = [
  "Analyzing industry trends and market size...",
  "Researching competitive landscape...",
  "Building customer personas and insights...",
  "Compiling your market report...",
]

// ==================== SAMPLE DATA ====================
const SAMPLE_FORM: FormData = {
  businessIdea: "An AI-powered tutoring platform that connects college students with personalized learning paths, adaptive quizzes, and real-time feedback to improve academic outcomes in STEM subjects.",
  targetIndustry: "EdTech",
  geography: "North America",
  competitors: "Chegg, Khan Academy, Coursera",
  focusAreas: "Market readiness for AI-driven personalized learning, pricing strategies for student budgets, and growth potential in the college-age demographic.",
}

const SAMPLE_REPORT: MarketReport = {
  report_title: "Market Analysis: AI-Powered Tutoring Platform for STEM Students",
  executive_summary: "The EdTech market presents a significant opportunity for an AI-powered tutoring platform targeting college STEM students. The global EdTech market is valued at approximately $340 billion in 2025, with the AI-in-education segment growing at 36% CAGR. North America accounts for 38% of this market.\n\nKey findings indicate strong demand among 18-24 year old students for personalized, adaptive learning experiences. Current solutions like Chegg and Khan Academy lack deep AI personalization, creating a clear market gap. The target demographic shows 73% willingness to pay for premium tutoring tools that demonstrably improve grades.\n\nThe competitive landscape is fragmented, with no dominant player offering true AI-adaptive STEM tutoring at an affordable price point for students. First-mover advantage in this niche is achievable with the right product-market fit.",
  market_size_and_trends: "## Market Size\n\nThe global EdTech market is projected to reach **$605 billion by 2027**, growing at a **16.3% CAGR** from 2023. The AI-in-education sub-segment is the fastest growing at **36% CAGR**, expected to reach $25.7 billion by 2030.\n\n## North American Market\n\n- Total addressable market (TAM): $127 billion\n- Serviceable addressable market (SAM) for AI tutoring: $8.2 billion\n- Serviceable obtainable market (SOM) in first 3 years: $120-180 million\n\n## Key Trends\n\n- **Personalized Learning**: 89% of educators believe AI will transform personalized education\n- **Mobile-First**: 67% of college students prefer mobile learning platforms\n- **Micro-Learning**: Short, focused sessions (15-20 min) show 50% better retention\n- **Gamification**: Platforms with gamification see 3x higher engagement rates\n- **Hybrid Models**: Blend of AI tutoring and human mentorship gaining traction",
  competitive_landscape: "## Major Competitors\n\n### Chegg (Market Cap: $1.2B)\n- **Strengths**: Large user base (7.8M subscribers), strong brand recognition, comprehensive homework help\n- **Weaknesses**: Declining subscribers post-pandemic, limited AI capabilities, plagiarism concerns\n- **Pricing**: $15.95/month for Chegg Study\n\n### Khan Academy (Non-profit)\n- **Strengths**: Free access, strong STEM content, trusted brand, early AI adoption with Khanmigo\n- **Weaknesses**: Limited personalization, no adaptive learning paths, monetization challenges\n- **Pricing**: Free (Khanmigo at $44/year)\n\n### Coursera (Market Cap: $2.1B)\n- **Strengths**: University partnerships, accredited courses, global reach\n- **Weaknesses**: Course-based (not adaptive tutoring), high completion dropout rates, expensive certificates\n- **Pricing**: $49-79/month for Coursera Plus\n\n## Market Gaps\n\n- No dominant AI-adaptive STEM tutoring platform exists\n- Existing solutions lack real-time feedback loops\n- Price sensitivity among students is poorly addressed\n- Integration with university curricula is minimal",
  customer_insights: "## Primary Persona: The Struggling STEM Student\n\n- **Age**: 18-22\n- **Pain Points**: Difficulty keeping up with fast-paced STEM courses, expensive private tutoring ($40-80/hr), impersonal large lecture formats\n- **Goals**: Improve GPA, understand concepts deeply, prepare for technical careers\n- **Willingness to Pay**: $10-20/month\n\n## Secondary Persona: The Pre-Med/Pre-Law Achiever\n\n- **Age**: 20-24\n- **Pain Points**: Need for high grades for graduate school applications, time-constrained with extracurriculars\n- **Goals**: Top percentile performance, efficient study methods\n- **Willingness to Pay**: $15-30/month\n\n## Demand Signals\n\n- Google searches for \"AI tutor\" increased 340% YoY\n- Reddit communities for STEM help have grown 200% since 2023\n- 78% of surveyed students expressed interest in AI-powered study tools\n- University adoption of AI tools increased 150% in the last academic year",
  pricing_intelligence: "## Pricing Strategy Recommendation\n\n### Freemium Model (Recommended)\n- **Free Tier**: 5 AI tutoring sessions/week, basic quiz generation, limited subjects\n- **Student Pro**: $9.99/month - Unlimited sessions, all STEM subjects, progress tracking, adaptive quizzes\n- **Student Premium**: $19.99/month - Everything in Pro + exam prep, study group features, priority AI responses, human tutor access\n- **University License**: $5/student/month (bulk) - Campus-wide access, LMS integration, analytics dashboard\n\n## Competitive Pricing Analysis\n\n- Below Chegg ($15.95) and Coursera ($49-79) to capture price-sensitive students\n- Above free alternatives (Khan Academy) by offering superior AI personalization\n- University bulk pricing creates institutional revenue stream\n- Annual billing discount (20%) to reduce churn\n\n## Revenue Projections (Year 1-3)\n\n- Year 1: $2.4M ARR (20,000 paid users at avg $10/month)\n- Year 2: $12M ARR (80,000 paid users + 5 university contracts)\n- Year 3: $36M ARR (200,000 paid users + 25 university contracts)",
  key_takeaways: [
    "The AI-in-education market is growing at 36% CAGR with $25.7B projected value by 2030, representing massive opportunity",
    "No dominant player exists in AI-adaptive STEM tutoring specifically for college students, creating a clear market gap",
    "Target demographic (18-24 college students) shows 73% willingness to pay for tools that demonstrably improve grades",
    "Freemium pricing at $9.99-19.99/month sits in the sweet spot between free alternatives and expensive incumbents",
    "University bulk licensing ($5/student/month) offers a scalable B2B revenue stream alongside B2C",
    "Mobile-first approach is critical as 67% of college students prefer mobile learning platforms",
  ],
  recommendations: [
    "Launch with a focused MVP targeting 3-5 high-demand STEM subjects (Calculus, Chemistry, Physics, Computer Science, Statistics) rather than trying to cover all subjects",
    "Implement a campus ambassador program at 10-15 universities to drive organic adoption and build network effects within student communities",
    "Partner with 2-3 universities for pilot programs to validate the product and build credibility for broader institutional sales",
    "Invest heavily in the adaptive AI engine as the core differentiator -- this is the primary gap in the market that competitors have not filled",
    "Build social/collaborative features (study groups, peer challenges) to increase engagement and create switching costs",
    "Target a $2M seed round to fund 12 months of development and initial market penetration, aiming for 5,000 active users within 6 months of launch",
  ],
}

const SAMPLE_STORED_REPORTS: StoredReport[] = [
  {
    id: "sample_1",
    report_title: "Market Analysis: AI-Powered Tutoring Platform for STEM Students",
    industry: "EdTech",
    geography: "North America",
    business_idea: "An AI-powered tutoring platform for college students",
    date: new Date(Date.now() - 86400000).toISOString(),
    status: 'completed',
    data: SAMPLE_REPORT,
  },
  {
    id: "sample_2",
    report_title: "FinTech Micro-Investing App for Gen Z",
    industry: "FinTech",
    geography: "Global",
    business_idea: "A micro-investing app targeting Gen Z with social features",
    date: new Date(Date.now() - 172800000).toISOString(),
    status: 'completed',
    data: { ...SAMPLE_REPORT, report_title: "FinTech Micro-Investing App for Gen Z" },
  },
  {
    id: "sample_3",
    report_title: "Sustainable Fashion Marketplace Analysis",
    industry: "E-Commerce / Fashion",
    geography: "Europe",
    business_idea: "A marketplace for sustainable and second-hand fashion brands",
    date: new Date(Date.now() - 432000000).toISOString(),
    status: 'completed',
    data: { ...SAMPLE_REPORT, report_title: "Sustainable Fashion Marketplace Analysis" },
  },
]

// ==================== HELPERS ====================

function parseAgentResponse(result: AIAgentResponse): MarketReport | null {
  if (!result.success) return null

  let data: unknown = result?.response?.result

  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      const match = (data as string).match(/```json\s*\n?([\s\S]*?)\n?```/)
      if (match) {
        try { data = JSON.parse(match[1]) } catch { return null }
      } else {
        return null
      }
    }
  }

  if (data && typeof data === 'object') {
    const d = data as Record<string, unknown>
    if (d?.result && typeof d.result === 'object') {
      data = d.result
    }
    if (d?.response && typeof (d.response as Record<string, unknown>)?.result === 'object') {
      data = (d.response as Record<string, unknown>).result
    }
  }

  return data as MarketReport
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-[hsl(160,20%,95%)]">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-[hsl(160,20%,95%)]">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-[hsl(160,20%,95%)]">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm text-[hsl(160,15%,75%)] leading-relaxed">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm text-[hsl(160,15%,75%)] leading-relaxed">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-[hsl(160,15%,75%)] leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold text-[hsl(160,20%,95%)]">{part}</strong> : part
  )
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return 'Unknown date'
  }
}

function getReportsFromStorage(): StoredReport[] {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveReportsToStorage(reports: StoredReport[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports))
  } catch {
    // Storage full or unavailable
  }
}

// ==================== SECTION ICONS CONFIG ====================
const REPORT_SECTIONS = [
  { key: 'executive_summary', title: 'Executive Summary', icon: HiOutlineSparkles, color: 'bg-[hsl(160,75%,50%)]' },
  { key: 'market_size_and_trends', title: 'Market Size & Growth Trends', icon: HiOutlinePresentationChartLine, color: 'bg-[hsl(142,65%,45%)]' },
  { key: 'competitive_landscape', title: 'Competitive Landscape', icon: HiOutlineBuildingOffice2, color: 'bg-[hsl(180,55%,50%)]' },
  { key: 'pricing_intelligence', title: 'Pricing Intelligence', icon: HiOutlineCurrencyDollar, color: 'bg-[hsl(120,50%,50%)]' },
  { key: 'customer_insights', title: 'Customer Personas & Demand Insights', icon: HiOutlineUserGroup, color: 'bg-[hsl(200,50%,55%)]' },
] as const

// ==================== ERROR BOUNDARY ====================
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[hsl(160,30%,4%)] text-[hsl(160,20%,95%)]">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-[hsl(160,15%,60%)] mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-[hsl(160,70%,40%)] text-[hsl(160,30%,4%)] rounded-xl text-sm font-semibold"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ==================== SUB-COMPONENTS ====================

function Sidebar({
  currentView,
  onNavigate,
  isOpen,
  onClose,
}: {
  currentView: ViewType
  onNavigate: (view: ViewType) => void
  isOpen: boolean
  onClose: () => void
}) {
  const navItems = [
    { view: 'dashboard' as ViewType, label: 'Dashboard', icon: HiOutlineHome },
    { view: 'history' as ViewType, label: 'Research History', icon: HiOutlineClock },
  ]

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[hsl(160,30%,5%)] border-r border-[hsl(160,22%,12%)] flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="p-5 flex items-center gap-3 border-b border-[hsl(160,22%,12%)]">
          <div className="w-9 h-9 rounded-xl bg-[hsl(160,70%,40%)] flex items-center justify-center">
            <HiOutlineChartBarSquare className="w-5 h-5 text-[hsl(160,30%,4%)]" />
          </div>
          <div>
            <h1 className="font-bold text-[hsl(160,20%,95%)] tracking-tight text-base">MarketScout AI</h1>
            <p className="text-[10px] text-[hsl(160,15%,60%)] tracking-wide uppercase">Market Intelligence</p>
          </div>
          <button onClick={onClose} className="ml-auto lg:hidden text-[hsl(160,15%,60%)] hover:text-[hsl(160,20%,95%)]">
            <HiOutlineXMark className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const isActive = currentView === item.view || (item.view === 'dashboard' && currentView === 'report')
            return (
              <button
                key={item.view}
                onClick={() => { onNavigate(item.view); onClose() }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-[hsl(160,22%,12%)] text-[hsl(160,70%,40%)]' : 'text-[hsl(160,15%,60%)] hover:bg-[hsl(160,22%,12%)] hover:text-[hsl(160,20%,95%)]'}`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="p-4 border-t border-[hsl(160,22%,12%)]">
          <div className="space-y-2">
            <p className="text-[10px] text-[hsl(160,15%,60%)] uppercase tracking-wider font-semibold">Powered by</p>
            {AGENTS.map((agent) => (
              <div key={agent.id} className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[hsl(160,70%,40%)] mt-1.5 shrink-0" />
                <div>
                  <p className="text-[11px] text-[hsl(160,20%,85%)] leading-tight">{agent.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </>
  )
}

function LoadingOverlay({ step }: { step: number }) {
  const progressPercent = ((step + 1) / LOADING_MESSAGES.length) * 100

  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="relative w-20 h-20 mx-auto">
          <div className="absolute inset-0 rounded-full border-4 border-[hsl(160,22%,15%)]" />
          <div className="absolute inset-0 rounded-full border-4 border-t-[hsl(160,70%,40%)] animate-spin" />
          <div className="absolute inset-3 rounded-full bg-[hsl(160,30%,6%)] flex items-center justify-center">
            <HiOutlineMagnifyingGlass className="w-6 h-6 text-[hsl(160,70%,40%)]" />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-bold text-[hsl(160,20%,95%)] tracking-tight">Researching Your Market</h2>
          <p className="text-sm text-[hsl(160,70%,40%)] font-medium min-h-[20px]">
            {LOADING_MESSAGES[step] ?? LOADING_MESSAGES[0]}
          </p>
        </div>

        <div className="space-y-2">
          <Progress value={progressPercent} className="h-1.5 bg-[hsl(160,22%,15%)]" />
          <div className="flex justify-between text-[10px] text-[hsl(160,15%,60%)]">
            <span>Step {step + 1} of {LOADING_MESSAGES.length}</span>
            <span>{Math.round(progressPercent)}%</span>
          </div>
        </div>

        <p className="text-xs text-[hsl(160,15%,60%)]">
          This typically takes 2-4 minutes. Our AI agents are analyzing industry trends, competitive landscape, customer segments, and pricing data.
        </p>

        <div className="grid grid-cols-2 gap-2 pt-2">
          {LOADING_MESSAGES.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all ${idx <= step ? 'bg-[hsl(160,22%,12%)] text-[hsl(160,70%,40%)]' : 'bg-[hsl(160,30%,6%)] text-[hsl(160,15%,45%)]'}`}
            >
              {idx < step ? (
                <HiOutlineCheckCircle className="w-3.5 h-3.5 shrink-0" />
              ) : idx === step ? (
                <div className="w-3.5 h-3.5 rounded-full border-2 border-t-[hsl(160,70%,40%)] border-[hsl(160,22%,15%)] animate-spin shrink-0" />
              ) : (
                <div className="w-3.5 h-3.5 rounded-full border border-[hsl(160,22%,15%)] shrink-0" />
              )}
              <span className="truncate">{msg.replace('...', '')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ReportSection({
  title,
  content,
  icon: Icon,
  accentColor,
  defaultOpen,
}: {
  title: string
  content: string
  icon: React.ComponentType<{ className?: string }>
  accentColor: string
  defaultOpen: boolean
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className={`bg-[hsl(160,30%,6%)] border-[hsl(160,22%,15%)] overflow-hidden rounded-xl`}>
        <div className={`absolute left-0 top-0 bottom-0 w-1 ${accentColor}`} style={{ position: 'absolute' }} />
        <CollapsibleTrigger asChild>
          <button className="w-full text-left">
            <CardHeader className="pl-5 pr-4 py-4 flex flex-row items-center justify-between hover:bg-[hsl(160,22%,10%)] transition-colors">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg ${accentColor} bg-opacity-20 flex items-center justify-center`}>
                  <Icon className="w-4 h-4 text-[hsl(160,70%,40%)]" />
                </div>
                <CardTitle className="text-sm font-semibold text-[hsl(160,20%,95%)] tracking-tight">{title}</CardTitle>
              </div>
              {isOpen ? (
                <HiOutlineChevronUp className="w-4 h-4 text-[hsl(160,15%,60%)]" />
              ) : (
                <HiOutlineChevronDown className="w-4 h-4 text-[hsl(160,15%,60%)]" />
              )}
            </CardHeader>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pl-5 pr-4 pb-4 pt-0">
            <Separator className="mb-4 bg-[hsl(160,22%,15%)]" />
            {renderMarkdown(content ?? '')}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

function ReportView({
  report,
  onBack,
  onNewResearch,
}: {
  report: StoredReport
  onBack: () => void
  onNewResearch: () => void
}) {
  const data = report.data
  const keyTakeaways = Array.isArray(data?.key_takeaways) ? data.key_takeaways : []
  const recommendations = Array.isArray(data?.recommendations) ? data.recommendations : []

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Sticky Header */}
      <div className="sticky top-0 z-30 bg-[hsl(160,30%,5%)] border-b border-[hsl(160,22%,12%)] px-6 py-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-[hsl(160,20%,95%)] tracking-tight truncate">
              {data?.report_title ?? 'Market Report'}
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <Badge className="bg-[hsl(160,22%,15%)] text-[hsl(160,70%,40%)] border-0 text-[10px]">
                {report.industry}
              </Badge>
              <span className="text-xs text-[hsl(160,15%,60%)]">{formatDate(report.date)}</span>
              {report.geography && (
                <span className="text-xs text-[hsl(160,15%,60%)] flex items-center gap-1">
                  <HiOutlineGlobeAlt className="w-3 h-3" /> {report.geography}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {report.pdf_url ? (
              <a href={report.pdf_url} target="_blank" rel="noopener noreferrer">
                <Button size="sm" className="bg-[hsl(160,70%,40%)] text-[hsl(160,30%,4%)] hover:bg-[hsl(160,70%,35%)] rounded-xl text-xs font-semibold">
                  <HiOutlineArrowDownTray className="w-4 h-4 mr-1.5" /> Download PDF
                </Button>
              </a>
            ) : (
              <Button size="sm" disabled className="bg-[hsl(160,22%,15%)] text-[hsl(160,15%,45%)] rounded-xl text-xs cursor-not-allowed">
                <HiOutlineArrowDownTray className="w-4 h-4 mr-1.5" /> PDF Unavailable
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={onBack} className="border-[hsl(160,22%,15%)] text-[hsl(160,15%,75%)] hover:bg-[hsl(160,22%,12%)] rounded-xl text-xs">
              <HiOutlineArrowLeft className="w-4 h-4 mr-1.5" /> Back
            </Button>
            <Button size="sm" variant="outline" onClick={onNewResearch} className="border-[hsl(160,22%,15%)] text-[hsl(160,15%,75%)] hover:bg-[hsl(160,22%,12%)] rounded-xl text-xs">
              <HiOutlinePlusCircle className="w-4 h-4 mr-1.5" /> New Research
            </Button>
          </div>
        </div>
      </div>

      {/* Report Content */}
      <ScrollArea className="flex-1">
        <div className="max-w-4xl mx-auto p-6 space-y-4">
          {/* Sections */}
          {REPORT_SECTIONS.map((section, idx) => {
            const content = data?.[section.key as keyof MarketReport]
            if (typeof content !== 'string') return null
            return (
              <ReportSection
                key={section.key}
                title={section.title}
                content={content}
                icon={section.icon}
                accentColor={section.color}
                defaultOpen={idx === 0}
              />
            )
          })}

          {/* Key Takeaways */}
          <Card className="bg-[hsl(160,30%,6%)] border-[hsl(160,22%,15%)] rounded-xl overflow-hidden relative">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[hsl(160,75%,50%)]" />
            <CardHeader className="pl-5 pr-4 py-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[hsl(160,75%,50%)] bg-opacity-20 flex items-center justify-center">
                  <HiOutlineLightBulb className="w-4 h-4 text-[hsl(160,70%,40%)]" />
                </div>
                <CardTitle className="text-sm font-semibold text-[hsl(160,20%,95%)] tracking-tight">Key Takeaways</CardTitle>
                {keyTakeaways.length > 0 && (
                  <Badge className="bg-[hsl(160,22%,15%)] text-[hsl(160,70%,40%)] border-0 text-[10px]">{keyTakeaways.length}</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="pl-5 pr-4 pb-4 pt-0">
              <Separator className="mb-4 bg-[hsl(160,22%,15%)]" />
              {keyTakeaways.length > 0 ? (
                <ol className="space-y-3">
                  {keyTakeaways.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[hsl(160,22%,12%)] flex items-center justify-center shrink-0 mt-0.5">
                        <HiOutlineCheckCircle className="w-4 h-4 text-[hsl(160,75%,50%)]" />
                      </div>
                      <p className="text-sm text-[hsl(160,15%,75%)] leading-relaxed">{formatInline(item)}</p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-[hsl(160,15%,45%)]">No key takeaways available.</p>
              )}
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card className="bg-[hsl(160,30%,6%)] border-[hsl(160,22%,15%)] rounded-xl overflow-hidden relative">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[hsl(142,65%,45%)]" />
            <CardHeader className="pl-5 pr-4 py-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[hsl(142,65%,45%)] bg-opacity-20 flex items-center justify-center">
                  <HiOutlineArrowRight className="w-4 h-4 text-[hsl(142,65%,45%)]" />
                </div>
                <CardTitle className="text-sm font-semibold text-[hsl(160,20%,95%)] tracking-tight">Actionable Recommendations</CardTitle>
                {recommendations.length > 0 && (
                  <Badge className="bg-[hsl(160,22%,15%)] text-[hsl(142,65%,45%)] border-0 text-[10px]">{recommendations.length}</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="pl-5 pr-4 pb-4 pt-0">
              <Separator className="mb-4 bg-[hsl(160,22%,15%)]" />
              {recommendations.length > 0 ? (
                <ol className="space-y-3">
                  {recommendations.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-lg bg-[hsl(160,22%,12%)] flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold text-[hsl(142,65%,45%)]">
                        {idx + 1}
                      </div>
                      <p className="text-sm text-[hsl(160,15%,75%)] leading-relaxed">{formatInline(item)}</p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-[hsl(160,15%,45%)]">No recommendations available.</p>
              )}
            </CardContent>
          </Card>

          {/* Agent Info */}
          <Card className="bg-[hsl(160,30%,6%)] border-[hsl(160,22%,15%)] rounded-xl">
            <CardContent className="p-4">
              <p className="text-[10px] text-[hsl(160,15%,45%)] uppercase tracking-wider font-semibold mb-2">Agents Used</p>
              <div className="flex flex-wrap gap-2">
                {AGENTS.map((agent) => (
                  <div key={agent.id} className="flex items-center gap-1.5 px-2.5 py-1 bg-[hsl(160,22%,10%)] rounded-lg">
                    <div className="w-1.5 h-1.5 rounded-full bg-[hsl(160,70%,40%)]" />
                    <span className="text-[11px] text-[hsl(160,15%,65%)]">{agent.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="h-6" />
        </div>
      </ScrollArea>
    </div>
  )
}

function HistoryView({
  reports,
  onSelectReport,
  onDeleteReport,
  sampleMode,
}: {
  reports: StoredReport[]
  onSelectReport: (report: StoredReport) => void
  onDeleteReport: (id: string) => void
  sampleMode: boolean
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const displayReports = sampleMode && reports.length === 0 ? SAMPLE_STORED_REPORTS : reports
  const filtered = displayReports.filter((r) => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      (r.report_title ?? '').toLowerCase().includes(q) ||
      (r.industry ?? '').toLowerCase().includes(q) ||
      (r.business_idea ?? '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-6">
      <div className="max-w-4xl mx-auto w-full space-y-4 flex flex-col flex-1 overflow-hidden">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[hsl(160,20%,95%)] tracking-tight">Research History</h2>
          <Badge className="bg-[hsl(160,22%,15%)] text-[hsl(160,70%,40%)] border-0 text-xs">
            {filtered.length} report{filtered.length !== 1 ? 's' : ''}
          </Badge>
        </div>

        <div className="relative">
          <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(160,15%,45%)]" />
          <Input
            placeholder="Search reports by title, industry, or idea..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-[hsl(160,22%,20%)] border-[hsl(160,22%,15%)] text-[hsl(160,20%,95%)] placeholder:text-[hsl(160,15%,40%)] rounded-xl h-10 text-sm focus:ring-[hsl(160,70%,40%)] focus:border-[hsl(160,70%,40%)]"
          />
        </div>

        <ScrollArea className="flex-1">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <HiOutlineDocumentText className="w-12 h-12 text-[hsl(160,15%,25%)] mx-auto mb-3" />
              <p className="text-sm text-[hsl(160,15%,45%)]">
                {searchQuery ? 'No reports match your search.' : 'No reports yet -- start your first market research!'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((report) => (
                <Card
                  key={report.id}
                  className="bg-[hsl(160,30%,6%)] border-[hsl(160,22%,15%)] rounded-xl hover:border-[hsl(160,22%,25%)] transition-colors cursor-pointer group"
                  onClick={() => onSelectReport(report)}
                >
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-[hsl(160,20%,95%)] truncate tracking-tight">
                        {report.report_title ?? 'Untitled Report'}
                      </h3>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge className="bg-[hsl(160,22%,12%)] text-[hsl(160,70%,40%)] border-0 text-[10px]">
                          {report.industry}
                        </Badge>
                        <span className="text-[11px] text-[hsl(160,15%,50%)] flex items-center gap-1">
                          <HiOutlineGlobeAlt className="w-3 h-3" />{report.geography}
                        </span>
                        <span className="text-[11px] text-[hsl(160,15%,50%)]">{formatDate(report.date)}</span>
                        <Badge className="bg-[hsl(160,50%,15%)] text-[hsl(160,75%,50%)] border-0 text-[10px]">
                          Completed
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      {deleteConfirm === report.id ? (
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button
                            size="sm"
                            className="bg-[hsl(0,63%,31%)] text-white hover:bg-[hsl(0,63%,25%)] rounded-lg text-[10px] h-7 px-2"
                            onClick={(e) => { e.stopPropagation(); onDeleteReport(report.id); setDeleteConfirm(null) }}
                          >
                            Delete
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-[hsl(160,22%,15%)] text-[hsl(160,15%,60%)] hover:bg-[hsl(160,22%,12%)] rounded-lg text-[10px] h-7 px-2"
                            onClick={(e) => { e.stopPropagation(); setDeleteConfirm(null) }}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <button
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-[hsl(160,15%,45%)] hover:text-[hsl(0,63%,50%)]"
                          onClick={(e) => { e.stopPropagation(); setDeleteConfirm(report.id) }}
                        >
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      )}
                      <HiOutlineChevronDown className="w-4 h-4 text-[hsl(160,15%,35%)] -rotate-90" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  )
}

// ==================== MAIN PAGE ====================
export default function Page() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard')
  const [isLoading, setIsLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)
  const [currentReport, setCurrentReport] = useState<StoredReport | null>(null)
  const [reports, setReports] = useState<StoredReport[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const [formData, setFormData] = useState<FormData>({
    businessIdea: '',
    targetIndustry: '',
    geography: 'Global',
    competitors: '',
    focusAreas: '',
  })
  const [formErrors, setFormErrors] = useState<FormErrors>({})

  const loadingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Load reports from localStorage on mount
  useEffect(() => {
    setReports(getReportsFromStorage())
  }, [])

  // Loading step cycling
  useEffect(() => {
    if (isLoading) {
      setLoadingStep(0)
      loadingIntervalRef.current = setInterval(() => {
        setLoadingStep((prev) => (prev < LOADING_MESSAGES.length - 1 ? prev + 1 : prev))
      }, 3000)
    } else {
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current)
        loadingIntervalRef.current = null
      }
    }
    return () => {
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current)
      }
    }
  }, [isLoading])

  // Sample mode: populate form
  useEffect(() => {
    if (sampleMode) {
      setFormData(SAMPLE_FORM)
    } else {
      setFormData({
        businessIdea: '',
        targetIndustry: '',
        geography: 'Global',
        competitors: '',
        focusAreas: '',
      })
    }
  }, [sampleMode])

  const validateForm = useCallback((): boolean => {
    const errors: FormErrors = {}
    if (!formData.businessIdea.trim()) {
      errors.businessIdea = 'Please describe your business idea'
    }
    if (!formData.targetIndustry.trim()) {
      errors.targetIndustry = 'Please specify the target industry'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }, [formData])

  const handleSubmit = useCallback(async () => {
    if (!validateForm()) return

    setErrorMessage(null)
    setIsLoading(true)
    setActiveAgentId(MANAGER_AGENT_ID)

    const message = `Research the following business idea:
Business Idea: ${formData.businessIdea}
Target Industry: ${formData.targetIndustry}
Geography: ${formData.geography || 'Global'}
Known Competitors: ${formData.competitors || 'None specified'}
Focus Areas: ${formData.focusAreas || 'General market analysis'}`

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID)
      setActiveAgentId(null)

      const parsed = parseAgentResponse(result)

      if (!parsed) {
        setIsLoading(false)
        setErrorMessage(result?.error ?? 'Failed to parse the market research report. The agent may have returned an unexpected format. Please try again.')
        return
      }

      // Extract PDF URL if available
      const artifactFiles = Array.isArray(result?.module_outputs?.artifact_files)
        ? result.module_outputs!.artifact_files
        : []
      const pdfUrl = artifactFiles.length > 0 ? artifactFiles[0]?.file_url : undefined

      const storedReport: StoredReport = {
        id: Date.now().toString(),
        report_title: parsed.report_title ?? 'Market Research Report',
        industry: formData.targetIndustry,
        geography: formData.geography,
        business_idea: formData.businessIdea,
        date: new Date().toISOString(),
        status: 'completed',
        data: parsed,
        pdf_url: pdfUrl,
      }

      const updatedReports = [storedReport, ...reports]
      setReports(updatedReports)
      saveReportsToStorage(updatedReports)

      setCurrentReport(storedReport)
      setCurrentView('report')
      setIsLoading(false)

      // Reset form
      setFormData({
        businessIdea: '',
        targetIndustry: '',
        geography: 'Global',
        competitors: '',
        focusAreas: '',
      })
      setSampleMode(false)
      setFormErrors({})
    } catch (err) {
      setActiveAgentId(null)
      setIsLoading(false)
      setErrorMessage(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.')
    }
  }, [formData, reports, validateForm])

  const handleSelectReport = useCallback((report: StoredReport) => {
    setCurrentReport(report)
    setCurrentView('report')
  }, [])

  const handleDeleteReport = useCallback((id: string) => {
    const updated = reports.filter((r) => r.id !== id)
    setReports(updated)
    saveReportsToStorage(updated)
    if (currentReport?.id === id) {
      setCurrentReport(null)
      setCurrentView('dashboard')
    }
  }, [reports, currentReport])

  const handleNewResearch = useCallback(() => {
    setCurrentReport(null)
    setCurrentView('dashboard')
    setErrorMessage(null)
  }, [])

  const handleNavigate = useCallback((view: ViewType) => {
    setCurrentView(view)
    setErrorMessage(null)
  }, [])

  const displayReportsForSidebar = sampleMode && reports.length === 0 ? SAMPLE_STORED_REPORTS : reports

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[hsl(160,30%,4%)] text-[hsl(160,20%,95%)] font-sans flex">
        {/* Sidebar */}
        <Sidebar
          currentView={currentView}
          onNavigate={handleNavigate}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden min-h-screen">
          {/* Top Bar */}
          <header className="h-14 border-b border-[hsl(160,22%,12%)] bg-[hsl(160,30%,5%)] flex items-center justify-between px-4 shrink-0">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-[hsl(160,15%,60%)] hover:text-[hsl(160,20%,95%)]"
              >
                <HiOutlineBars3 className="w-5 h-5" />
              </button>
              <h2 className="text-sm font-semibold text-[hsl(160,20%,95%)] tracking-tight">
                {currentView === 'dashboard' ? 'Research Dashboard' : currentView === 'report' ? 'Report View' : 'Research History'}
              </h2>
              {activeAgentId && (
                <Badge className="bg-[hsl(160,70%,40%)] text-[hsl(160,30%,4%)] border-0 text-[10px] animate-pulse">
                  Agent Working...
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-[hsl(160,15%,60%)] cursor-pointer">
                Sample Data
              </Label>
              <Switch
                id="sample-toggle"
                checked={sampleMode}
                onCheckedChange={setSampleMode}
                className="data-[state=checked]:bg-[hsl(160,70%,40%)] data-[state=unchecked]:bg-[hsl(160,22%,20%)]"
              />
            </div>
          </header>

          {/* View Content */}
          {isLoading ? (
            <LoadingOverlay step={loadingStep} />
          ) : currentView === 'report' && currentReport ? (
            <ReportView
              report={currentReport}
              onBack={() => setCurrentView('dashboard')}
              onNewResearch={handleNewResearch}
            />
          ) : currentView === 'history' ? (
            <HistoryView
              reports={reports}
              onSelectReport={handleSelectReport}
              onDeleteReport={handleDeleteReport}
              sampleMode={sampleMode}
            />
          ) : (
            /* Dashboard View */
            <ScrollArea className="flex-1">
              <div className="p-6">
                <div className="max-w-6xl mx-auto">
                  {/* Error Message */}
                  {errorMessage && (
                    <Card className="mb-6 bg-[hsl(0,30%,10%)] border-[hsl(0,40%,25%)] rounded-xl">
                      <CardContent className="p-4 flex items-start gap-3">
                        <HiOutlineExclamationTriangle className="w-5 h-5 text-[hsl(0,63%,50%)] shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-[hsl(0,60%,70%)]">Research Failed</p>
                          <p className="text-xs text-[hsl(0,40%,60%)] mt-1">{errorMessage}</p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => { setErrorMessage(null); handleSubmit() }}
                          className="bg-[hsl(0,63%,31%)] text-white hover:bg-[hsl(0,63%,25%)] rounded-xl text-xs shrink-0"
                        >
                          <HiOutlineArrowPath className="w-3.5 h-3.5 mr-1" /> Retry
                        </Button>
                      </CardContent>
                    </Card>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    {/* Left Column: Research Brief Form */}
                    <div className="lg:col-span-3">
                      <Card className="bg-[hsl(160,30%,6%)] border-[hsl(160,22%,15%)] rounded-xl">
                        <CardHeader className="pb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[hsl(160,70%,40%)] bg-opacity-15 flex items-center justify-center">
                              <HiOutlineMagnifyingGlass className="w-5 h-5 text-[hsl(160,70%,40%)]" />
                            </div>
                            <div>
                              <CardTitle className="text-lg font-bold text-[hsl(160,20%,95%)] tracking-tight">Research Brief</CardTitle>
                              <p className="text-xs text-[hsl(160,15%,55%)] mt-0.5">Fill in the details below to generate a comprehensive market report</p>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-5">
                          {/* Business Idea */}
                          <div className="space-y-1.5">
                            <Label className="text-sm font-semibold text-[hsl(160,20%,85%)]">
                              Business Idea <span className="text-[hsl(0,63%,50%)]">*</span>
                            </Label>
                            <Textarea
                              placeholder="Describe your business idea, product, or service..."
                              value={formData.businessIdea}
                              onChange={(e) => {
                                setFormData(prev => ({ ...prev, businessIdea: e.target.value.slice(0, 500) }))
                                if (formErrors.businessIdea) setFormErrors(prev => ({ ...prev, businessIdea: undefined }))
                              }}
                              rows={5}
                              maxLength={500}
                              className="bg-[hsl(160,22%,20%)] border-[hsl(160,22%,15%)] text-[hsl(160,20%,95%)] placeholder:text-[hsl(160,15%,35%)] rounded-xl resize-none focus:ring-[hsl(160,70%,40%)] focus:border-[hsl(160,70%,40%)] text-sm"
                            />
                            <div className="flex items-center justify-between">
                              {formErrors.businessIdea ? (
                                <p className="text-xs text-[hsl(0,63%,50%)]">{formErrors.businessIdea}</p>
                              ) : (
                                <span />
                              )}
                              <span className="text-[10px] text-[hsl(160,15%,40%)]">{formData.businessIdea.length}/500</span>
                            </div>
                          </div>

                          {/* Target Industry */}
                          <div className="space-y-1.5">
                            <Label className="text-sm font-semibold text-[hsl(160,20%,85%)]">
                              Target Industry <span className="text-[hsl(0,63%,50%)]">*</span>
                            </Label>
                            <Input
                              placeholder="e.g., EdTech, FinTech, Healthcare, SaaS..."
                              value={formData.targetIndustry}
                              onChange={(e) => {
                                setFormData(prev => ({ ...prev, targetIndustry: e.target.value }))
                                if (formErrors.targetIndustry) setFormErrors(prev => ({ ...prev, targetIndustry: undefined }))
                              }}
                              className="bg-[hsl(160,22%,20%)] border-[hsl(160,22%,15%)] text-[hsl(160,20%,95%)] placeholder:text-[hsl(160,15%,35%)] rounded-xl h-10 text-sm focus:ring-[hsl(160,70%,40%)] focus:border-[hsl(160,70%,40%)]"
                            />
                            {formErrors.targetIndustry && (
                              <p className="text-xs text-[hsl(0,63%,50%)]">{formErrors.targetIndustry}</p>
                            )}
                          </div>

                          {/* Geography */}
                          <div className="space-y-1.5">
                            <Label className="text-sm font-semibold text-[hsl(160,20%,85%)]">Target Geography</Label>
                            <Select
                              value={formData.geography}
                              onValueChange={(val) => setFormData(prev => ({ ...prev, geography: val }))}
                            >
                              <SelectTrigger className="bg-[hsl(160,22%,20%)] border-[hsl(160,22%,15%)] text-[hsl(160,20%,95%)] rounded-xl h-10 text-sm focus:ring-[hsl(160,70%,40%)]">
                                <SelectValue placeholder="Select geography" />
                              </SelectTrigger>
                              <SelectContent className="bg-[hsl(160,30%,8%)] border-[hsl(160,22%,15%)] text-[hsl(160,20%,95%)] rounded-xl">
                                <SelectItem value="Global">Global</SelectItem>
                                <SelectItem value="North America">North America</SelectItem>
                                <SelectItem value="Europe">Europe</SelectItem>
                                <SelectItem value="Asia Pacific">Asia Pacific</SelectItem>
                                <SelectItem value="Latin America">Latin America</SelectItem>
                                <SelectItem value="Middle East & Africa">Middle East & Africa</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Known Competitors */}
                          <div className="space-y-1.5">
                            <Label className="text-sm font-semibold text-[hsl(160,20%,85%)]">Known Competitors</Label>
                            <Input
                              placeholder="e.g., Competitor A, Competitor B (comma-separated)"
                              value={formData.competitors}
                              onChange={(e) => setFormData(prev => ({ ...prev, competitors: e.target.value }))}
                              className="bg-[hsl(160,22%,20%)] border-[hsl(160,22%,15%)] text-[hsl(160,20%,95%)] placeholder:text-[hsl(160,15%,35%)] rounded-xl h-10 text-sm focus:ring-[hsl(160,70%,40%)] focus:border-[hsl(160,70%,40%)]"
                            />
                          </div>

                          {/* Focus Areas */}
                          <div className="space-y-1.5">
                            <Label className="text-sm font-semibold text-[hsl(160,20%,85%)]">Focus Areas</Label>
                            <Textarea
                              placeholder="Any specific questions or areas you'd like the research to focus on?"
                              value={formData.focusAreas}
                              onChange={(e) => setFormData(prev => ({ ...prev, focusAreas: e.target.value }))}
                              rows={3}
                              className="bg-[hsl(160,22%,20%)] border-[hsl(160,22%,15%)] text-[hsl(160,20%,95%)] placeholder:text-[hsl(160,15%,35%)] rounded-xl resize-none focus:ring-[hsl(160,70%,40%)] focus:border-[hsl(160,70%,40%)] text-sm"
                            />
                          </div>

                          {/* Submit Button */}
                          <Button
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className="w-full h-12 bg-[hsl(160,70%,40%)] text-[hsl(160,30%,4%)] hover:bg-[hsl(160,70%,35%)] rounded-xl font-bold text-sm tracking-tight transition-all"
                          >
                            <HiOutlineSparkles className="w-5 h-5 mr-2" />
                            Generate Market Report
                          </Button>

                          <p className="text-center text-[10px] text-[hsl(160,15%,40%)]">
                            Our AI agents will analyze industry trends, competitive landscape, customer segments, and pricing data
                          </p>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Right Column: Recent Research */}
                    <div className="lg:col-span-2">
                      <Card className="bg-[hsl(160,30%,6%)] border-[hsl(160,22%,15%)] rounded-xl">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-bold text-[hsl(160,20%,95%)] tracking-tight flex items-center gap-2">
                              <HiOutlineClock className="w-4 h-4 text-[hsl(160,70%,40%)]" />
                              Recent Research
                            </CardTitle>
                            {displayReportsForSidebar.length > 0 && (
                              <button
                                onClick={() => setCurrentView('history')}
                                className="text-[10px] text-[hsl(160,70%,40%)] hover:text-[hsl(160,70%,50%)] font-medium"
                              >
                                View All
                              </button>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0 space-y-2">
                          {displayReportsForSidebar.length === 0 ? (
                            <div className="text-center py-10">
                              <HiOutlineDocumentText className="w-10 h-10 text-[hsl(160,15%,20%)] mx-auto mb-3" />
                              <p className="text-sm text-[hsl(160,15%,45%)] font-medium">No reports yet</p>
                              <p className="text-xs text-[hsl(160,15%,35%)] mt-1">Start your first market research!</p>
                            </div>
                          ) : (
                            displayReportsForSidebar.slice(0, 5).map((report) => (
                              <button
                                key={report.id}
                                onClick={() => handleSelectReport(report)}
                                className="w-full text-left p-3 rounded-xl bg-[hsl(160,22%,10%)] hover:bg-[hsl(160,22%,12%)] transition-colors group"
                              >
                                <h4 className="text-xs font-semibold text-[hsl(160,20%,90%)] truncate tracking-tight group-hover:text-[hsl(160,70%,40%)] transition-colors">
                                  {report.report_title ?? 'Untitled'}
                                </h4>
                                <div className="flex items-center gap-2 mt-1.5">
                                  <Badge className="bg-[hsl(160,22%,15%)] text-[hsl(160,70%,40%)] border-0 text-[9px] px-1.5 py-0">
                                    {report.industry}
                                  </Badge>
                                  <span className="text-[10px] text-[hsl(160,15%,45%)]">{formatDate(report.date)}</span>
                                  <Badge className="bg-[hsl(160,50%,15%)] text-[hsl(160,75%,50%)] border-0 text-[9px] px-1.5 py-0 ml-auto">
                                    Completed
                                  </Badge>
                                </div>
                              </button>
                            ))
                          )}
                        </CardContent>
                      </Card>

                      {/* Agent Info Card */}
                      <Card className="bg-[hsl(160,30%,6%)] border-[hsl(160,22%,15%)] rounded-xl mt-4">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-bold text-[hsl(160,20%,95%)] tracking-tight flex items-center gap-2">
                            <HiOutlineSparkles className="w-4 h-4 text-[hsl(160,70%,40%)]" />
                            AI Research Agents
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0 space-y-2">
                          {AGENTS.map((agent) => (
                            <div
                              key={agent.id}
                              className={`flex items-start gap-2.5 p-2 rounded-lg transition-colors ${activeAgentId === agent.id ? 'bg-[hsl(160,22%,12%)]' : ''}`}
                            >
                              <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${activeAgentId === agent.id ? 'bg-[hsl(160,70%,40%)] animate-pulse' : 'bg-[hsl(160,22%,25%)]'}`} />
                              <div>
                                <p className={`text-[11px] font-medium leading-tight ${activeAgentId === agent.id ? 'text-[hsl(160,70%,40%)]' : 'text-[hsl(160,20%,80%)]'}`}>
                                  {agent.name}
                                </p>
                                <p className="text-[10px] text-[hsl(160,15%,45%)] leading-tight mt-0.5">{agent.purpose}</p>
                              </div>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>
          )}
        </div>
      </div>
    </ErrorBoundary>
  )
}
