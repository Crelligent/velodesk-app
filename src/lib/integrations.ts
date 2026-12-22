/**
 * Velodesk Integrations Module
 * Handles OAuth connections and data sync with external services
 */

import { createClient } from '@/lib/supabase/client'

// =================== TYPES ===================

export type IntegrationCategory = 'analytics' | 'payments' | 'gtm' | 'finance' | 'crm' | 'support' | 'sentiment'

export interface CredentialField {
    key: string
    label: string
    /** One line: where to find this value (from the provider's docs) */
    help: string
    secret?: boolean
    /** Defaults to true */
    required?: boolean
    placeholder?: string
    options?: { value: string; label: string }[]
}

export interface Integration {
    id: string
    name: string
    icon: string
    logo?: string
    description: string
    category: IntegrationCategory
    /** How the customer connects: OAuth via /api/integrations/oauth-start, or credentials via /api/integrations/save */
    authType: 'oauth' | 'api_key'
    recommended?: boolean
    /** Can be connected and synced today (src/lib/integrations/registry.ts has a module) */
    syncSupported: boolean
    /** Its real data feeds the PMF Score (POST /api/pmf/calculate) */
    feedsScore: boolean
    /** PMF signals it feeds, for display */
    signals?: string[]
    /** Fields the connect modal asks for (api_key providers). Stored as JSON server-side. */
    credentialFields?: CredentialField[]
    /** Why it can't be connected yet (syncSupported: false) */
    unsupportedReason?: string
}

export interface IntegrationStatus {
    provider: string
    connected: boolean
    connectedAt?: string
    status: 'connected' | 'expired' | 'error' | 'disconnected'
}

export interface SyncResult {
    provider: string
    success: boolean
    recordsProcessed?: number
    error?: string
    syncedAt: string
}

// =================== AVAILABLE INTEGRATIONS ===================

/**
 * SINGLE SOURCE OF TRUTH for integrations (UI list + connect modal, save/OAuth
 * validation, sync, scoring). Server modules live in src/lib/integrations/registry.ts.
 * syncSupported: real validate + sync exist. feedsScore: its data is used in the PMF Score.
 */
export const INTEGRATIONS: Integration[] = [
    // Analytics & Product Intelligence
    {
        id: 'mixpanel', name: 'Mixpanel', description: 'Product analytics and user behavior tracking', category: 'analytics', icon: '◉', logo: '/mixpanel.svg', authType: 'api_key', recommended: true, syncSupported: true, feedsScore: true, signals: ['Retention'],
        credentialFields: [
            { key: 'projectId', label: 'Project ID', help: 'Project Settings → Overview → Project ID.', placeholder: '4031683' },
            { key: 'username', label: 'Service account username', help: 'Organization Settings → Service Accounts; give it access to this project.' },
            { key: 'secret', label: 'Service account secret', help: 'Shown once when you create the service account.', secret: true },
            { key: 'region', label: 'Data residency', help: 'EU or India only if your project uses Mixpanel data residency.', options: [
                { value: 'us', label: 'US (default)' },
                { value: 'eu', label: 'EU' },
                { value: 'in', label: 'India' },
            ] },
        ],
    },
    {
        id: 'amplitude', name: 'Amplitude', description: 'Digital analytics and product intelligence', category: 'analytics', icon: '⚡', logo: '/amplitude-color_v1.png', authType: 'api_key', recommended: true, syncSupported: true, feedsScore: true, signals: ['Retention', 'Engagement'],
        credentialFields: [
            { key: 'apiKey', label: 'API key', help: 'Settings → Organization settings → Projects → your project → API Key.' },
            { key: 'secretKey', label: 'Secret key', help: 'Same project page, under Secret Key.', secret: true },
            { key: 'region', label: 'Data region', help: 'Choose EU if your Amplitude org is hosted in the EU.', options: [
                { value: 'us', label: 'US (default)' },
                { value: 'eu', label: 'EU data residency' },
            ] },
        ],
    },
    {
        id: 'posthog', name: 'PostHog', description: 'Product analytics and feature flags', category: 'analytics', icon: '🏠', logo: '/logo-posthog-1.jpg', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Retention', 'Engagement'],
        credentialFields: [
            { key: 'personalApiKey', label: 'Personal API key', help: 'Account settings → Personal API keys → create a key with the "Query Read" scope.', secret: true, placeholder: 'phx_...' },
            { key: 'projectId', label: 'Project ID', help: 'Project settings → General → Project ID.' },
            { key: 'host', label: 'PostHog Cloud region', help: 'The address you log in at: us.posthog.com or eu.posthog.com (self-hosted PostHog is not supported).', options: [
                { value: 'https://us.posthog.com', label: 'US Cloud (us.posthog.com)' },
                { value: 'https://eu.posthog.com', label: 'EU Cloud (eu.posthog.com)' },
            ] },
        ],
    },
    {
        id: 'google-analytics', name: 'Google Analytics', description: 'Website and app traffic: daily, weekly and monthly active users', category: 'analytics', icon: '📊', logo: '/google-analytics-4.svg',
        authType: 'oauth', recommended: true,
        // One Google OAuth app (Google Cloud) serves Analytics and Search Console; until its keys are set it shows as coming soon.
        syncSupported: Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID), feedsScore: Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID),
        signals: ['Engagement'],
        unsupportedReason: 'Google sign-in for Analytics is being set up; coming soon',
    },
    {
        id: 'google-search-console', name: 'Google Search Console', description: 'Search demand: clicks and impressions from Google Search', category: 'analytics', icon: '🔎', logo: '/logos/Google%20Search%20Console.png',
        authType: 'oauth',
        syncSupported: Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID), feedsScore: Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID),
        signals: ['Search demand (Go-to-Market)'],
        unsupportedReason: 'Google sign-in for Search Console is being set up; coming soon',
    },
    {
        id: 'segment', name: 'Segment', description: 'Customer data platform and event pipeline health', category: 'analytics', icon: 'SG', logo: '/segment-1.svg', authType: 'api_key', syncSupported: true, feedsScore: false, signals: ['Event Sources'],
        credentialFields: [
            { key: 'accessToken', label: 'Public API Token', help: 'Workspace Settings → Access Management → Tokens → Create Token (Read-only).', secret: true },
        ],
    },
    {
        id: 'hotjar', name: 'Hotjar', description: 'Heatmaps, session recordings, and user feedback surveys', category: 'analytics', icon: 'HJ', logo: '/hotjar-2.svg', authType: 'api_key', syncSupported: true, feedsScore: false, signals: ['User Feedback'],
        credentialFields: [
            { key: 'siteId', label: 'Site ID', help: 'Sites & Organizations → copy your numeric Site ID.', placeholder: '3456789' },
            { key: 'accessToken', label: 'API Access Token', help: 'Account Settings → API → Generate token with read:surveys scope.', secret: true },
        ],
    },
    {
        id: 'heap', name: 'Heap', description: 'Auto-capture product analytics', category: 'analytics', icon: 'HP', logo: '/Heap_Logo_Horizontal-Color_RGB.webp', authType: 'api_key', syncSupported: true, feedsScore: false, signals: ['Event Telemetry'],
        credentialFields: [
            { key: 'appId', label: 'App / Environment ID', help: 'Account → Manage → Projects → copy your numeric Environment ID.', placeholder: '123456789' },
            { key: 'accessToken', label: 'API Token', help: 'Account → Manage → Privacy & Security → API Tokens.', secret: true },
        ],
    },
    {
        id: 'fullstory', name: 'FullStory', description: 'Digital experience intelligence and behavioral segments', category: 'analytics', icon: 'FS', logo: '/trakop-founded-by-ravi-garg-website-integrations-marketing-automation-fullstory-logo.png', authType: 'api_key', syncSupported: true, feedsScore: false, signals: ['Behavioral Segments'],
        credentialFields: [
            { key: 'apiKey', label: 'API Key', help: 'Settings → Integrations → API Keys → Create Key (Standard or Admin).', secret: true },
            { key: 'region', label: 'Data region', help: 'Choose EU if your FullStory org is hosted in eu1.fullstory.com.', options: [
                { value: 'us', label: 'US (default)' },
                { value: 'eu', label: 'EU (eu1)' },
            ] },
        ],
    },

    // Payments & Revenue
    { id: 'stripe', name: 'Stripe', description: 'Payment processing and billing', category: 'payments', icon: '💳', logo: '/logos/Stripe.png', authType: 'oauth', recommended: true, syncSupported: true, feedsScore: true, signals: ['Revenue', 'Retention (churn)'] },
    {
        id: 'paystack', name: 'Paystack', description: 'African payments infrastructure', category: 'payments', icon: '💰', logo: '/paystack-2.svg', authType: 'api_key', recommended: true, syncSupported: true, feedsScore: true, signals: ['Revenue', 'Retention (churn)'],
        credentialFields: [
            { key: 'secretKey', label: 'Secret key', help: 'Paystack Dashboard → Settings → API Keys & Webhooks → Secret Key (sk_live_...).', secret: true, placeholder: 'sk_live_...' },
        ],
    },
    {
        id: 'flutterwave', name: 'Flutterwave', description: 'African payments: cards, transfers and mobile money', category: 'payments', icon: '🦋', logo: '/logos/Flutterwave.png', authType: 'api_key', recommended: true, syncSupported: true, feedsScore: true, signals: ['Revenue', 'Retention (churn)'],
        credentialFields: [
            { key: 'secretKey', label: 'Secret key', help: 'Flutterwave Dashboard → Settings → API Keys → Secret Key (FLWSECK-...). Velodesk only reads payments, plans and subscriptions.', secret: true, placeholder: 'FLWSECK-...' },
        ],
    },
    {
        id: 'chargebee', name: 'Chargebee', description: 'Subscription management', category: 'payments', icon: '🐝', logo: '/logos/chargebee.svg', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Revenue', 'Retention (churn)'],
        credentialFields: [
            { key: 'site', label: 'Site', help: 'The subdomain of your Chargebee URL: "acme" in acme.chargebee.com.', placeholder: 'acme' },
            { key: 'apiKey', label: 'API key', help: 'Settings → Configure Chargebee → API Keys and Webhooks → create a read-only key.', secret: true },
        ],
    },
    {
        id: 'paddle', name: 'Paddle', description: 'SaaS billing and tax compliance', category: 'payments', icon: '🏓', logo: '/logos/paddle.svg', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Revenue', 'Retention (churn)'],
        credentialFields: [
            { key: 'apiKey', label: 'API key', help: 'Paddle → Developer tools → Authentication → API keys; grant subscription.read.', secret: true, placeholder: 'pdl_live_apikey_...' },
            { key: 'environment', label: 'Environment', help: 'Live for real customers; Sandbox for test accounts.', options: [
                { value: 'live', label: 'Live' },
                { value: 'sandbox', label: 'Sandbox' },
            ] },
        ],
    },

    // CRM & Sales
    {
        id: 'hubspot', name: 'HubSpot', description: 'CRM and marketing automation', category: 'crm', icon: '🟠', logo: '/hubspot.svg',
        // OAuth ("Connect HubSpot") once the HubSpot app's client ID is set; a pasted private-app token until then
        authType: process.env.NEXT_PUBLIC_HUBSPOT_CLIENT_ID ? 'oauth' : 'api_key', recommended: true, syncSupported: true, feedsScore: true, signals: ['Growth (deals won)'],
        credentialFields: [
            { key: 'accessToken', label: 'Private app access token', help: 'Settings → Integrations → Private Apps → create an app with crm.objects.deals.read and crm.objects.contacts.read.', secret: true, placeholder: 'pat-...' },
        ],
    },
    {
        id: 'pipedrive', name: 'Pipedrive', description: 'Sales pipeline management', category: 'crm', icon: '🎯', logo: '/pipedrive.svg', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Growth (deals won)'],
        credentialFields: [
            { key: 'apiToken', label: 'API token', help: 'Profile menu → Personal preferences → API → Your personal API token.', secret: true },
        ],
    },
    {
        id: 'close', name: 'Close', description: 'Sales engagement CRM', category: 'crm', icon: '📞', logo: '/close.svg', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Growth (opportunities won)'],
        credentialFields: [
            { key: 'apiKey', label: 'API key', help: 'Settings → Developer → API Keys → New API Key.', secret: true, placeholder: 'api_...' },
        ],
    },
    {
        id: 'salesforce', name: 'Salesforce', description: 'Enterprise CRM pipeline and closed-won deals', category: 'crm', icon: 'SF', logo: '/salesforce-2.svg', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Growth (deals won)'],
        credentialFields: [
            { key: 'instanceUrl', label: 'Instance Domain', help: 'Your My Domain host (e.g. acme.my.salesforce.com).', placeholder: 'acme.my.salesforce.com' },
            { key: 'accessToken', label: 'OAuth Access Token', help: 'Setup → Apps → Connected Apps → Bearer access token with api scope.', secret: true },
        ],
    },

    // Accounting & Spend Management
    {
        id: 'quickbooks', name: 'QuickBooks', description: 'Cloud accounting, invoices, and revenue bookkeeping', category: 'finance', icon: 'QB', logo: '/logos/Quickbooks-Logo.png', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Revenue'],
        credentialFields: [
            { key: 'realmId', label: 'Company ID (Realm ID)', help: 'QuickBooks Online → Settings → Account & Settings → Billing → Company ID.', placeholder: '9130350000000000' },
            { key: 'accessToken', label: 'OAuth Access Token', help: 'Intuit Developer → OAuth 2.0 Playground or Connected App token.', secret: true },
            { key: 'environment', label: 'Environment', help: 'Production for live books; Sandbox for test companies.', options: [
                { value: 'production', label: 'Production' },
                { value: 'sandbox', label: 'Sandbox' },
            ] },
        ],
    },
    {
        id: 'xero', name: 'Xero', description: 'Online accounting software and paid invoice telemetry', category: 'finance', icon: 'XR', logo: '/logos/Xero.jpg', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Revenue'],
        credentialFields: [
            { key: 'tenantId', label: 'Xero Tenant ID', help: 'Xero Developer → Connections endpoint → tenantId UUID.', placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
            { key: 'accessToken', label: 'Access Token', help: 'Xero OAuth 2.0 Bearer token with accounting.transactions.read scope.', secret: true },
        ],
    },
    {
        id: 'ramp', name: 'Ramp', description: 'Corporate cards and marketing/GTM spend management', category: 'finance', icon: 'RM', logo: '/logos/ramp.svg', authType: 'api_key', syncSupported: true, feedsScore: false, signals: ['Spend Telemetry'],
        credentialFields: [
            { key: 'accessToken', label: 'Developer API Access Token', help: 'Ramp → Company → Developer → Create App → token with transactions:read.', secret: true },
        ],
    },

    // Support & Feedback
    {
        id: 'intercom', name: 'Intercom', description: 'Customer messaging platform', category: 'support', icon: '💬', logo: '/intercom-2.svg', authType: 'api_key', recommended: true, syncSupported: true, feedsScore: true, signals: ['Satisfaction (CSAT)'],
        credentialFields: [
            { key: 'accessToken', label: 'Access token', help: 'Developer Hub → your app → Configure → Authentication → Access token.', secret: true },
            { key: 'region', label: 'Workspace region', help: 'Choose EU or Australia if your Intercom workspace is hosted there.', options: [
                { value: 'us', label: 'US (default)' },
                { value: 'eu', label: 'EU' },
                { value: 'au', label: 'Australia' },
            ] },
        ],
    },
    {
        id: 'zendesk', name: 'Zendesk', description: 'Customer service and support', category: 'support', icon: '🎧', logo: '/zendesk-1.svg', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Satisfaction (CSAT)'],
        credentialFields: [
            { key: 'subdomain', label: 'Subdomain', help: '"acme" in acme.zendesk.com.', placeholder: 'acme' },
            { key: 'email', label: 'Agent email', help: 'Email address of the admin or agent who owns the API token.' },
            { key: 'apiToken', label: 'API token', help: 'Admin Center → Apps and integrations → APIs → Zendesk API → Settings → Add API token.', secret: true },
        ],
    },
    {
        id: 'typeform', name: 'Typeform', description: 'Forms and surveys', category: 'support', icon: '📝', logo: '/typeform.svg', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Satisfaction (NPS)'],
        credentialFields: [
            { key: 'token', label: 'Personal access token', help: 'Account → Your settings → Personal tokens → generate with forms:read and responses:read.', secret: true, placeholder: 'tfp_...' },
            { key: 'formId', label: 'Form ID', help: 'The code after /to/ in your form link (e.g. abc123 in form.typeform.com/to/abc123).' },
            { key: 'fieldId', label: 'NPS question ID', help: 'Leave blank and click Connect: we will list the 0-10 questions on that form to choose from.', required: false },
        ],
    },
    {
        id: 'canny', name: 'Canny', description: 'Feature request tracking', category: 'support', icon: '📣', logo: '/Canny_logo.png', authType: 'api_key', syncSupported: true, feedsScore: false, signals: [],
        credentialFields: [
            { key: 'apiKey', label: 'API secret key', help: 'Settings → API & Webhooks → API Secret Key.', secret: true },
        ],
    },

    // Customer Sentiment & Reviews
    {
        id: 'trustpilot', name: 'Trustpilot', description: 'Verified customer reviews and TrustScore sentiment', category: 'sentiment', icon: 'TP', logo: '/logos/trustpilot.svg', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Satisfaction (CSAT)'],
        credentialFields: [
            { key: 'businessUnitId', label: 'Business Unit ID', help: 'Trustpilot Business → Integrations → Developers → Business Unit ID.', placeholder: '5a1b2c3d4e5f6a7b8c9d0e1f' },
            { key: 'apiKey', label: 'API Key', help: 'Trustpilot Business → Integrations → Developers → API Key.', secret: true },
        ],
    },

    // Go-to-Market, Ads & Commerce
    {
        id: 'whatsapp', name: 'WhatsApp Business', description: 'Customer conversations, broadcasts, and GTM lead velocity via WhatsApp Cloud API', category: 'gtm', icon: '💬', logo: '/logos/Whatsapp%20business.webp', authType: 'api_key', recommended: true, syncSupported: true, feedsScore: true, signals: ['Customer Conversations (GTM)', 'Leads (GTM)'],
        credentialFields: [
            { key: 'wabaId', label: 'WhatsApp Business Account ID (WABA ID)', help: 'Meta Business Settings → Accounts → WhatsApp Accounts → copy the numeric ID.', placeholder: '102938475610293' },
            { key: 'accessToken', label: 'Cloud API Access Token', help: 'Meta Business Settings → System Users → Generate Token with whatsapp_business_management permission.', secret: true },
            { key: 'phoneNumberId', label: 'Phone Number ID (optional)', help: 'WhatsApp Manager → Phone Numbers → copy Phone Number ID to track quality rating.', required: false, placeholder: '109876543210987' },
        ],
    },
    {
        id: 'meta-ads', name: 'Meta Ads (Instagram & Facebook)', description: 'Ad spend, clicks, and lead conversions for CAC vs. retention', category: 'gtm', icon: '📣', logo: '/logos/meta-ads.svg', authType: 'api_key', recommended: true, syncSupported: true, feedsScore: true, signals: ['Acquisition Spend (GTM)', 'Leads (GTM)'],
        credentialFields: [
            { key: 'adAccountId', label: 'Ad Account ID', help: 'Meta Ads Manager → top-left account dropdown (numbers only, e.g. 1234567890).', placeholder: '1234567890' },
            { key: 'accessToken', label: 'Marketing API Access Token', help: 'Meta Business Settings → System Users → Generate Token with ads_read permission.', secret: true },
        ],
    },
    {
        id: 'shopify', name: 'Shopify', description: 'Storefront orders, revenue, and repeat-buyer retention', category: 'gtm', icon: '🛍️', logo: '/logos/shopify.svg', authType: 'api_key', recommended: true, syncSupported: true, feedsScore: true, signals: ['Revenue', 'Repeat Buyers (GTM)'],
        credentialFields: [
            { key: 'storeDomain', label: 'Store domain', help: 'Your Shopify domain (e.g. your-store.myshopify.com).', placeholder: 'your-store.myshopify.com' },
            { key: 'accessToken', label: 'Admin API access token', help: 'Shopify Admin → Apps → Develop apps → Admin API access token (read_orders, read_customers).', secret: true, placeholder: 'shpat_...' },
        ],
    },
    {
        id: 'mailchimp', name: 'Mailchimp', description: 'Email list growth and campaign demand telemetry', category: 'gtm', icon: '✉️', logo: '/logos/Mailchimp.png', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Audience Demand (GTM)'],
        credentialFields: [
            { key: 'apiKey', label: 'API key', help: 'Mailchimp → Profile → Extras → API keys (ends in your data center, e.g. -us21).', secret: true },
        ],
    },
    {
        id: 'google-ads', name: 'Google Ads', description: 'Search campaign spend, clicks, and conversion CAC', category: 'gtm', icon: 'GA', logo: '/logos/google-ads.svg', authType: 'api_key', syncSupported: true, feedsScore: true, signals: ['Acquisition Spend (GTM)', 'Leads (GTM)'],
        credentialFields: [
            { key: 'customerId', label: 'Customer ID (10 digits)', help: 'Google Ads top-right account number (numbers only, e.g. 1234567890).', placeholder: '1234567890' },
            { key: 'developerToken', label: 'Developer Token', help: 'Google Ads Manager → Tools → API Center → Developer Token.', secret: true },
            { key: 'accessToken', label: 'OAuth Access Token', help: 'Google Cloud OAuth token with https://www.googleapis.com/auth/adwords scope.', secret: true },
        ],
    },
]

export const CATEGORIES: { id: IntegrationCategory; label: string }[] = [
    { id: 'gtm', label: 'Go-to-Market, Ads & Commerce' },
    { id: 'analytics', label: 'Analytics & Product Intelligence' },
    { id: 'payments', label: 'Payments & Revenue' },
    { id: 'crm', label: 'CRM & Sales' },
    { id: 'support', label: 'Support & Feedback' },
    { id: 'finance', label: 'Accounting & Spend Management' },
    { id: 'sentiment', label: 'Customer Sentiment & Reviews' },
]

// =================== CONNECTION FUNCTIONS ===================

/**
 * Get all connected integrations for current user
 */
export async function getConnectedIntegrations(): Promise<IntegrationStatus[]> {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return []

    const { data, error } = await supabase
        .from('integration_tokens')
        .select('provider, status, created_at')
        .eq('user_id', user.id)

    if (error) {
        console.error('Error fetching integrations:', error)
        return []
    }

    return (data || []).map(row => ({
        provider: row.provider,
        connected: row.status === 'connected',
        connectedAt: row.created_at,
        status: row.status as IntegrationStatus['status']
    }))
}

/**
 * Connect an integration using API key
 */
export async function connectWithApiKey(
    provider: string,
    apiKey: string
): Promise<{ success: boolean; error?: string }> {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { success: false, error: 'Not authenticated' }

    // Validate the API key by making a test call
    const isValid = await validateApiKey(provider, apiKey)
    if (!isValid) {
        return { success: false, error: 'Invalid API key' }
    }

    // Secrets are written server-side (session-scoped, plan limits enforced)
    const response = await fetch('/api/integrations/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, accessToken: apiKey }),
    })
    const result = await response.json().catch(() => ({}))

    if (!response.ok) {
        return { success: false, error: result.error || 'Failed to save integration' }
    }

    return { success: true }
}

/**
 * Initiate OAuth flow for an integration
 */
export function initiateOAuth(provider: string): void {
    // The server builds the provider URL and sets the CSRF state cookie
    window.location.href = `/api/integrations/oauth-start?provider=${encodeURIComponent(provider)}`
}

/**
 * Disconnect an integration
 */
export async function disconnect(
    provider: string
): Promise<{ success: boolean; error?: string }> {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { success: false, error: 'Not authenticated' }

    const { error } = await supabase
        .from('integration_tokens')
        .delete()
        .eq('user_id', user.id)
        .eq('provider', provider)

    if (error) {
        return { success: false, error: error.message }
    }

    return { success: true }
}

// =================== DATA SYNC ===================

/**
 * Sync data from an integration
 */
export async function syncIntegration(provider: string): Promise<SyncResult> {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { provider, success: false, error: 'Not authenticated', syncedAt: new Date().toISOString() }
    }

    // Check the integration exists (the token itself never leaves the server)
    const { data: token } = await supabase
        .from('integration_tokens')
        .select('provider')
        .eq('user_id', user.id)
        .eq('provider', provider)
        .single()

    if (!token) {
        return { provider, success: false, error: 'Integration not connected', syncedAt: new Date().toISOString() }
    }

    // Call the sync edge function
    try {
        const response = await fetch('/api/integrations/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider })
        })

        const result = await response.json()

        return {
            provider,
            success: result.success,
            recordsProcessed: result.recordsProcessed,
            error: result.error,
            syncedAt: new Date().toISOString()
        }
    } catch (error) {
        return {
            provider,
            success: false,
            error: error instanceof Error ? error.message : 'Sync failed',
            syncedAt: new Date().toISOString()
        }
    }
}

/**
 * Sync all connected integrations
 */
export async function syncAllIntegrations(): Promise<SyncResult[]> {
    const connected = await getConnectedIntegrations()
    const results = await Promise.all(
        connected.filter(i => i.connected).map(i => syncIntegration(i.provider))
    )
    return results
}

// =================== HELPERS ===================

async function validateApiKey(provider: string, apiKey: string): Promise<boolean> {
    // In production, make actual API calls to validate
    // For now, just check if the key is non-empty
    if (!apiKey || apiKey.length < 10) return false

    // Provider-specific validation endpoints
    const validationEndpoints: Record<string, string> = {
        'mixpanel': 'https://mixpanel.com/api/2.0/jql',
        'stripe': 'https://api.stripe.com/v1/balance',
        'hubspot': 'https://api.hubapi.com/crm/v3/objects/contacts',
    }

    // TODO: Implement actual validation
    return true
}

export function getIntegrationByProvider(provider: string): Integration | undefined {
    return INTEGRATIONS.find(i => i.id === provider)
}

export function getIntegrationsByCategory(category: string): Integration[] {
    return INTEGRATIONS.filter(i => i.category === category)
}
