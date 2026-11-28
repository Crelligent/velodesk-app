import assert from 'node:assert/strict'
import { dueLifecycleStep, type LifecycleUser } from '../schedule'
import { lifecycleEmail } from '../emails'

const DAY = 86400000
const now = new Date('2026-12-10T08:00:00Z')
const user = (o: Partial<LifecycleUser> & { age: number; left?: number }): LifecycleUser => ({
    trialStartedAt: new Date(now.getTime() - o.age * DAY),
    trialEndsAt: new Date(now.getTime() + (o.left ?? 14 - o.age) * DAY),
    status: 'trialing',
    hasCard: false,
    connectedSources: 0,
    score: null,
    productEmails: false,
    sent: {},
    ...o,
})

let n = 0
const t = (name: string, fn: () => void) => { fn(); n++; console.log('ok', name) }

t('day 0: nothing yet', () => assert.equal(dueLifecycleStep(user({ age: 0.5 }), now), null))
t('day 1 unconnected: setup', () => assert.equal(dueLifecycleStep(user({ age: 1.2 }), now), 'setup'))
t('setup window closes at day 3', () => assert.equal(dueLifecycleStep(user({ age: 3.5 }), now), null))
t('day 5 unconnected: stuck', () => assert.equal(dueLifecycleStep(user({ age: 5, sent: { setup: 'x' } }), now), 'stuck'))
t('connected with score: score_ready', () =>
    assert.equal(dueLifecycleStep(user({ age: 2, connectedSources: 1, score: 54 }), now), 'score_ready'))
t('connected users never get stuck', () =>
    assert.equal(dueLifecycleStep(user({ age: 5, connectedSources: 1, score: 54, sent: { score_ready: 'x' } }), now), null))
t('features needs consent', () => {
    assert.equal(dueLifecycleStep(user({ age: 7.5, connectedSources: 1, score: 60, sent: { score_ready: 'x' } }), now), null)
    assert.equal(dueLifecycleStep(user({ age: 7.5, connectedSources: 1, score: 60, productEmails: true, sent: { score_ready: 'x' } }), now), 'features')
})
t('trial ending beats other steps, card-less only', () => {
    assert.equal(dueLifecycleStep(user({ age: 11.5, left: 2.5, productEmails: true }), now), 'trial_ending')
    assert.equal(dueLifecycleStep(user({ age: 11.5, left: 2.5, hasCard: true }), now), null)
})
t('trial ended, not converted', () =>
    assert.equal(dueLifecycleStep(user({ age: 15, left: -1, status: 'expired' }), now), 'trial_ended'))
t('trial ended but paid: nothing', () =>
    assert.equal(dueLifecycleStep(user({ age: 15, left: -1, status: 'active' }), now), null))
t('old ended trials are not emailed', () =>
    assert.equal(dueLifecycleStep(user({ age: 30, left: -10, status: 'expired' }), now), null))
t('steps never repeat', () =>
    assert.equal(dueLifecycleStep(user({ age: 1.5, sent: { setup: 'x' } }), now), null))
t('templates render with escaping and plain text', () => {
    for (const step of ['setup', 'score_ready', 'stuck', 'features', 'trial_ending', 'trial_ended'] as const) {
        const e = lifecycleEmail(step, { firstName: '<Ada>', score: 62, scoreLabel: 'Emerging PMF', trialEndsAt: now, appUrl: 'https://x.test' })
        assert.ok(e.subject.length > 5 && e.text.length > 50)
        assert.ok(e.html.includes('&lt;Ada&gt;') && !e.html.includes('<Ada>'))
        assert.ok(e.html.includes('https://x.test/email/velodesk-owl-white.png'))
    }
    assert.equal(lifecycleEmail('score_ready', { firstName: null, score: 62, scoreLabel: 'Emerging PMF', trialEndsAt: null }).subject, 'Your PMF Score is 62 (Emerging PMF)')
})
console.log(`${n} passed`)
