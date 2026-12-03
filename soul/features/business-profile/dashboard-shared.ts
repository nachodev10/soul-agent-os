import { z } from 'zod';
import { businessFieldPaths } from './business-profile.ts';

export const widgetIds = [
  'pending_approvals',
  'profile_completeness',
  'open_tasks',
  'upcoming_schedules',
  'month_spend',
  'recent_activity',
  'business_card',
] as const;
export type WidgetId = (typeof widgetIds)[number];

export const widgetCatalog: Record<WidgetId, { title: string; description: string }> = {
  pending_approvals: { title: 'Aprobaciones', description: 'Acciones que esperan tu aprobación' },
  profile_completeness: {
    title: 'Perfil',
    description: 'Cuánto del perfil de tu negocio está completo',
  },
  open_tasks: { title: 'Tareas', description: 'Tareas abiertas y las que te necesitan' },
  upcoming_schedules: {
    title: 'Programadas',
    description: 'Tareas programadas activas y la próxima ejecución',
  },
  month_spend: { title: 'Gasto del mes', description: 'Lo que Soul ha gastado este mes' },
  recent_activity: { title: 'Actividad reciente', description: 'Lo último que hizo Soul' },
  business_card: {
    title: 'Tu negocio',
    description: 'Nombre, rubro, dirección y horarios de tu negocio',
  },
};

export const widgetSizes = ['small', 'wide'] as const;
export type WidgetSize = (typeof widgetSizes)[number];

export type LayoutWidget = { id: WidgetId; size: WidgetSize };

export const defaultLayout: LayoutWidget[] = [
  { id: 'pending_approvals', size: 'small' },
  { id: 'profile_completeness', size: 'small' },
  { id: 'open_tasks', size: 'small' },
  { id: 'upcoming_schedules', size: 'small' },
  { id: 'month_spend', size: 'small' },
  { id: 'recent_activity', size: 'wide' },
];

export const layoutWidgetSchema = z.strictObject({
  id: z.enum(widgetIds),
  size: z.enum(widgetSizes),
});

export const layoutSchema = z.strictObject({
  widgets: z
    .array(layoutWidgetSchema)
    .max(widgetIds.length)
    .refine((widgets) => new Set(widgets.map((widget) => widget.id)).size === widgets.length, {
      message: 'Dashboard widgets cannot repeat',
    }),
});

export function profileCompleteness(
  profile: Partial<Record<string, Partial<Record<string, string | null | undefined>>>>,
): { filled: number; total: number } {
  const filled = businessFieldPaths.filter((path) => {
    const [section, field] = path.split('.') as [string, string];
    return (profile[section]?.[field] ?? '').trim() !== '';
  }).length;
  return { filled, total: businessFieldPaths.length };
}

export type WidgetResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

export type AttentionItem = { kind: 'approvals' | 'profile'; count: number };

export type OpenTasks = { open: number; waiting: number; doneLast7Days: number };
export type Upcoming = { active: number; next: { title: string; at: string } | null };
export type Spend = { monthUsd: number; limitUsd: number | null };
export type Activity = { at: string; title: string; source: string };

export type WidgetData = {
  pending_approvals: { pending: number };
  profile_completeness: { filled: number; total: number; photos: number };
  open_tasks: OpenTasks;
  upcoming_schedules: Upcoming;
  month_spend: Spend;
  recent_activity: { items: Activity[] };
  business_card: {
    name: string | null;
    industry: string | null;
    address: string | null;
    hours: string | null;
  };
};

export type DashboardSnapshot = {
  revision: string | null;
  layout: LayoutWidget[];
  widgets: Partial<Record<WidgetId, WidgetResult>>;
  attention: AttentionItem[];
};
