'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
    LayoutDashboard,
    BarChart3,
    Settings,
    LogOut,
    Activity,
    PlaySquare,
    SlidersHorizontal,
    FolderOpen,
    FileText,
    Plug,
    Search,
    TrendingUp,
    Network,
    UserCheck,
    Plus,
    Sun,
    Moon,
    Sparkles,
    PanelLeftClose,
    PanelLeftOpen,
    Menu,
    X,
    Bell,
    Target,
} from 'lucide-react'

import AIAgentWindow from './AIAgentWindow'
import CommandPalette from './CommandPalette'
import InvestorModeOverlay from './InvestorModeOverlay'

// `sample: true` pages still show illustrative figures, not the user's own data.
// Only the shared demo accounts see them; real accounts get a clean workspace.
type NavItem = { href: string; icon: typeof LayoutDashboard; label: string; sample?: boolean }
const navSections: { id: string; title: string; railIcon: typeof LayoutDashboard; items: NavItem[] }[] = [
    {
        id: 'score',
        title: 'The Score',
        railIcon: LayoutDashboard,
        items: [
            { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
            { href: '/dashboard/gtm', icon: Target, label: 'GTM Intelligence' },
            { href: '/dashboard/pulse', icon: Activity, label: 'The Pulse', sample: true },
        ],
    },
    {
        id: 'math',
        title: 'The Math',
        railIcon: BarChart3,
        items: [
            { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics', sample: true },
            { href: '/dashboard/cohort-dvr', icon: PlaySquare, label: 'Cohort DVR', sample: true },
            { href: '/dashboard/simulator', icon: SlidersHorizontal, label: 'Simulator', sample: true },
        ],
    },
    {
        id: 'proof',
        title: 'The Proof',
        railIcon: TrendingUp,
        items: [
            { href: '/dashboard/benchmarks', icon: TrendingUp, label: 'Benchmarks', sample: true },
            { href: '/dashboard/data-room', icon: FolderOpen, label: 'Live Data Room', sample: true },
            { href: '/dashboard/investors', icon: UserCheck, label: 'Investor Access' },
            { href: '/dashboard/pmf-report', icon: FileText, label: 'PMF Report', sample: true },
            { href: '/dashboard/investor-api', icon: Network, label: 'Investor API', sample: true },
        ],
    },
    {
        id: 'workspace',
        title: 'Workspace',
        railIcon: Plug,
        items: [
            { href: '/dashboard/integrations', icon: Plug, label: 'Integrations' },
            { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
        ],
    },
]

const fullWidthPages = ['/dashboard/integrations']

interface DashboardClientLayoutProps {
    children: React.ReactNode
    user: {
        email: string
        name: string
        avatarUrl?: string
        planLabel: string
        isDemo: boolean
    }
}

export default function DashboardClientLayout({ children, user }: DashboardClientLayoutProps) {
    const pathname = usePathname()
    const [userMenuOpen, setUserMenuOpen] = useState(false)
    const [isInvestorModeOpen, setIsInvestorModeOpen] = useState(false)
    const [collapsed, setCollapsed] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const [sidebarTheme, setSidebarTheme] = useState<'light' | 'dark'>('light')

    useEffect(() => {
        try {
            const saved = localStorage.getItem('vd_sidebar_theme_v2')
            if (saved === 'light' || saved === 'dark') setSidebarTheme(saved)
            const savedCol = localStorage.getItem('vd_sidebar_collapsed')
            if (savedCol === 'true') setCollapsed(true)
        } catch {
            // ignore storage errors
        }
    }, [])

    const switchTheme = (mode: 'light' | 'dark') => {
        setSidebarTheme(mode)
        try {
            localStorage.setItem('vd_sidebar_theme_v2', mode)
        } catch {
            // ignore
        }
    }

    const toggleCollapse = () => {
        setCollapsed((prev) => {
            const next = !prev
            try {
                localStorage.setItem('vd_sidebar_collapsed', String(next))
            } catch {
                // ignore
            }
            return next
        })
    }

    const showSidebar = !fullWidthPages.includes(pathname)
    const sections = navSections
        .map((section) => ({ ...section, items: section.items.filter((item) => user.isDemo || !item.sample) }))
        .filter((section) => section.items.length > 0)

    const primaryItems = sections.filter((s) => s.id !== 'workspace').flatMap((s) => s.items)
    const workspaceItems = sections.find((s) => s.id === 'workspace')?.items ?? []
    const paletteItems = sections.flatMap((section) => section.items.map(({ href, label }) => ({ href, label })))

    const initials =
        (user.name || user.email)
            .split(/[\s@._-]+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0]?.toUpperCase())
            .join('') || 'V'

    const isFounding = user.planLabel.toLowerCase().includes('founding')
    const isLight = sidebarTheme === 'light'

    // All-white Velodesk Daylight (default) + Velodesk Obsidian Dark toggle (zero emerald)
    const railBg = isLight
        ? 'bg-white border-zinc-200/80 text-zinc-900'
        : 'bg-[#09090B] border-white/[0.08] text-white'
    const panelBg = isLight
        ? 'bg-white border-zinc-200/80 text-zinc-900'
        : 'bg-[#0E0F12] border-white/[0.08] text-white'
    const railDivider = isLight ? 'bg-zinc-200' : 'bg-white/10'
    const activePill = isLight
        ? 'bg-[#0B0B0C] text-white font-medium shadow-sm'
        : 'bg-white text-[#0B0B0C] font-medium shadow-sm'
    const idleItem = isLight
        ? 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
        : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'

    const sidebarWidthClass = collapsed ? 'lg:w-[72px]' : 'lg:w-[292px]'
    const mainOffsetClass = showSidebar ? (collapsed ? 'lg:ml-[72px]' : 'lg:ml-[292px]') : ''

    const renderSidebarInner = () => (
        <div className="flex h-full w-full overflow-hidden">
            {/* LEFT MINI ICON RAIL (68px) */}
            <div className={`w-[68px] shrink-0 flex flex-col items-center py-5 border-r ${railBg} select-none`}>
                {/* Brand Logo */}
                <Link
                    href="/dashboard"
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center transition mb-7 ${
                        isLight
                            ? 'bg-zinc-950 border-zinc-900 hover:bg-zinc-800'
                            : 'bg-white/10 border-white/15 hover:bg-white/15'
                    }`}
                    title="Velodesk Overview"
                >
                    <img src="/velodesk (2).png" alt="Velodesk" className="w-6 h-6 object-contain" />
                </Link>

                {/* Primary Rail Quick Icons */}
                <div className="flex flex-col items-center gap-3">
                    {sections.slice(0, 3).map((sec) => {
                        const RailIcon = sec.railIcon
                        const isSecActive = sec.items.some((i) => i.href === pathname)
                        const firstHref = sec.items[0]?.href || '/dashboard'
                        return (
                            <Link
                                key={sec.id}
                                href={firstHref}
                                onClick={() => setMobileOpen(false)}
                                title={sec.title}
                                className={`group relative w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                                    isSecActive
                                        ? isLight
                                            ? 'bg-[#0B0B0C] text-white shadow-sm'
                                            : 'bg-white text-[#0B0B0C] shadow-sm'
                                        : isLight
                                            ? 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950'
                                            : 'text-zinc-400 hover:bg-white/[0.08] hover:text-white'
                                }`}
                            >
                                <RailIcon className="w-[18px] h-[18px] stroke-[1.8]" />
                                {collapsed && (
                                    <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-[#0B0B0C] text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-xl border border-white/10 z-50">
                                        {sec.title}
                                    </span>
                                )}
                            </Link>
                        )
                    })}
                </div>

                {/* Divider */}
                <div className={`w-7 h-px my-6 ${railDivider}`} />

                {/* Utility Rail Icons */}
                <div className="flex flex-col items-center gap-3">
                    <Link
                        href="/dashboard/integrations"
                        onClick={() => setMobileOpen(false)}
                        title="Integrations"
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                            pathname === '/dashboard/integrations'
                                ? isLight
                                    ? 'bg-[#0B0B0C] text-white'
                                    : 'bg-white text-[#0B0B0C]'
                                : isLight
                                    ? 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950'
                                    : 'text-zinc-400 hover:bg-white/[0.08] hover:text-white'
                        }`}
                    >
                        <Plug className="w-[18px] h-[18px] stroke-[1.75]" />
                    </Link>
                    <Link
                        href="/dashboard/settings"
                        onClick={() => setMobileOpen(false)}
                        title="Settings"
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                            pathname === '/dashboard/settings'
                                ? isLight
                                    ? 'bg-[#0B0B0C] text-white'
                                    : 'bg-white text-[#0B0B0C]'
                                : isLight
                                    ? 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950'
                                    : 'text-zinc-400 hover:bg-white/[0.08] hover:text-white'
                        }`}
                    >
                        <Settings className="w-[18px] h-[18px] stroke-[1.75]" />
                    </Link>
                    <button
                        type="button"
                        onClick={() => window.dispatchEvent(new Event('open-command-palette'))}
                        title="Quick Search (⌘K)"
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition cursor-pointer ${
                            isLight
                                ? 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950'
                                : 'text-zinc-400 hover:bg-white/[0.08] hover:text-white'
                        }`}
                    >
                        <Bell className="w-[18px] h-[18px] stroke-[1.75]" />
                    </button>
                </div>

                {/* Bottom: Tactile Sun/Moon Sidebar Theme Pill + Collapse + Avatar */}
                <div className="mt-auto flex flex-col items-center gap-3.5 pt-4">
                    {/* Vertical Theme Toggle Pill */}
                    <div
                        className={`flex flex-col items-center p-1 rounded-full border gap-1 ${
                            isLight ? 'border-zinc-200 bg-zinc-50' : 'border-white/10 bg-white/[0.04]'
                        }`}
                        role="group"
                        aria-label="Sidebar theme"
                    >
                        <button
                            type="button"
                            onClick={() => switchTheme('light')}
                            title="All-White Light Sidebar"
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer ${
                                isLight ? 'bg-[#0B0B0C] text-white shadow-xs' : 'text-zinc-400 hover:text-white'
                            }`}
                        >
                            <Sun className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => switchTheme('dark')}
                            title="Velodesk Dark Sidebar"
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer ${
                                !isLight ? 'bg-white text-[#0B0B0C] shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
                            }`}
                        >
                            <Moon className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Desktop Collapse Toggle */}
                    <button
                        type="button"
                        onClick={toggleCollapse}
                        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        className={`hidden lg:flex w-9 h-9 rounded-full items-center justify-center transition cursor-pointer ${
                            isLight ? 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950' : 'text-zinc-400 hover:bg-white/[0.08] hover:text-white'
                        }`}
                    >
                        {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
                    </button>

                    {/* Avatar Button */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setUserMenuOpen((v) => !v)}
                            title={user.name}
                            className={`w-10 h-10 rounded-full overflow-hidden border-2 transition flex items-center justify-center text-xs font-semibold cursor-pointer ${
                                isLight
                                    ? 'border-zinc-200 hover:border-zinc-400 bg-zinc-900 text-white'
                                    : 'border-white/20 hover:border-white/50 bg-white/15 text-white'
                            }`}
                        >
                            {user.avatarUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                                initials
                            )}
                        </button>

                        {userMenuOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                                <div className="fixed left-[76px] bottom-5 w-60 bg-white border border-zinc-200 rounded-2xl shadow-2xl z-50 overflow-hidden text-zinc-900">
                                    <div className="px-4 py-3.5 border-b border-zinc-100">
                                        <p className="text-sm font-semibold text-zinc-950 truncate">{user.name}</p>
                                        <p className="text-xs text-zinc-500 truncate mt-0.5">{user.email}</p>
                                        <span className="inline-block mt-2 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 border border-zinc-200">
                                            {user.planLabel}
                                        </span>
                                    </div>
                                    <div className="p-1.5">
                                        <Link
                                            href="/dashboard/settings"
                                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 transition"
                                            onClick={() => setUserMenuOpen(false)}
                                        >
                                            <Settings className="w-4 h-4" />
                                            Workspace Settings
                                        </Link>
                                        <form action="/auth/signout" method="post">
                                            <button
                                                type="submit"
                                                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-600 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                            >
                                                <LogOut className="w-4 h-4" />
                                                Sign out
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* RIGHT EXPANDED PANEL (224px, hidden when collapsed on desktop) */}
            {!collapsed && (
                <div className={`flex-1 flex flex-col py-5 px-4 border-r ${panelBg} overflow-y-auto`}>
                    {/* Top Workspace Selector Pill */}
                    <div
                        className={`flex items-center justify-between px-3.5 py-2 rounded-full border mb-6 ${
                            isLight
                                ? 'border-zinc-200 bg-zinc-50/70'
                                : 'border-white/12 bg-white/[0.03]'
                        }`}
                    >
                        <div className="min-w-0">
                            <span
                                className={`font-outfit text-sm font-semibold tracking-wide block truncate ${
                                    isLight ? 'text-zinc-950' : 'text-white'
                                }`}
                            >
                                Velodesk
                            </span>
                        </div>
                        <Link
                            href="/dashboard/integrations"
                            onClick={() => setMobileOpen(false)}
                            title="Connect a new tool"
                            className={`w-6 h-6 rounded-full flex items-center justify-center transition shrink-0 ${
                                isLight
                                    ? 'bg-[#0B0B0C] text-white hover:bg-zinc-800'
                                    : 'bg-white text-[#0B0B0C] hover:bg-zinc-200'
                            }`}
                        >
                            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        </Link>
                    </div>

                    {/* Primary Nav Pills */}
                    <nav className="space-y-1.5 flex-1">
                        {primaryItems.map((item) => {
                            const IconComponent = item.icon
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-2.5 rounded-full text-[13.5px] transition-all ${
                                        isActive ? activePill : idleItem
                                    }`}
                                >
                                    <IconComponent className="w-[17px] h-[17px] stroke-[1.85] shrink-0" />
                                    <span className="truncate">{item.label}</span>
                                </Link>
                            )
                        })}

                        {workspaceItems.length > 0 && (
                            <>
                                <div className={`my-4 h-px ${railDivider}`} />
                                {workspaceItems.map((item) => {
                                    const IconComponent = item.icon
                                    const isActive = pathname === item.href
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMobileOpen(false)}
                                            className={`flex items-center gap-3 px-4 py-2.5 rounded-full text-[13.5px] transition-all ${
                                                isActive ? activePill : idleItem
                                            }`}
                                        >
                                            <IconComponent className="w-[17px] h-[17px] stroke-[1.85] shrink-0" />
                                            <span className="truncate">{item.label}</span>
                                        </Link>
                                    )
                                })}
                            </>
                        )}
                    </nav>

                    {/* Bottom Soft-Tinted Plan / Founding Cohort Card */}
                    <div
                        className={`mt-6 rounded-2xl p-4 border text-center space-y-3 ${
                            isLight
                                ? 'bg-[#FAF9F6] border-zinc-200'
                                : 'bg-white/[0.04] border-white/10'
                        }`}
                    >
                        <p className={`text-xs leading-relaxed ${isLight ? 'text-zinc-700' : 'text-zinc-300'}`}>
                            {isFounding
                                ? 'Founding 10 Member — Full Startup Access Unlocked!'
                                : 'Get Unlimited PMF Scores & Integrations!'}
                        </p>
                        <Link
                            href={isFounding ? '/dashboard/integrations' : '/pricing'}
                            onClick={() => setMobileOpen(false)}
                            className={`w-full py-2.5 px-4 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                                isLight
                                    ? 'bg-[#0B0B0C] text-white hover:bg-zinc-800 shadow-xs'
                                    : 'bg-white text-[#0B0B0C] hover:bg-zinc-200'
                            }`}
                        >
                            <Sparkles className="w-3.5 h-3.5" />
                            {isFounding ? 'Connect Tools' : 'Upgrade Plan'}
                        </Link>
                    </div>
                </div>
            )}
        </div>
    )

    return (
        <div data-clarity-mask="True" className="min-h-screen bg-[#060911] text-white flex">
            {/* Desktop Fixed Dual-Rail Sidebar */}
            {showSidebar && (
                <aside
                    className={`hidden lg:flex fixed top-0 left-0 bottom-0 z-40 transition-all duration-300 ${sidebarWidthClass}`}
                >
                    {renderSidebarInner()}
                </aside>
            )}

            {/* Mobile Slide-Out Sidebar Drawer */}
            {showSidebar && mobileOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex">
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
                    <aside className="relative z-10 w-[292px] max-w-[85vw] h-full shadow-2xl">
                        {renderSidebarInner()}
                    </aside>
                </div>
            )}

            {/* Main Workspace Column */}
            <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${mainOffsetClass}`}>
                {/* Clean Airy Top Bar */}
                <header className="h-16 sticky top-0 z-30 bg-[#060911]/85 backdrop-blur-xl border-b border-white/[0.06] flex items-center justify-between px-4 md:px-8 gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        {showSidebar && (
                            <button
                                type="button"
                                onClick={() => setMobileOpen((v) => !v)}
                                aria-label="Toggle navigation"
                                className="lg:hidden p-2 rounded-xl bg-white/[0.05] text-white hover:bg-white/10 transition"
                            >
                                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>
                        )}
                        {!showSidebar && (
                            <Link href="/dashboard" className="flex items-center gap-2">
                                <img src="/velodesk (2).png" alt="Velodesk" className="w-7 h-7 object-contain" />
                                <span className="font-outfit font-medium tracking-widest text-xs text-white">VELODESK</span>
                            </Link>
                        )}
                        <div className="hidden sm:block min-w-0">
                            <p className="text-xs text-slate-400 truncate">
                                Welcome back, <span className="text-white font-medium">{user.name}</span>
                            </p>
                        </div>
                    </div>

                    {/* Center: Global Search Pill */}
                    <button
                        type="button"
                        onClick={() => window.dispatchEvent(new Event('open-command-palette'))}
                        className="flex items-center justify-between w-full max-w-sm px-3.5 py-2 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] rounded-full transition text-slate-400 group cursor-pointer"
                    >
                        <div className="flex items-center gap-2 min-w-0">
                            <Search className="w-3.5 h-3.5 shrink-0" />
                            <span className="text-xs truncate">Search signals, reports, or tools...</span>
                        </div>
                        <span className="hidden md:inline-flex items-center gap-0.5 font-mono text-[10px] bg-white/10 text-slate-300 px-1.5 py-0.5 rounded-full">
                            ⌘K
                        </span>
                    </button>

                    {/* Right Actions */}
                    <div className="flex items-center gap-2.5 shrink-0">
                        {user.isDemo && pathname === '/dashboard' && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setIsInvestorModeOpen(true)}
                                    className="hidden sm:inline-flex px-3.5 py-1.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium hover:bg-emerald-500/25 transition rounded-full items-center gap-1.5 cursor-pointer"
                                >
                                    <PlaySquare size={13} /> Fundraising Deck
                                </button>
                                <Link
                                    href="/dashboard/pmf-report"
                                    className="hidden md:inline-flex px-3.5 py-1.5 bg-white text-[#060911] text-xs font-semibold hover:bg-slate-100 transition rounded-full"
                                >
                                    Export Report
                                </Link>
                            </>
                        )}
                        <span className="hidden xl:inline-flex text-[11px] font-mono px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-zinc-300">
                            {user.planLabel}
                        </span>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 px-4 md:px-8 lg:px-10 py-8">{children}</main>

                {showSidebar && <AIAgentWindow />}
                <CommandPalette items={paletteItems} />
                <InvestorModeOverlay
                    isOpen={isInvestorModeOpen}
                    onClose={() => setIsInvestorModeOpen(false)}
                    companyName="Your company"
                />
            </div>
        </div>
    )
}
