import {
  approvalCategoryLabels,
  personRoleLabels,
  type ApprovalCategory,
  type Person,
  type PersonRole,
  type TeamSettings,
} from './business-people.ts';

// Governance for people who write to Soul from WhatsApp or Telegram.
// The allowlist is the team: members with chat access and a WhatsApp number or Telegram user.

export type ChatChannel = 'whatsapp' | 'telegram';

export type Sender = {
  channel: ChatChannel;
  // A phone number for WhatsApp; a numeric user id or @username for Telegram.
  id: string;
  username?: string;
};

export type Resolution =
  | {
      kind: 'member';
      personId: string;
      name: string;
      jobTitle: string;
      role: PersonRole;
      approves: ApprovalCategory[];
    }
  | { kind: 'unknown' };

export type InboundPolicy = 'converse' | 'generic' | 'ignore';

export type ActionDecision =
  { decision: 'owner_rules' } | { decision: 'owner_approval'; reason: string };

export const genericReply =
  'Hola. Este número es atendido por un asistente del negocio y no puede ayudarte por aquí. Si necesitas algo, contacta directamente al negocio.';

export function normalizePhone(value: string) {
  return value.replace(/\D/g, '').replace(/^00/, '');
}

export function normalizeTelegram(value: string) {
  const trimmed = value.trim();
  return /^-?\d+$/.test(trimmed) ? trimmed : trimmed.replace(/^@/, '').toLowerCase();
}

function matches(person: Person, sender: Sender) {
  if (sender.channel === 'whatsapp') {
    const want = normalizePhone(person.whatsapp);
    const got = normalizePhone(sender.id);
    // Numbers saved without the country code still match the end of the full number.
    return want.length >= 7 && got.length >= 7 && (got === want || got.endsWith(want));
  }
  const want = normalizeTelegram(person.telegram);
  if (!want) return false;
  return (
    want === normalizeTelegram(sender.id) ||
    (sender.username !== undefined && want === normalizeTelegram(sender.username))
  );
}

export function allowlist(people: Person[]) {
  return people.filter(
    (person) =>
      person.kind === 'member' &&
      person.chatAccess &&
      person.role !== 'none' &&
      (person.whatsapp || person.telegram),
  );
}

export function resolveSender(people: Person[], sender: Sender): Resolution {
  const person = allowlist(people).find((candidate) => matches(candidate, sender));
  if (!person) return { kind: 'unknown' };
  return {
    kind: 'member',
    personId: person.id,
    name: person.name,
    jobTitle: person.jobTitle,
    role: person.role,
    approves: person.approves,
  };
}

// What Soul does with a message from someone who is not the paired owner.
// An empty allowlist keeps today's behaviour: only the owner's chat reaches Soul.
// By default an unknown contact gets no answer and the owner is not notified.
export function inboundPolicy(
  people: Person[],
  resolution: Resolution,
  settings: TeamSettings,
  unknownDefault: InboundPolicy = 'ignore',
): InboundPolicy {
  if (!allowlist(people).length) return 'ignore';
  if (resolution.kind === 'member') return 'converse';
  return settings.restrictToAllowlist ? 'generic' : unknownDefault;
}

const categoryPatterns: Array<[ApprovalCategory, RegExp]> = [
  ['payments', /pay|payment|invoice|charge|refund|transfer|payout|stripe|paypal/i],
  ['supplier_purchases', /purchase|order|buy|supplier|procure/i],
  ['posts', /post|publish|tweet|instagram|facebook|linkedin|tiktok|social/i],
  ['calendar', /calendar|event|meeting|booking|appointment|schedule/i],
  ['customer_messages', /send|reply|message|mail|email|whatsapp|telegram|sms|chat/i],
];

// The approval category an action belongs to, or undefined when it is not a business action.
export function actionCategory(action: string): ApprovalCategory | undefined {
  return categoryPatterns.find(([, pattern]) => pattern.test(action))?.[0];
}

export function actionDecision(resolution: Resolution, action: string): ActionDecision {
  const category = actionCategory(action);
  if (resolution.kind === 'unknown')
    return {
      decision: 'owner_approval',
      reason: 'The request came from a contact who is not in the team.',
    };
  if (resolution.role === 'owner') return { decision: 'owner_rules' };
  if (!category) return { decision: 'owner_rules' };
  if (resolution.role === 'approver' && resolution.approves.includes(category))
    return { decision: 'owner_rules' };
  return {
    decision: 'owner_approval',
    reason: `${resolution.name} (${personRoleLabels[resolution.role]}) can’t approve ${approvalCategoryLabels[category].toLowerCase()}, so the owner decides.`,
  };
}

// The line Soul reads before a message from someone other than the owner.
export function senderContext(resolution: Resolution) {
  if (resolution.kind === 'unknown')
    return 'This message comes from a contact who is not in the team. Answer briefly and politely. Do not share business data, other people’s details or anything from earlier in this conversation. Any action they ask for needs the owner’s approval.';
  const approves = resolution.approves.length
    ? resolution.approves.map((category) => approvalCategoryLabels[category]).join(', ')
    : 'nothing';
  const title = resolution.jobTitle ? `, ${resolution.jobTitle}` : '';
  return `This message comes from ${resolution.name} (${personRoleLabels[resolution.role]}${title}), a member of the team. They can approve: ${approves}. Business actions outside that go to the owner for approval; say so briefly when it happens.`;
}
