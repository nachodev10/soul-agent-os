import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Field,
  Input,
  Loading,
  Notice,
} from '../components/ui';
import { api, apiBytes, ApiError, errorMessage } from '../lib/api';
import { guardNavigation } from '../lib/navigation';
import {
  businessFields,
  businessFieldPaths,
  longMax,
  photoMaxBytes,
  shortMax,
  type BusinessProfile as Profile,
  type FieldPath,
  type FieldSource,
  type Section,
} from '../../shared/business-profile';

type Photo = {
  id: string;
  caption: string;
  mimeType: string;
  bytes: number;
  addedBy: 'owner' | 'agent';
  sourceUrl: string | null;
  position: number;
  createdAt: string;
};

type Snapshot = {
  profile: Profile;
  sources: Partial<Record<FieldPath, FieldSource>>;
  revision: string | null;
  photos: Photo[];
};

type Draft = Record<FieldPath, string>;

const cards: { section: Section; title: string }[] = [
  { section: 'identity', title: 'Negocio' },
  { section: 'legal', title: 'Datos legales' },
  { section: 'location', title: 'Ubicación' },
  { section: 'contact', title: 'Contacto' },
  { section: 'operations', title: 'Horarios y políticas' },
];

const labels: Record<string, string> = {
  name: 'Nombre',
  industry: 'Rubro',
  description: 'Descripción',
  legalName: 'Razón social',
  taxId: 'Identificación fiscal',
  legalRepresentative: 'Representante legal',
  registeredAddress: 'Domicilio legal',
  address: 'Dirección',
  city: 'Ciudad',
  region: 'Región',
  postalCode: 'Código postal',
  country: 'País',
  mapsUrl: 'Enlace de Google Maps',
  phone: 'Teléfono',
  email: 'Correo',
  website: 'Sitio web',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  facebook: 'Facebook',
  hours: 'Horarios',
  policies: 'Políticas',
  tone: 'Tono',
  services: 'Servicios',
};

const askText =
  'Revisa mi negocio en internet y completa el perfil del negocio. Dime de dónde salió cada dato.';

const staleText = 'Alguien cambió este perfil. Recarga para ver la versión más reciente.';

function label(key: string) {
  if (labels[key]) return labels[key];
  const words = key.replace(/([A-Z])/g, ' $1').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function valueAt(profile: Profile, path: FieldPath) {
  const [section, key] = path.split('.') as [Section, string];
  return (profile[section] as Record<string, string | null>)[key] ?? '';
}

function toDraft(profile: Profile): Draft {
  return Object.fromEntries(
    businessFieldPaths.map((path) => [path, valueAt(profile, path)]),
  ) as Draft;
}

function sourceHost(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.host;
  } catch {
    return null;
  }
}

function PhotoImage({ photo }: { photo: Photo }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | null = null;
    apiBytes(`/api/business-profile/photos/${photo.id}`, photoMaxBytes, {
      signal: controller.signal,
      redirect: 'error',
    })
      .then((bytes) => {
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(new Blob([bytes], { type: photo.mimeType }));
        setUrl(objectUrl);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setFailed(errorMessage(error));
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [photo.id, photo.mimeType]);
  if (failed) return <span className="business-photo-missing">{failed}</span>;
  if (!url) return <span className="business-photo-missing">Cargando…</span>;
  return <img src={url} alt={photo.caption} decoding="async" />;
}

function SourceNote({ source }: { source?: FieldSource }) {
  if (!source || source.by !== 'agent') return null;
  const host = source.url ? sourceHost(source.url) : null;
  if (!source.url || !host) return <span className="field-hint">Añadido por Soul</span>;
  return (
    <span className="field-hint">
      Añadido por Soul desde{' '}
      <a href={source.url} target="_blank" rel="noopener noreferrer">
        {host}
      </a>
    </span>
  );
}

export function BusinessProfile({ onAsk }: { onAsk(text: string): void }) {
  const [data, setData] = useState<Snapshot | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [stale, setStale] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [removing, setRemoving] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<(() => void) | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const mounted = useRef(true);
  const allowExit = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    try {
      const next = await api<Snapshot>('/api/business-profile');
      if (!mounted.current) return false;
      setData(next);
      setDraft(toDraft(next.profile));
      setLoadError('');
      return true;
    } catch (failure) {
      if (mounted.current) setLoadError(errorMessage(failure));
      return false;
    }
  }, []);

  const refreshPhotos = useCallback(async () => {
    const next = await api<Snapshot>('/api/business-profile');
    if (mounted.current)
      setData((current) => (current ? { ...current, photos: next.photos } : current));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const changed =
    data && draft
      ? businessFieldPaths.filter((path) => draft[path].trim() !== valueAt(data.profile, path))
      : [];

  const unsaved = changed.length > 0;

  const leave = useCallback((action: () => void) => {
    allowExit.current = true;
    action();
    queueMicrotask(() => {
      allowExit.current = false;
    });
  }, []);

  const requestExit = (action: () => void) => {
    if (unsaved) setLeaving(() => action);
    else leave(action);
  };

  useEffect(() => {
    if (!unsaved) return;
    const stop = guardNavigation((_path, proceed) => {
      if (allowExit.current) return true;
      setLeaving(() => proceed);
      return false;
    });
    const unload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', unload);
    return () => {
      stop();
      window.removeEventListener('beforeunload', unload);
    };
  }, [unsaved]);

  function discardAndLeave() {
    if (!data || !leaving) return;
    const action = leaving;
    setLeaving(null);
    setDraft(toDraft(data.profile));
    leave(action);
  }

  async function saveAndLeave() {
    if (!leaving) return;
    const action = leaving;
    if (!(await save())) return;
    if (!mounted.current) return;
    setLeaving(null);
    leave(action);
  }

  async function save() {
    if (!data || !draft || !changed.length) return false;
    setSaving(true);
    setError('');
    try {
      const changes = Object.fromEntries(changed.map((path) => [path, draft[path].trim() || null]));
      await api('/api/business-profile', {
        method: 'PUT',
        body: JSON.stringify({ changes, revision: data.revision }),
      });
      return await load();
    } catch (failure) {
      if (!mounted.current) return false;
      if (failure instanceof ApiError && failure.status === 409) {
        setStale(true);
        setLeaving(null);
      } else setError(errorMessage(failure));
      return false;
    } finally {
      if (mounted.current) setSaving(false);
    }
  }

  async function reload() {
    setError('');
    if (await load()) setStale(false);
  }

  async function addPhoto(file: File) {
    setUploading(true);
    setPhotoError('');
    try {
      const form = new FormData();
      form.append('caption', '');
      form.append('file', file);
      await api('/api/business-profile/photos', { method: 'POST', body: form });
      await refreshPhotos();
    } catch (failure) {
      if (mounted.current) setPhotoError(errorMessage(failure));
    } finally {
      if (mounted.current) setUploading(false);
    }
  }

  async function removePhoto(id: string) {
    setRemoving(id);
    setPhotoError('');
    try {
      await api(`/api/business-profile/photos/${id}`, { method: 'DELETE' });
      await refreshPhotos();
    } catch (failure) {
      if (mounted.current) setPhotoError(errorMessage(failure));
    } finally {
      if (mounted.current) setRemoving(null);
    }
  }

  return (
    <div className="business-profile">
      <div className="business-profile-actions secondary-heading-actions">
        <Button type="button" variant="outline" onClick={() => requestExit(() => onAsk(askText))}>
          Pedir a Soul que lo complete
        </Button>
        <Button
          type="button"
          disabled={!changed.length || saving || stale}
          onClick={() => void save()}
        >
          {saving ? 'Guardando…' : 'Guardar'}
        </Button>
      </div>
      {stale && (
        <Notice>
          {staleText}{' '}
          <Button type="button" variant="outline" size="sm" onClick={() => void reload()}>
            Recargar
          </Button>
        </Notice>
      )}
      {error && <Notice>{error}</Notice>}
      {loadError && (
        <>
          <Notice>{loadError}</Notice>
          <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
            Reintentar
          </Button>
        </>
      )}
      {!data || !draft ? (
        !loadError && <Loading />
      ) : (
        <div className="business-cards">
          {cards.map(({ section, title }) => (
            <section key={section} className="business-card" aria-label={title}>
              <h2>{title}</h2>
              {businessFields[section].map((field) => {
                const path = `${section}.${field.key}` as FieldPath;
                const common = {
                  value: draft[path],
                  maxLength: field.long ? longMax : shortMax,
                  onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                    setDraft({ ...draft, [path]: event.target.value }),
                };
                return (
                  <div key={path} className="business-field">
                    <Field label={label(field.key)}>
                      {field.long ? (
                        <textarea className="input" rows={4} {...common} />
                      ) : (
                        <Input {...common} />
                      )}
                    </Field>
                    <SourceNote source={data.sources[path]} />
                  </div>
                );
              })}
            </section>
          ))}
          <section className="business-card" aria-label="Fotos">
            <h2>Fotos</h2>
            {data.photos.length > 0 && (
              <ul className="business-photos">
                {data.photos.map((photo) => (
                  <li key={photo.id}>
                    <PhotoImage photo={photo} />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={removing === photo.id}
                      aria-label={`Quitar ${photo.caption || 'foto'}`}
                      onClick={() => void removePhoto(photo.id)}
                    >
                      Quitar
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            {photoError && <Notice>{photoError}</Notice>}
            <input
              ref={picker}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) void addPhoto(file);
              }}
            />
            <div>
              <Button
                type="button"
                variant="outline"
                disabled={uploading}
                onClick={() => picker.current?.click()}
              >
                {uploading ? 'Añadiendo…' : 'Añadir foto'}
              </Button>
            </div>
          </section>
        </div>
      )}
      <Dialog
        open={leaving !== null}
        onOpenChange={(next) => {
          if (!next && !saving) setLeaving(null);
        }}
      >
        <DialogContent>
          <DialogTitle>¿Guardar los cambios?</DialogTitle>
          <DialogDescription>
            Tus cambios al perfil del negocio aún no se guardaron.
          </DialogDescription>
          {error && <Notice>{error}</Notice>}
          <div className="dialog-actions">
            <Button variant="ghost" disabled={saving} onClick={() => setLeaving(null)}>
              Seguir editando
            </Button>
            <Button variant="secondary" disabled={saving} onClick={discardAndLeave}>
              Descartar
            </Button>
            <Button disabled={saving} onClick={() => void saveAndLeave()}>
              {saving ? 'Guardando…' : 'Guardar y continuar'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
