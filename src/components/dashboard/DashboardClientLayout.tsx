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
    LayoutTemplate,
    Menu,
    X,
    Target,
} from 'lucide-react'

import AIAgentWindow from './AIAgentWindow'
import CommandPalette from './CommandPalette'
import InvestorModeOverlay from './InvestorModeOverlay'

type NavItem = { href: string; icon: typeof LayoutDashboard; label: string; sample?: boolean }
const navSections: { id: string; title: string; items: NavItem[] }[] = [
    {
        id: 'score',
        title: 'Core',
        items: [
            { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
            { href: '/dashboard/gtm', icon: Target, label: 'GTM Intelligence' },
            { href: '/dashboard/pulse', icon: Activity, label: 'The Pulse' },
            { href: '/dashboard/studio', icon: LayoutTemplate, label: 'Velodesk Studio' },
        ],
    },
    {
        id: 'math',
        title: 'Analytics',
        items: [
            { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics', sample: true },
            { href: '/dashboard/cohort-dvr', icon: PlaySquare, label: 'Cohort DVR', sample: true },
            { href: '/dashboard/simulator', icon: SlidersHorizontal, label: 'Simulator', sample: true },
        ],
    },
    {
        id: 'proof',
        title: 'Proof & Investors',
        items: [
            { href: '/dashboard/benchmarks', icon: TrendingUp, label: 'Benchmarks', sample: true },
            { href: '/dashboard/data-room', icon: FolderOpen, label: 'Live Data Room', sample: true },
            { href: '/dashboard/investors', icon: UserCheck, label: 'Investor Access' },
            { href: '/dashboard/pmf-report', icon: FileText, label: 'PMF Report' },
            { href: '/dashboard/investor-api', icon: Network, label: 'Investor API', sample: true },
        ],
    },
    {
        id: 'workspace',
        title: 'Workspace',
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
    const [hovered, setHovered] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const [theme, setTheme] = useState<'light' | 'dark'>('light')

    useEffect(() => {
        try {
            const saved = localStorage.getItem('vd_workspace_theme')
            if (saved === 'light' || saved === 'dark') setTheme(saved)
        } catch {
            // ignore
        }
    }, [])

    const switchTheme = (mode: 'light' | 'dark') => {
        setTheme(mode)
        try {
            localStorage.setItem('vd_workspace_theme', mode)
        } catch {
            // ignore
        }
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
    const isLight = theme === 'light'
    const isExpanded = hovered || userMenuOpen

    const sidebarSurface = isLight
        ? 'bg-white border-zinc-200/80 text-zinc-900'
        : 'bg-[#0A0C12] border-white/[0.08] text-white'

    const activePill = isLight
        ? 'bg-[#0B0B0C] text-white font-medium shadow-xs'
        : 'bg-white text-[#0B0B0C] font-medium shadow-xs'

    const idleItem = isLight
        ? 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
        : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'

    const dividerClass = isLight ? 'bg-zinc-200/80' : 'bg-white/10'

    const renderSidebarContent = (expanded: boolean) => (
        <div className="flex flex-col h-full w-full py-5 px-3 overflow-hidden select-none">
            {/* Top Brand + Quick Connect Pill */}
            <div className={`flex items-center mb-6 ${expanded ? 'justify-between px-2' : 'justify-center'}`}>
                <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0" onClick={() => setMobileOpen(false)}>
                    <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition ${
                            isLight ? 'bg-[#0B0B0C] border-zinc-900' : 'bg-white/10 border-white/15'
                        }`}
                    >
                        <img src="/velodesk (2).png" alt="Velodesk" className="w-6 h-6 object-contain" />
                    </div>
                    {expanded && (
                        <span
                            className={`font-outfit text-sm font-semibold tracking-[0.14em] uppercase truncate ${
                                isLight ? 'text-zinc-950' : 'text-white'
                            }`}
                        >
                            Velodesk
                        </span>
                    )}
                </Link>
                {expanded && (
                    <Link
                        href="/dashboard/integrations"
                        onClick={() => setMobileOpen(false)}
                        title="Connect a tool"
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition ${
                            isLight ? 'bg-[#0B0B0C] text-white hover:bg-zinc-800' : 'bg-white text-[#0B0B0C] hover:bg-zinc-200'
                        }`}
                    >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    </Link>
                )}
            </div>

            {/* Navigation Items */}
            <nav className="flex-1 space-y-1.5 overflow-y-auto overflow-x-hidden">
                {primaryItems.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            title={!expanded ? item.label : undefined}
                            className={`flex items-center rounded-full transition-all duration-200 ${
                                expanded ? 'gap-3 px-3.5 py-2.5' : 'justify-center w-11 h-11 mx-auto'
                            } ${isActive ? activePill : idleItem}`}
                        >
                            <Icon className="w-[18px] h-[18px] stroke-[1.85] shrink-0" />
                            {expanded && <span className="text-[13.5px] whitespace-nowrap truncate">{item.label}</span>}
                        </Link>
                    )
                })}

                {workspaceItems.length > 0 && (
                    <>
                        <div className={`my-4 h-px ${expanded ? 'mx-2' : 'w-7 mx-auto'} ${dividerClass}`} />
                        {workspaceItems.map((item) => {
                            const Icon = item.icon
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    title={!expanded ? item.label : undefined}
                                    className={`flex items-center rounded-full transition-all duration-200 ${
                                        expanded ? 'gap-3 px-3.5 py-2.5' : 'justify-center w-11 h-11 mx-auto'
                                    } ${isActive ? activePill : idleItem}`}
                                >
                                    <Icon className="w-[18px] h-[18px] stroke-[1.85] shrink-0" />
                                    {expanded && <span className="text-[13.5px] whitespace-nowrap truncate">{item.label}</span>}
                                </Link>
                            )
                        })}
                    </>
                )}
            </nav>

            {/* Bottom: Plan Card (when expanded) + Sun/Moon Pill + User Profile */}
            <div className="mt-auto pt-4 space-y-3">
                {expanded && (
                    <div
                        className={`rounded-2xl p-3.5 border text-center space-y-2.5 ${
                            isLight ? 'bg-[#F8F9FA] border-zinc-200' : 'bg-white/[0.04] border-white/10'
                        }`}
                    >
                        <p className={`text-[11.5px] leading-snug ${isLight ? 'text-zinc-600' : 'text-zinc-300'}`}>
                            {isFounding ? 'Founding 10 · Full Access Unlocked' : 'Unlimited PMF & GTM Intelligence'}
                        </p>
                        <Link
                            href={isFounding ? '/dashboard/integrations' : '/pricing'}
                            onClick={() => setMobileOpen(false)}
                            className={`w-full py-2 px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                                isLight ? 'bg-[#0B0B0C] text-white hover:bg-zinc-800' : 'bg-white text-[#0B0B0C] hover:bg-zinc-200'
                            }`}
                        >
                            <LayoutTemplate className="w-3.5 h-3.5" />
                            {isFounding ? 'Connect Tools' : 'Upgrade Plan'}
                        </Link>
                    </div>
                )}

                {/* Unified Theme Toggle Pill (switches ENTIRE dashboard: sidebar + header + body) */}
                <div
                    className={`flex items-center justify-center p-1 rounded-full border gap-1 ${
                        expanded ? 'flex-row w-full' : 'flex-col w-10 mx-auto'
                    } ${isLight ? 'border-zinc-200 bg-zinc-50' : 'border-white/10 bg-white/[0.04]'}`}
                    role="group"
                    aria-label="Dashboard theme"
                >
                    <button
                        type="button"
                        onClick={() => switchTheme('light')}
                        title="Daylight White Theme"
                        className={`rounded-full flex items-center justify-center gap-1.5 transition cursor-pointer ${
                            expanded ? 'flex-1 py-1.5 text-xs font-medium' : 'w-8 h-8'
                        } ${isLight ? 'bg-[#0B0B0C] text-white shadow-xs' : 'text-zinc-400 hover:text-white'}`}
                    >
                        <Sun className="w-3.5 h-3.5" />
                        {expanded && <span>Light</span>}
                    </button>
                    <button
                        type="button"
                        onClick={() => switchTheme('dark')}
                        title="Obsidian Dark Theme"
                        className={`rounded-full flex items-center justify-center gap-1.5 transition cursor-pointer ${
                            expanded ? 'flex-1 py-1.5 text-xs font-medium' : 'w-8 h-8'
                        } ${!isLight ? 'bg-white text-[#0B0B0C] shadow-xs' : 'text-zinc-500 hover:text-zinc-900'}`}
                    >
                        <Moon className="w-3.5 h-3.5" />
                        {expanded && <span>Dark</span>}
                    </button>
                </div>

                {/* User Avatar & Sign Out */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setUserMenuOpen((v) => !v)}
                        className={`w-full flex items-center rounded-full transition cursor-pointer ${
                            expanded ? 'gap-2.5 p-1.5 hover:bg-black/[0.04]' : 'justify-center py-1'
                        }`}
                    >
                        <div
                            className={`w-9 h-9 rounded-full overflow-hidden border flex items-center justify-center text-xs font-semibold shrink-0 ${
                                isLight ? 'border-zinc-300 bg-[#0B0B0C] text-white' : 'border-white/20 bg-white/15 text-white'
                            }`}
                        >
                            {user.avatarUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                                initials
                            )}
                        </div>
                        {expanded && (
                            <div className="min-w-0 text-left flex-1">
                                <p className={`text-xs font-semibold truncate ${isLight ? 'text-zinc-950' : 'text-white'}`}>
                                    {user.name}
                                </p>
                                <p className={`text-[10px] truncate ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                                    {user.planLabel}
                                </p>
                            </div>
                        )}
                    </button>

                    {userMenuOpen && (
                        <>
                            <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                            <div
                                className={`absolute left-0 bottom-full mb-2 w-56 rounded-2xl border shadow-2xl z-50 overflow-hidden ${
                                    isLight ? 'bg-white border-zinc-200 text-zinc-900' : 'bg-[#12151E] border-white/12 text-white'
                                }`}
                            >
                                <div className={`px-4 py-3 border-b ${isLight ? 'border-zinc-100' : 'border-white/8'}`}>
                                    <p className="text-xs font-semibold truncate">{user.email}</p>
                                    <p className={`text-[11px] mt-0.5 ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                                        {user.planLabel}
                                    </p>
                                </div>
                                <div className="p-1.5">
                                    <Link
                                        href="/dashboard/settings"
                                        onClick={() => setUserMenuOpen(false)}
                                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
                                            isLight ? 'text-zinc-700 hover:bg-zinc-100' : 'text-zinc-300 hover:bg-white/[0.06]'
                                        }`}
                                    >
                                        <Settings className="w-3.5 h-3.5" />
                                        Workspace Settings
                                    </Link>
                                    <form action="/auth/signout" method="post">
                                        <button
                                            type="submit"
                                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                                                isLight ? 'text-rose-600 hover:bg-rose-50' : 'text-rose-400 hover:bg-white/[0.06]'
                                            }`}
                                        >
                                            <LogOut className="w-3.5 h-3.5" />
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
    )

    return (
        <div
            data-clarity-mask="True"
            data-vd-theme={theme}
            className={`min-h-screen flex transition-colors duration-200 ${
                isLight ? 'bg-[#F6F7F9] text-[#0B0B0C]' : 'bg-[#060911] text-white'
            }`}
        >
            {/* Dynamic Hover-to-Expand Desktop Sidebar (72px icons -> glides to 264px on hover) */}
            {showSidebar && (
                <aside
                    onMouseEnter={() => setHovered(true)}
                    onMouseLeave={() => {
                        setHovered(false)
                        setUserMenuOpen(false)
                    }}
                    className={`hidden lg:flex fixed top-0 left-0 bottom-0 z-40 border-r transition-[width,box-shadow] duration-200 ease-out ${sidebarSurface} ${
                        isExpanded
                            ? isLight
                                ? 'w-[264px] shadow-[14px_0_40px_rgba(15,23,42,0.08)]'
                                : 'w-[264px] shadow-[14px_0_40px_rgba(0,0,0,0.55)]'
                            : 'w-[72px]'
                    }`}
                >
                    {renderSidebarContent(isExpanded)}
                </aside>
            )}

            {/* Mobile Slide-Out Sidebar Drawer */}
            {showSidebar && mobileOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
                    <aside className={`relative z-10 w-[264px] max-w-[82vw] h-full border-r shadow-2xl ${sidebarSurface}`}>
                        {renderSidebarContent(true)}
                    </aside>
                </div>
            )}

            {/* Main Workspace Column (anchored at 72px so hovering sidebar never shifts content!) */}
            <div className={`flex-1 flex flex-col min-w-0 ${showSidebar ? 'lg:ml-[72px]' : ''}`}>
                {/* Unified Top Header Bar */}
                <header
                    className={`h-16 sticky top-0 z-30 backdrop-blur-xl border-b flex items-center justify-between px-4 md:px-8 gap-4 transition-colors duration-200 ${
                        isLight
                            ? 'bg-white/90 border-zinc-200/80 text-zinc-900'
                            : 'bg-[#060911]/85 border-white/[0.06] text-white'
                    }`}
                >
                    <div className="flex items-center gap-3 min-w-0">
                        {showSidebar && (
                            <button
                                type="button"
                                onClick={() => setMobileOpen((v) => !v)}
                                aria-label="Toggle navigation"
                                className={`lg:hidden p-2 rounded-xl transition ${
                                    isLight ? 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200' : 'bg-white/[0.06] text-white hover:bg-white/10'
                                }`}
                            >
                                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>
                        )}
                        {!showSidebar && (
                            <Link href="/dashboard" className="flex items-center gap-2">
                                <img src="/velodesk (2).png" alt="Velodesk" className="w-7 h-7 object-contain" />
                                <span className="font-outfit font-semibold tracking-widest text-xs">VELODESK</span>
                            </Link>
                        )}
                        <p className={`hidden sm:block text-xs truncate ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
                            Welcome back,{' '}
                            <span className={`font-semibold ${isLight ? 'text-zinc-950' : 'text-white'}`}>{user.name}</span>
                        </p>
                    </div>

                    {/* Global Search Pill */}
                    <button
                        type="button"
                        onClick={() => window.dispatchEvent(new Event('open-command-palette'))}
                        className={`flex items-center justify-between w-full max-w-sm px-3.5 py-2 border rounded-full transition cursor-pointer ${
                            isLight
                                ? 'bg-[#F4F5F7] hover:bg-zinc-200/70 border-zinc-200 text-zinc-500'
                                : 'bg-white/[0.04] hover:bg-white/[0.07] border-white/[0.08] text-zinc-400'
                        }`}
                    >
                        <div className="flex items-center gap-2 min-w-0">
                            <Search className="w-3.5 h-3.5 shrink-0" />
                            <span className="text-xs truncate">Search signals, GTM, or tools...</span>
                        </div>
                        <span
                            className={`hidden md:inline-flex items-center font-mono text-[10px] px-1.5 py-0.5 rounded-full ${
                                isLight ? 'bg-white text-zinc-600 border border-zinc-200' : 'bg-white/10 text-zinc-300'
                            }`}
                        >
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
                                    className={`hidden sm:inline-flex px-3.5 py-1.5 border text-xs font-medium transition rounded-full items-center gap-1.5 cursor-pointer ${
                                        isLight
                                            ? 'bg-zinc-100 border-zinc-200 text-zinc-900 hover:bg-zinc-200'
                                            : 'bg-white/10 border-white/15 text-white hover:bg-white/15'
                                    }`}
                                >
                                    <PlaySquare size={13} /> Fundraising Deck
                                </button>
                                <Link
                                    href="/dashboard/pmf-report"
                                    className={`hidden md:inline-flex px-3.5 py-1.5 text-xs font-semibold transition rounded-full ${
                                        isLight
                                            ? 'bg-[#0B0B0C] text-white hover:bg-zinc-800'
                                            : 'bg-white text-[#0B0B0C] hover:bg-zinc-200'
                                    }`}
                                >
                                    Export Report
                                </Link>
                            </>
                        )}
                        <span
                            className={`hidden xl:inline-flex text-[11px] font-mono px-3 py-1 rounded-full border ${
                                isLight
                                    ? 'bg-[#FAF9F6] border-zinc-200 text-zinc-700'
                                    : 'bg-white/[0.06] border-white/10 text-zinc-300'
                            }`}
                        >
                            {user.planLabel}
                        </span>
                    </div>
                </header>

                {/* Unified Main Dashboard Body */}
                <main className="vd-dashboard-main flex-1 px-4 md:px-8 lg:px-10 py-8">{children}</main>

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
