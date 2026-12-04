import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { PageTitle } from '../components/page-title';
import { Tabs } from '../components/tabs';
import { Button, Loading, Notice } from '../components/ui';
import { usePageData } from '../hooks/use-page-data';
import { api, ApiError, errorMessage } from '../lib/api';
import { formatDateTime, useDateFormat, type DateFormat } from '../lib/date-format';
import { money } from '../lib/money';
import { cn } from '../lib/utils';
import { t } from '../lib/i18n';
import {
  defaultLayout,
  widgetCatalog,
  widgetIds,
  type AttentionItem,
  type DashboardSnapshot,
  type LayoutWidget,
  type WidgetData,
  type WidgetId,
  type WidgetResult,
} from '../../shared/business-dashboard';
import {
  automationSchedule,
  automationTemplates,
  kindLabels,
  needLabels,
  type AutomationId,
} from '../../shared/business-automations';
import { BusinessProfile } from './business';
import { BusinessGallery } from './business-gallery';
import { BusinessTeam } from './business-team';
import './business-hub.css';

type Tab = 'overview' | 'profile' | 'gallery' | 'team';

const arrangeText =
  'Propose a layout for my business dashboard that fits my business profile, using your dashboard tools, and explain why you chose it.';

function plural(count: number, one: string, many: string) {
  return t(count === 1 ? one : many, { count });
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="business-widget-empty">{children}</p>;
}

function Figure({ value, label }: { value: ReactNode; label?: ReactNode }) {
  return (
    <p className="business-widget-figure">
      <strong>{value}</strong>
      {label && <span>{label}</span>}
    </p>
  );
}

function Automations({
  card,
  format,
  onProfile,
  onChanged,
}: {
  card: WidgetData['automations'];
  format: DateFormat;
  onProfile(): void;
  onChanged(): Promise<void>;
}) {
  const [busy, setBusy] = useState<AutomationId | null>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  async function turnOn(id: AutomationId) {
    setBusy(id);
    setError('');
    setDone('');
    try {
      await api('/api/schedules', {
        method: 'POST',
        body: JSON.stringify(automationSchedule(id, format.timeZone)),
        signal: AbortSignal.timeout(10000),
      });
      setDone(
        t('{name} is on. You can change it in Scheduled.', {
          name: t(automationTemplates[id].title),
        }),
      );
      await onChanged();
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {card.kind ? (
        <p className="business-widget-note">
          {t('Picked for {kind}.', { kind: t(kindLabels[card.kind]) })}
        </p>
      ) : (
        <p className="business-widget-note">
          {t('Add your industry in Profile and Soul will pick the ones that fit your business.')}
        </p>
      )}
      <ul className="business-automations">
        {card.items.map((item) => {
          const template = automationTemplates[item.id];
          const missing = item.missing.map((path) => t(needLabels[path] ?? path));
          return (
            <li key={item.id}>
              <div>
                <strong>
                  {t(template.title)}
                  {item.recommended && !item.scheduleId && (
                    <span className="business-automation-badge">{t('Recommended')}</span>
                  )}
                </strong>
                <span>{t(template.description)}</span>
                <span className="business-widget-note">
                  {t(template.when)}
                  {missing.length > 0 && !item.scheduleId && (
                    <>
                      {' · '}
                      <button type="button" className="business-link" onClick={onProfile}>
                        {t('Add {fields} to your profile', { fields: missing.join(', ') })}
                      </button>{' '}
                      {t('for better results')}
                    </>
                  )}
                </span>
              </div>
              {item.scheduleId ? (
                <span className="business-automation-state">
                  {item.enabled ? t('On') : t('Paused')}
                </span>
              ) : (
                <Button
                  type="button"
                  variant={item.recommended ? 'default' : 'outline'}
                  size="sm"
                  aria-label={t('Turn on {name}', { name: t(template.title) })}
                  disabled={busy !== null}
                  onClick={() => void turnOn(item.id)}
                >
                  {busy === item.id ? t('Turning on…') : t('Turn on')}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="sr-only" role="status" aria-live="polite">
        {done}
      </p>
      {done && <p className="business-widget-note">{done}</p>}
      {error && <Notice>{error}</Notice>}
    </>
  );
}

function WidgetBody({
  id,
  data,
  format,
  onProfile,
  onChanged,
}: {
  id: WidgetId;
  data: unknown;
  format: DateFormat;
  onProfile(): void;
  onChanged(): Promise<void>;
}) {
  switch (id) {
    case 'pending_approvals': {
      const { pending } = data as WidgetData['pending_approvals'];
      if (!pending) return <Empty>{t('Nothing waiting for you')}</Empty>;
      return <Figure value={pending} label={t('waiting for your approval')} />;
    }
    case 'profile_completeness': {
      const { filled, total, photos } = data as WidgetData['profile_completeness'];
      return (
        <>
          <Figure
            value={t('{filled} of {total} fields', { filled, total })}
            label={plural(photos, '{count} photo', '{count} photos')}
          />
          <div>
            <Button type="button" variant="outline" size="sm" onClick={onProfile}>
              {filled === total ? t('View profile') : t('Complete profile')}
            </Button>
          </div>
        </>
      );
    }
    case 'open_tasks': {
      const { open, waiting, doneLast7Days } = data as WidgetData['open_tasks'];
      const done = doneLast7Days ? t('{count} done this week', { count: doneLast7Days }) : null;
      if (!open)
        return (
          <>
            <Empty>{t('No open tasks. Ask Soul in chat to take something on.')}</Empty>
            {done && <p className="business-widget-note">{done}</p>}
          </>
        );
      return (
        <>
          <Figure value={open} label={t('open')} />
          <p className="business-widget-note">
            {[waiting ? t('{count} need you', { count: waiting }) : null, done]
              .filter(Boolean)
              .join(' · ') || t('Soul is on it')}
          </p>
        </>
      );
    }
    case 'upcoming_schedules': {
      const { active, next } = data as WidgetData['upcoming_schedules'];
      if (!active)
        return <Empty>{t('No schedules yet. Ask Soul in chat or add one in Scheduled.')}</Empty>;
      return (
        <>
          <Figure value={active} label={t('active')} />
          <p className="business-widget-note">
            {next
              ? t('Next: {title}, {at}', { title: next.title, at: formatDateTime(next.at, format) })
              : t('No runs coming up')}
          </p>
        </>
      );
    }
    case 'month_spend': {
      const { monthUsd, limitUsd } = data as WidgetData['month_spend'];
      return (
        <Figure
          value={money(monthUsd)}
          label={limitUsd === null ? undefined : t('of {limit} limit', { limit: money(limitUsd) })}
        />
      );
    }
    case 'recent_activity': {
      const { items } = data as WidgetData['recent_activity'];
      if (!items.length)
        return <Empty>{t('No activity yet. What Soul does will show up here.')}</Empty>;
      return (
        <ul className="business-activity">
          {items.map((item, index) => (
            <li key={`${item.at}-${index}`}>
              <span>{item.title}</span>
              <time dateTime={item.at}>{formatDateTime(item.at, format)}</time>
            </li>
          ))}
        </ul>
      );
    }
    case 'business_card': {
      const card = data as WidgetData['business_card'];
      const lines = (['industry', 'address', 'hours'] as const).flatMap((field) =>
        card[field] ? [{ field, text: card[field] }] : [],
      );
      if (!card.name && !lines.length)
        return (
          <>
            <Empty>{t('No details yet. Add them in Profile.')}</Empty>
            <div>
              <Button type="button" variant="outline" size="sm" onClick={onProfile}>
                {t('Open profile')}
              </Button>
            </div>
          </>
        );
      return (
        <div className="business-widget-card">
          {card.name && <strong>{card.name}</strong>}
          {lines.map(({ field, text }) => (
            <span key={field}>{text}</span>
          ))}
        </div>
      );
    }
    case 'automations':
      return (
        <Automations
          card={data as WidgetData['automations']}
          format={format}
          onProfile={onProfile}
          onChanged={onChanged}
        />
      );
  }
}

function Attention({ items, onProfile }: { items: AttentionItem[]; onProfile(): void }) {
  if (!items.length) return null;
  return (
    <ul className="business-attention" aria-label={t('Needs your attention')}>
      {items.map((item) =>
        item.kind === 'approvals' ? (
          <li key={item.kind}>
            {plural(
              item.count,
              '{count} action is waiting for your approval.',
              '{count} actions are waiting for your approval.',
            )}
          </li>
        ) : (
          <li key={item.kind}>
            <span>{t('Your business profile is mostly empty.')}</span>
            <Button type="button" variant="outline" size="sm" onClick={onProfile}>
              {t('Complete profile')}
            </Button>
          </li>
        ),
      )}
    </ul>
  );
}

function RetryNotice({ error, onRetry }: { error: string; onRetry(): void }) {
  return (
    <Notice>
      {error}{' '}
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        {t('Try again')}
      </Button>
    </Notice>
  );
}

function known(layout: LayoutWidget[]) {
  return layout.filter(({ id }) => Object.hasOwn(widgetCatalog, id));
}

function sameLayout(left: LayoutWidget[], right: LayoutWidget[]) {
  return (
    left.length === right.length &&
    left.every(
      (widget, index) => widget.id === right[index]?.id && widget.size === right[index]?.size,
    )
  );
}

function controlSelector(id: WidgetId, control?: string) {
  return control
    ? `[data-widget="${id}"] [data-control="${control}"]`
    : `[data-widget="${id}"] .business-widget-tools button:not(:disabled)`;
}

type Editing = { revision: string | null; saved: LayoutWidget[]; draft: LayoutWidget[] };

function Overview({
  snapshot,
  error,
  onRetry,
  onProfile,
  onSaved,
  onAsk,
}: {
  snapshot: DashboardSnapshot | null;
  error: string;
  onRetry(): Promise<void>;
  onProfile(): void;
  onSaved(revision: string, layout: LayoutWidget[]): void;
  onAsk(text: string): void;
}) {
  const format = useDateFormat();
  const addId = useId();
  const root = useRef<HTMLDivElement>(null);
  const focusNext = useRef<string | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [stale, setStale] = useState('');
  const [announcement, setAnnouncement] = useState('');

  useLayoutEffect(() => {
    const selector = focusNext.current;
    if (!selector) return;
    focusNext.current = null;
    root.current?.querySelector<HTMLElement>(selector)?.focus();
  });

  const retry = () => void onRetry();

  if (!snapshot)
    return error ? (
      <div className="business-overview">
        <RetryNotice error={error} onRetry={retry} />
      </div>
    ) : (
      <Loading />
    );

  const layout = editing ? editing.draft : known(snapshot.layout);
  const missing = widgetIds.filter((id) => !layout.some((widget) => widget.id === id));

  function change(draft: LayoutWidget[]) {
    setEditing((current) => current && { ...current, draft });
  }

  function announce(text: string) {
    setAnnouncement((current) => (current === text ? `${text}\u00a0` : text));
  }

  function start() {
    if (!snapshot) return;
    const saved = known(snapshot.layout);
    setEditing({ revision: snapshot.revision, saved, draft: saved });
    setSaveError('');
    setStale('');
    focusNext.current = '[data-control="done"]';
  }

  function finish() {
    setEditing(null);
    setSaveError('');
    setStale('');
    focusNext.current = '[data-control="customize"]';
  }

  function cancel() {
    if (stale) void onRetry();
    finish();
  }

  function move(index: number, by: -1 | 1) {
    const target = index + by;
    const draft = [...layout];
    const [widget] = draft.splice(index, 1);
    if (!widget || target < 0 || target > draft.length) return;
    draft.splice(target, 0, widget);
    change(draft);
    const forward = by < 0 ? 'up' : 'down';
    const back = by < 0 ? 'down' : 'up';
    const edge = by < 0 ? target === 0 : target === draft.length - 1;
    const control = edge ? back : forward;
    focusNext.current = controlSelector(widget.id, control);
    announce(t('Moved to position {position}', { position: target + 1 }));
  }

  function resize(index: number) {
    change(
      layout.map((widget, position) =>
        position === index
          ? { ...widget, size: widget.size === 'wide' ? 'small' : 'wide' }
          : widget,
      ),
    );
  }

  function hide(index: number) {
    const draft = layout.filter((_, position) => position !== index);
    change(draft);
    const next = draft[index];
    focusNext.current = next ? controlSelector(next.id) : '[data-control="add-heading"]';
  }

  function add(id: WidgetId) {
    const size = defaultLayout.find((widget) => widget.id === id)?.size ?? 'small';
    change([...layout, { id, size }]);
    focusNext.current = controlSelector(id);
  }

  async function done() {
    if (!editing) return;
    if (sameLayout(editing.draft, editing.saved)) return finish();
    setSaving(true);
    setSaveError('');
    try {
      const { revision } = await api<{ revision: string }>('/api/business-dashboard', {
        method: 'PUT',
        body: JSON.stringify({ revision: editing.revision, widgets: editing.draft }),
      });
      onSaved(revision, editing.draft);
      await onRetry();
      finish();
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 409) {
        setStale(failure.message);
        focusNext.current = '[data-control="reload"]';
      } else {
        setSaveError(errorMessage(failure));
        focusNext.current = '[data-control="done"]';
      }
    } finally {
      setSaving(false);
    }
  }

  async function reload() {
    await onRetry();
    finish();
  }

  return (
    <div className="business-overview" ref={root}>
      <div className="business-overview-actions secondary-heading-actions">
        {editing ? (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => onAsk(arrangeText)}
            >
              {t('Ask Soul to arrange it')}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => change(defaultLayout.map((widget) => ({ ...widget })))}
            >
              {t('Reset to default')}
            </Button>
            <Button type="button" variant="outline" disabled={saving} onClick={cancel}>
              {t('Cancel')}
            </Button>
            <Button
              type="button"
              data-control="done"
              disabled={saving || !!stale}
              onClick={() => void done()}
            >
              {saving ? t('Saving…') : t('Done')}
            </Button>
          </>
        ) : (
          <Button type="button" variant="outline" data-control="customize" onClick={start}>
            {t('Customize')}
          </Button>
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      {stale && (
        <Notice>
          {stale}{' '}
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-control="reload"
            onClick={() => void reload()}
          >
            {t('Reload')}
          </Button>
        </Notice>
      )}
      {saveError && <Notice>{saveError}</Notice>}
      {error && <RetryNotice error={error} onRetry={retry} />}
      <Attention items={snapshot.attention} onProfile={onProfile} />
      {!editing && !layout.length && (
        <div className="business-widgets-empty">
          <Empty>{t('No cards yet. Customize to add some.')}</Empty>
          <div>
            <Button type="button" variant="outline" size="sm" onClick={start}>
              {t('Customize')}
            </Button>
          </div>
        </div>
      )}
      <div className={cn('business-widgets', editing && 'business-widgets-editing')}>
        {layout.map(({ id, size }, index) => {
          const result: WidgetResult | undefined = snapshot.widgets[id];
          if (!result && !editing) return null;
          const body = !result ? (
            <Empty>{t('Shows after you save')}</Empty>
          ) : result.ok ? (
            <WidgetBody
              id={id}
              data={result.data}
              format={format}
              onProfile={onProfile}
              onChanged={onRetry}
            />
          ) : (
            <div className="business-widget-error">
              <p>{result.error}</p>
              <div>
                <Button type="button" variant="outline" size="sm" onClick={retry}>
                  {t('Try again')}
                </Button>
              </div>
            </div>
          );
          return (
            <section
              key={id}
              className={cn('business-widget', `business-widget-${size}`)}
              aria-label={t(widgetCatalog[id].title)}
              data-widget={id}
            >
              <h2>{t(widgetCatalog[id].title)}</h2>
              {editing ? (
                <>
                  <div className="business-widget-tools">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      data-control="up"
                      disabled={saving || index === 0}
                      onClick={() => move(index, -1)}
                    >
                      {t('Move up')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      data-control="down"
                      disabled={saving || index === layout.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      {t('Move down')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={saving}
                      onClick={() => resize(index)}
                    >
                      {size === 'wide' ? t('Make small') : t('Make wide')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={saving}
                      onClick={() => hide(index)}
                    >
                      {t('Hide')}
                    </Button>
                  </div>
                  <div className="business-widget-preview" inert>
                    {body}
                  </div>
                </>
              ) : (
                body
              )}
            </section>
          );
        })}
      </div>
      {editing && (
        <section className="business-add" aria-labelledby={addId}>
          <h2 id={addId} tabIndex={-1} data-control="add-heading">
            {t('Add a card')}
          </h2>
          {missing.length ? (
            <ul>
              {missing.map((id) => (
                <li key={id}>
                  <div>
                    <strong>{t(widgetCatalog[id].title)}</strong>
                    <span>{t(widgetCatalog[id].description)}</span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={t('Add {card}', { card: t(widgetCatalog[id].title) })}
                    disabled={saving}
                    onClick={() => add(id)}
                  >
                    {t('Add')}
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{t('Every card is on your dashboard.')}</Empty>
          )}
        </section>
      )}
    </div>
  );
}

export function Business({ onAsk }: { onAsk(text: string): void }) {
  const [tab, setTab] = useState<Tab>('overview');
  const id = useId();
  const { data, error, refresh, update } =
    usePageData<DashboardSnapshot>('/api/business-dashboard');

  function select(next: Tab) {
    setTab(next);
    if (next === 'overview') void refresh();
  }

  return (
    <div className="content-page secondary-page business-page">
      <header className="page-heading secondary-heading">
        <PageTitle path="/business" />
      </header>
      <Tabs
        id={id}
        panelId={`${id}-panel`}
        className="business-tabs"
        label={t('Business views')}
        value={tab}
        items={[
          { value: 'overview', label: t('Overview') },
          { value: 'profile', label: t('Profile') },
          { value: 'gallery', label: t('Gallery') },
          { value: 'team', label: t('Team') },
        ]}
        onValueChange={select}
      />
      <div
        className="business-panel"
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${tab}`}
      >
        <div hidden={tab !== 'overview'}>
          <Overview
            snapshot={data}
            error={error}
            onRetry={refresh}
            onProfile={() => select('profile')}
            onSaved={(revision, layout) =>
              update((current) => current && { ...current, revision, layout })
            }
            onAsk={onAsk}
          />
        </div>
        <div hidden={tab !== 'profile'}>
          <BusinessProfile onAsk={onAsk} />
        </div>
        <div hidden={tab !== 'gallery'}>
          <BusinessGallery active={tab === 'gallery'} onAsk={onAsk} />
        </div>
        <div hidden={tab !== 'team'}>
          <BusinessTeam active={tab === 'team'} onAsk={onAsk} />
        </div>
      </div>
    </div>
  );
}
