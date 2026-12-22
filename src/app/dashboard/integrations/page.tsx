'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import {
    ArrowRight,
    CheckCircle2,
    Loader2,
    Lock,
    Plug,
    RefreshCw,
    Search,
    Shield,
    Layers,
    Unplug,
    X,
} from 'lucide-react'
import { INTEGRATIONS, CATEGORIES, type Integration, type IntegrationCategory } from '@/lib/integrations'

const PAYSTACK_KEY_HELP =
    'In your Paystack Dashboard, go to Settings → API Keys & Webhooks and copy your live Secret Key (starts with sk_live_). Velodesk only reads your transaction and customer data; it never creates charges, transfers or refunds.'

const STARTER_STACKS: { id: string; label: string; subtitle: string; providerIds: string[] }[] = [
    {
        id: 'african-smb',
        label: 'African SMB Stack',
        subtitle: 'Paystack · WhatsApp · Meta Ads',
        providerIds: ['paystack', 'flutterwave', 'whatsapp', 'meta-ads'],
    },
    {
        id: 'saas',
        label: 'SaaS Stack',
        subtitle: 'Stripe · PostHog · HubSpot',
        providerIds: ['stripe', 'posthog', 'mixpanel', 'hubspot', 'intercom'],
    },
    {
        id: 'ecommerce',
        label: 'E-Commerce Stack',
        subtitle: 'Shopify · Meta Ads · Mailchimp',
        providerIds: ['shopify', 'meta-ads', 'mailchimp', 'google-analytics', 'whatsapp'],
    },
]

const BRAND_TILE_STYLES: Record<string, { bg: string; text: string; abbr: string }> = {
    whatsapp: { bg: 'bg-emerald-500/15 border-emerald-500/30', text: 'text-emerald-600', abbr: 'WA' },
    'meta-ads': { bg: 'bg-blue-500/15 border-blue-500/30', text: 'text-blue-600', abbr: 'MA' },
    'google-ads': { bg: 'bg-amber-500/15 border-amber-500/30', text: 'text-amber-600', abbr: 'GA' },
    shopify: { bg: 'bg-lime-500/15 border-lime-500/30', text: 'text-lime-700', abbr: 'SH' },
    mailchimp: { bg: 'bg-yellow-500/15 border-yellow-500/30', text: 'text-yellow-700', abbr: 'MC' },
    stripe: { bg: 'bg-indigo-500/15 border-indigo-500/30', text: 'text-indigo-600', abbr: 'ST' },
    paystack: { bg: 'bg-sky-500/15 border-sky-500/30', text: 'text-sky-600', abbr: 'PS' },
    flutterwave: { bg: 'bg-orange-500/15 border-orange-500/30', text: 'text-orange-600', abbr: 'FW' },
    chargebee: { bg: 'bg-amber-500/15 border-amber-500/30', text: 'text-amber-600', abbr: 'CB' },
    paddle: { bg: 'bg-teal-500/15 border-teal-500/30', text: 'text-teal-600', abbr: 'PD' },
    quickbooks: { bg: 'bg-emerald-500/15 border-emerald-500/30', text: 'text-emerald-700', abbr: 'QB' },
    xero: { bg: 'bg-cyan-500/15 border-cyan-500/30', text: 'text-cyan-700', abbr: 'XR' },
    ramp: { bg: 'bg-lime-500/15 border-lime-500/30', text: 'text-lime-700', abbr: 'RM' },
    trustpilot: { bg: 'bg-emerald-500/15 border-emerald-500/30', text: 'text-emerald-600', abbr: 'TP' },
    'google-search-console': { bg: 'bg-sky-500/15 border-sky-500/30', text: 'text-sky-600', abbr: 'SC' },
}

function oauthStartUrl(providerId: string) {
    return `/api/integrations/oauth-start?provider=${encodeURIComponent(providerId)}`
}

function initialCredentials(integration: Integration): Record<string, string> {
    return Object.fromEntries(
        (integration.credentialFields ?? []).map((f) => [f.key, f.options?.[0]?.value ?? ''])
    )
}

function missingRequired(integration: Integration, values: Record<string, string>): boolean {
    return (integration.credentialFields ?? []).some((f) => f.required !== false && !values[f.key]?.trim())
}

function formatSyncedAgo(iso: string | null | undefined): string {
    if (!iso) return 'Ready'
    const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60_000))
    if (mins < 60) return `Synced ${mins}m ago`
    const hrs = Math.round(mins / 60)
    if (hrs < 48) return `Synced ${hrs}h ago`
    return `Synced ${Math.round(hrs / 24)}d ago`
}

export default function IntegrationsPage() {
    const searchParams = useSearchParams()
    const [connectedMap, setConnectedMap] = useState<Record<string, string | null>>({})
    const [busyId, setBusyId] = useState<string | null>(null)
    const [syncingId, setSyncingId] = useState<string | null>(null)

    const [searchQuery, setSearchQuery] = useState('')
    const [activeCategory, setActiveCategory] = useState<'all' | 'connected' | IntegrationCategory>('all')
    const [activeStack, setActiveStack] = useState<string | null>(null)

    const [apiKeyModal, setApiKeyModal] = useState<Integration | null>(null)
    const [credValues, setCredValues] = useState<Record<string, string>>({})
    const [modalError, setModalError] = useState<string | null>(null)
    const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
    const [stripePrompt, setStripePrompt] = useState(false)
    const connectParamHandled = useRef(false)

    const connectedIds = useMemo(() => Object.keys(connectedMap), [connectedMap])

    useEffect(() => {
        loadConnectedIntegrations()
    }, [])

    useEffect(() => {
        if (connectParamHandled.current) return
        const connect = searchParams.get('connect')
        const target = INTEGRATIONS.find((i) => i.id === connect && i.syncSupported)
        if (!target) return
        connectParamHandled.current = true

        if (target.id === 'stripe') {
            setStripePrompt(true)
        } else if (target.authType === 'api_key') {
            openKeyModal(target)
        }
        window.history.replaceState({}, '', '/dashboard/integrations')
    }, [searchParams])

    useEffect(() => {
        if (!apiKeyModal && !stripePrompt) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setApiKeyModal(null)
                setStripePrompt(false)
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [apiKeyModal, stripePrompt])

    useEffect(() => {
        const success = searchParams.get('success')
        const error = searchParams.get('error')
        if (success) {
            setNotification({ type: 'success', message: `Successfully connected ${success}!` })
            loadConnectedIntegrations()
            window.history.replaceState({}, '', '/dashboard/integrations')
        } else if (error) {
            setNotification({ type: 'error', message: `Failed to connect: ${error}` })
            window.history.replaceState({}, '', '/dashboard/integrations')
        }
    }, [searchParams])

    useEffect(() => {
        if (!notification) return
        const timer = setTimeout(() => setNotification(null), 5000)
        return () => clearTimeout(timer)
    }, [notification])

    async function loadConnectedIntegrations() {
        const supabase = createClient()
        const {
            data: { user },
        } = await supabase.auth.getUser()
        if (!user) return

        const { data } = await supabase
            .from('integration_tokens')
            .select('provider, last_sync_at, updated_at')
            .eq('user_id', user.id)
            .eq('status', 'connected')

        if (data) {
            const next: Record<string, string | null> = {}
            for (const row of data) {
                next[row.provider as string] = (row.last_sync_at ?? row.updated_at ?? null) as string | null
            }
            setConnectedMap(next)
        }
    }

    function openKeyModal(integration: Integration) {
        setApiKeyModal(integration)
        setCredValues(initialCredentials(integration))
        setModalError(null)
    }

    function handleConnect(integration: Integration) {
        if (!integration.syncSupported) return
        if (integration.id === 'stripe') {
            setStripePrompt(true)
        } else if (integration.authType === 'oauth') {
            window.location.href = oauthStartUrl(integration.id)
        } else {
            openKeyModal(integration)
        }
    }

    async function handleDisconnect(integrationId: string) {
        setBusyId(integrationId)
        const supabase = createClient()
        const {
            data: { user },
        } = await supabase.auth.getUser()
        if (!user) {
            setBusyId(null)
            return
        }

        const { error } = await supabase
            .from('integration_tokens')
            .delete()
            .eq('user_id', user.id)
            .eq('provider', integrationId)

        if (error) {
            setNotification({ type: 'error', message: 'Failed to disconnect integration' })
        } else {
            setConnectedMap((prev) => {
                const copy = { ...prev }
                delete copy[integrationId]
                return copy
            })
            setNotification({ type: 'success', message: 'Integration disconnected' })
        }
        setBusyId(null)
    }

    async function handleSyncNow(integration: Integration) {
        setSyncingId(integration.id)
        try {
            const res = await fetch('/api/integrations/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ provider: integration.id }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok || data.success === false) {
                setNotification({
                    type: 'error',
                    message: data.error || `Sync failed for ${integration.name}`,
                })
            } else {
                setConnectedMap((prev) => ({ ...prev, [integration.id]: new Date().toISOString() }))
                setNotification({
                    type: 'success',
                    message: `${integration.name} synced — your dashboard metrics are updating.`,
                })
            }
        } catch {
            setNotification({ type: 'error', message: 'Network error during sync.' })
        } finally {
            setSyncingId(null)
        }
    }

    async function handleApiKeySubmit() {
        if (!apiKeyModal || missingRequired(apiKeyModal, credValues)) return
        setBusyId(apiKeyModal.id)
        setModalError(null)

        try {
            const res = await fetch('/api/integrations/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ provider: apiKeyModal.id, credentials: credValues }),
            })
            const data = await res.json().catch(() => ({}))

            if (!res.ok) {
                setModalError(data.error || 'Could not connect. Check the values and try again.')
                setBusyId(null)
                return
            }

            setConnectedMap((prev) => ({ ...prev, [apiKeyModal.id]: new Date().toISOString() }))
            setNotification({
                type: 'success',
                message: apiKeyModal.feedsScore
                    ? `Connected ${apiKeyModal.name}. Your PMF Score is updating now.`
                    : `Connected ${apiKeyModal.name}!`,
            })
            setApiKeyModal(null)
            setCredValues({})
        } catch {
            setModalError('Network error. Please try again.')
        } finally {
            setBusyId(null)
        }
    }

    // Estimate how many of the 7 PMF signals are unlocked by currently connected tools
    const unlockedSignalsCount = useMemo(() => {
        const covered = new Set<string>()
        for (const id of connectedIds) {
            const item = INTEGRATIONS.find((i) => i.id === id)
            for (const sig of item?.signals ?? []) {
                covered.add(sig.split(' ')[0].toLowerCase())
            }
        }
        return Math.min(7, covered.size)
    }, [connectedIds])

    const filteredIntegrations = useMemo(() => {
        const q = searchQuery.trim().toLowerCase()
        const stackObj = activeStack ? STARTER_STACKS.find((s) => s.id === activeStack) : null

        return INTEGRATIONS.filter((item) => {
            if (stackObj && !stackObj.providerIds.includes(item.id)) return false
            if (activeCategory === 'connected' && !connectedMap[item.id]) return false
            if (activeCategory !== 'all' && activeCategory !== 'connected' && item.category !== activeCategory) {
                return false
            }
            if (!q) return true
            return (
                item.name.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q) ||
                (item.signals ?? []).some((s) => s.toLowerCase().includes(q))
            )
        }).sort((a, b) => {
            const aConn = connectedMap[a.id] ? 1 : 0
            const bConn = connectedMap[b.id] ? 1 : 0
            if (aConn !== bConn) return bConn - aConn
            const aRec = a.recommended ? 1 : 0
            const bRec = b.recommended ? 1 : 0
            return bRec - aRec
        })
    }, [searchQuery, activeCategory, activeStack, connectedMap])

    return (
        <div className="max-w-6xl mx-auto pb-20 space-y-6">
            {/* Toast Notification */}
            {notification && (
                <div
                    className={`fixed top-5 right-5 z-50 px-5 py-3.5 rounded-xl shadow-xl border text-xs font-medium flex items-center gap-2.5 ${
                        notification.type === 'success'
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'bg-rose-600 border-rose-500 text-white'
                    }`}
                >
                    <span>{notification.message}</span>
                    <button
                        type="button"
                        onClick={() => setNotification(null)}
                        aria-label="Dismiss"
                        className="opacity-80 hover:opacity-100"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            {/* Executive Header + Stack Readiness Meter */}
            <section className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-indigo-500">
                        <Plug size={13} />
                        Integration Hub · {INTEGRATIONS.length} Live Connectors
                    </div>
                    <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
                        Connect Your Revenue, Product &amp; GTM Stack
                    </h1>
                    <p className="text-xs md:text-sm text-[#8A8A8A] max-w-xl">
                        Every connector is read-only and encrypted. Connect your payment, messaging, and ad channels to stream verified PMF and GTM telemetry automatically.
                    </p>
                </div>

                <div className="lg:w-80 shrink-0 p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-white">Stack Readiness</span>
                        <span className="font-mono font-semibold text-indigo-500 tabular-nums">
                            {connectedIds.length} connected · {unlockedSignalsCount}/7 signals
                        </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 transition-all"
                            style={{ width: `${Math.max(6, Math.round((unlockedSignalsCount / 7) * 100))}%` }}
                        />
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="flex items-center gap-1.5 text-[11px] text-[#8A8A8A]">
                            <Shield size={12} className="text-emerald-500 shrink-0" />
                            Read-only · Revoke anytime
                        </span>
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition shrink-0"
                        >
                            Proceed to Dashboard
                            <ArrowRight size={13} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* 1-Click Starter Stack Presets */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {STARTER_STACKS.map((stack) => {
                    const isActive = activeStack === stack.id
                    return (
                        <button
                            key={stack.id}
                            type="button"
                            onClick={() => {
                                setActiveStack(isActive ? null : stack.id)
                                setActiveCategory('all')
                            }}
                            className={`text-left p-4 rounded-xl border transition flex items-center justify-between gap-3 ${
                                isActive
                                    ? 'bg-indigo-600/10 border-indigo-500 text-white'
                                    : 'bg-white/[0.03] border-white/10 hover:border-indigo-500/40 text-white'
                            }`}
                        >
                            <div>
                                <div className="text-xs font-semibold flex items-center gap-1.5">
                                    <Layers size={12} className="text-indigo-500" />
                                    {stack.label}
                                </div>
                                <div className="text-[11px] text-[#8A8A8A] mt-0.5">{stack.subtitle}</div>
                            </div>
                            <span
                                className={`text-[10px] font-semibold px-2 py-1 rounded-md ${
                                    isActive
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-white/[0.05] text-[#8A8A8A]'
                                }`}
                            >
                                {isActive ? 'Showing' : 'Filter'}
                            </span>
                        </button>
                    )
                })}
            </section>

            {/* Search + Category Filter Bar */}
            <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                        type="button"
                        onClick={() => {
                            setActiveCategory('all')
                            setActiveStack(null)
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                            activeCategory === 'all' && !activeStack
                                ? 'bg-indigo-600 text-white'
                                : 'bg-white/[0.03] border border-white/10 text-[#8A8A8A] hover:text-white'
                        }`}
                    >
                        All ({INTEGRATIONS.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setActiveCategory('connected')
                            setActiveStack(null)
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                            activeCategory === 'connected'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white/[0.03] border border-white/10 text-[#8A8A8A] hover:text-white'
                        }`}
                    >
                        Connected ({connectedIds.length})
                    </button>
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                                setActiveCategory(cat.id)
                                setActiveStack(null)
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                activeCategory === cat.id
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-white/[0.03] border border-white/10 text-[#8A8A8A] hover:text-white'
                            }`}
                        >
                            {cat.label.split(' ')[0]}
                        </button>
                    ))}
                </div>

                <div className="relative w-full md:w-64 shrink-0">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8A8A]" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search Paystack, WhatsApp..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-white/[0.03] border border-white/10 text-white placeholder:text-[#8A8A8A] focus:outline-none focus:border-indigo-500"
                    />
                </div>
            </section>

            {/* Modern Rounded Cards Grid */}
            {filteredIntegrations.length === 0 ? (
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-12 text-center">
                    <p className="text-sm font-medium text-white mb-1">No integrations match your filter</p>
                    <p className="text-xs text-[#8A8A8A] mb-4">
                        Clear your search or switch back to All Connectors to browse all {INTEGRATIONS.length} tools.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setSearchQuery('')
                            setActiveCategory('all')
                            setActiveStack(null)
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 transition"
                    >
                        Show All Integrations
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {filteredIntegrations.map((integration) => {
                        const isConnected = Object.prototype.hasOwnProperty.call(connectedMap, integration.id)
                        const isBusy = busyId === integration.id
                        const isSyncing = syncingId === integration.id
                        const tile = BRAND_TILE_STYLES[integration.id] ?? {
                            bg: 'bg-indigo-500/10 border-indigo-500/20',
                            text: 'text-indigo-500',
                            abbr: integration.name.slice(0, 2).toUpperCase(),
                        }

                        return (
                            <article
                                key={integration.id}
                                className={`group rounded-2xl overflow-hidden border transition flex flex-col justify-between ${
                                    isConnected
                                        ? 'bg-emerald-500/[0.04] border-emerald-500/40 shadow-sm'
                                        : 'bg-white/[0.03] border-white/10 hover:border-indigo-500/45 hover:shadow-md'
                                }`}
                            >
                                {/* Top Half — Dedicated High-Visibility Logo Stage */}
                                <div className="relative h-32 w-full bg-white border-b border-slate-200/80 flex items-center justify-center px-6 py-5 shrink-0">
                                    <div className="absolute top-2.5 right-2.5">
                                        {isConnected ? (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                <CheckCircle2 size={10} />
                                                Connected
                                            </span>
                                        ) : integration.recommended ? (
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                Recommended
                                            </span>
                                        ) : (
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                                {integration.authType === 'oauth' ? 'OAuth' : 'API Key'}
                                            </span>
                                        )}
                                    </div>

                                    {integration.logo ? (
                                        <img
                                            src={integration.logo}
                                            alt={integration.name}
                                            className="max-h-14 max-w-[175px] w-auto object-contain transition-transform duration-200 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div
                                            className={`h-14 w-14 rounded-2xl border flex items-center justify-center text-lg font-bold tracking-tight ${tile.bg} ${tile.text}`}
                                        >
                                            {tile.abbr}
                                        </div>
                                    )}
                                </div>

                                {/* Bottom Half — Name, Brief Description & Action */}
                                <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
                                    <div>
                                        <h3 className="text-[15px] font-semibold text-white mb-1 leading-snug">
                                            {integration.name}
                                        </h3>
                                        <p className="text-xs text-[#8A8A8A] leading-relaxed line-clamp-2 mb-3">
                                            {integration.description}
                                        </p>

                                        {integration.signals && integration.signals.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {integration.signals.slice(0, 2).map((sig) => (
                                                    <span
                                                        key={sig}
                                                        className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.04] border border-white/10 text-white/80"
                                                    >
                                                        {sig}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                                        {isConnected ? (
                                            <>
                                                <span className="text-[11px] text-[#8A8A8A]">
                                                    {formatSyncedAgo(connectedMap[integration.id])}
                                                </span>
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSyncNow(integration)}
                                                        disabled={isSyncing}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-white/[0.05] border border-white/10 text-white hover:bg-white/[0.1] disabled:opacity-50 transition"
                                                    >
                                                        <RefreshCw
                                                            size={12}
                                                            className={isSyncing ? 'animate-spin' : ''}
                                                        />
                                                        {isSyncing ? 'Syncing' : 'Sync'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDisconnect(integration.id)}
                                                        disabled={isBusy}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-rose-500 hover:bg-rose-500/10 disabled:opacity-50 transition"
                                                        title={`Disconnect ${integration.name}`}
                                                    >
                                                        <Unplug size={12} />
                                                        Disconnect
                                                    </button>
                                                </div>
                                            </>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => handleConnect(integration)}
                                                disabled={isBusy}
                                                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50 transition"
                                            >
                                                {isBusy ? (
                                                    <>
                                                        <Loader2 size={13} className="animate-spin" />
                                                        Connecting...
                                                    </>
                                                ) : (
                                                    `Connect ${integration.name}`
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            )}

            {/* Bottom Proceed to Dashboard Bar */}
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-white">
                        {connectedIds.length > 0
                            ? `${connectedIds.length} source${connectedIds.length === 1 ? '' : 's'} connected and ready`
                            : 'Want to explore first or run the 60-second diagnosis?'}
                    </p>
                    <p className="text-xs text-[#8A8A8A] mt-0.5">
                        You can always return here to add more integrations as you grow.
                    </p>
                </div>
                <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition shrink-0"
                >
                    Proceed to Dashboard
                    <ArrowRight size={14} />
                </Link>
            </div>

            {/* Guided Connect Modal (Theme-Adaptive) */}
            {apiKeyModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="api-key-modal-title"
                        className="w-full max-w-md rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-2xl p-6 space-y-5 my-auto"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-indigo-600 mb-1">
                                    <Lock size={11} />
                                    Read-Only · Encrypted
                                </div>
                                <h2 id="api-key-modal-title" className="text-lg font-semibold text-slate-900">
                                    Connect {apiKeyModal.name}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setApiKeyModal(null)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                                aria-label="Close"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
                            {apiKeyModal.id === 'paystack'
                                ? PAYSTACK_KEY_HELP
                                : `Velodesk only reads metrics from ${apiKeyModal.name}. Your credentials are validated live and encrypted server-side.`}
                        </p>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault()
                                handleApiKeySubmit()
                            }}
                            className="space-y-4"
                        >
                            {(apiKeyModal.credentialFields ?? []).map((field, index) => {
                                const inputId = `cred-${apiKeyModal.id}-${field.key}`
                                const inputClass =
                                    'w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
                                return (
                                    <div key={field.key}>
                                        <label htmlFor={inputId} className="block text-xs font-medium text-slate-800 mb-1">
                                            {index + 1}. {field.label}
                                            {field.required === false ? ' (optional)' : ''}
                                        </label>
                                        {field.options ? (
                                            <select
                                                id={inputId}
                                                value={credValues[field.key] ?? ''}
                                                onChange={(e) =>
                                                    setCredValues((v) => ({ ...v, [field.key]: e.target.value }))
                                                }
                                                className={inputClass}
                                            >
                                                {field.options.map((o) => (
                                                    <option key={o.value} value={o.value}>
                                                        {o.label}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <input
                                                id={inputId}
                                                type={field.secret ? 'password' : 'text'}
                                                autoFocus={index === 0}
                                                autoComplete="off"
                                                spellCheck={false}
                                                value={credValues[field.key] ?? ''}
                                                onChange={(e) =>
                                                    setCredValues((v) => ({ ...v, [field.key]: e.target.value }))
                                                }
                                                placeholder={field.placeholder}
                                                className={inputClass}
                                            />
                                        )}
                                        <p className="mt-1 text-[11px] text-slate-500 leading-snug">{field.help}</p>
                                    </div>
                                )
                            })}

                            {modalError && (
                                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                                    {modalError}
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setApiKeyModal(null)}
                                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={busyId === apiKeyModal.id || missingRequired(apiKeyModal, credValues)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50 transition"
                                >
                                    {busyId === apiKeyModal.id ? (
                                        <>
                                            <Loader2 size={13} className="animate-spin" />
                                            Verifying...
                                        </>
                                    ) : (
                                        'Verify & Connect'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Stripe OAuth Confirmation Modal */}
            {stripePrompt && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="w-full max-w-md rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-2xl p-6 space-y-4"
                    >
                        <div className="flex items-start justify-between">
                            <h2 className="text-lg font-semibold text-slate-900">Connect Stripe (Read-Only)</h2>
                            <button
                                type="button"
                                onClick={() => setStripePrompt(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                            You will be redirected to Stripe to authorize read-only access to your subscriptions, invoices, and customer counts. Velodesk never initiates charges or refunds.
                        </p>
                        <div className="flex items-center justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setStripePrompt(false)}
                                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
                            >
                                Cancel
                            </button>
                            <a
                                href={oauthStartUrl('stripe')}
                                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition"
                            >
                                Continue to Stripe
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
