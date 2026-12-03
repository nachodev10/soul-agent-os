import { useEffect, type CSSProperties } from 'react';
import { DataSharing } from '../../../components/data-sharing';
import { LockKeyhole, MousePointerClick, ShieldCheck, Sparkles } from '../../../components/icons';
import { NodGlyph } from '../../../components/motion';
import { Button } from '../../../components/ui';
import { appPages } from '../../../../shared/app-links';
import { desktopRuntimeAvailable } from '../../../lib/desktop';
import { legalLinks } from '../../../../shared/onboarding';
import type { StepProps } from '..';

function differentiators(local: boolean) {
  return [
    {
      icon: MousePointerClick,
      title: 'Completa tareas',
      text: 'Soul usa tus apps y su propio navegador para completar tareas.',
    },
    {
      icon: Sparkles,
      title: 'Trabaja por iniciativa propia',
      text: `Activa la preparación automática en ${appPages['/settings/notifications']} para recibir trabajo útil a partir de cambios en tus apps, dentro de un límite mensual.`,
    },
    {
      icon: LockKeyhole,
      title: `Corre en tu ${local ? 'computador' : 'servidor'}`,
      text: 'Soul trabaja en un espacio privado. Inicia sesión con tu proveedor de IA o usa tu propia clave.',
    },
    {
      icon: ShieldCheck,
      title: 'Tú tienes el control',
      text: 'Soul te pregunta antes de hacer algo que podría ser riesgoso.',
    },
  ];
}

export function Welcome({
  onNext,
  usageShared,
  traces,
  actionLabel = 'Comenzar',
  local = desktopRuntimeAvailable() ||
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname),
  note = true,
}: Omit<StepProps, 'ownerId'> & { actionLabel?: string; local?: boolean; note?: boolean }) {
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const surface =
        event.target === document.body || event.target === document.querySelector('.ob-main');
      if (event.key !== 'Enter' || !surface || event.repeat) return;
      onNext();
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, [onNext]);

  return (
    <section className="ob-step ob-welcome">
      <div className="ob-welcome-content">
        <h1 className="ob-welcome-wordmark" aria-label="Soul">
          <NodGlyph size={48} mode="bounce" className="ob-welcome-mark" />
          <span aria-hidden="true">
            <span className="soul-wordmark">
              soul<em>agent os</em>
            </span>
          </span>
        </h1>
        <p className="ob-welcome-copy">Un asistente que te quita trabajo de encima.</p>
        <ul className="ob-welcome-points">
          {differentiators(local).map(({ icon: Icon, title, text }, index) => (
            <li
              key={title}
              className="ob-welcome-point"
              style={{ '--point-delay': `${200 + index * 90}ms` } as CSSProperties}
            >
              <span className="ob-welcome-point-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <span>
                <strong>{title}</strong>
                <span>{text}</span>
              </span>
            </li>
          ))}
        </ul>
        {usageShared && (
          <p className="ob-welcome-usage">
            Mantén activos los datos de uso para que el equipo de Soul vea dónde me trabo.
            <br />
            <DataSharing className="ob-link" usage traces={traces?.enabled} />
          </p>
        )}
        <Button onClick={onNext}>{actionLabel}</Button>
      </div>
      {note && <WelcomeNote />}
    </section>
  );
}

export function WelcomeNote() {
  return (
    <p className="ob-welcome-note">
      Esta es una versión preliminar de Soul Agent OS
      <br />
      <a className="ob-link" href={legalLinks.terms} target="_blank" rel="noreferrer">
        Términos de uso
      </a>
      {' · '}
      <a className="ob-link" href={legalLinks.privacy} target="_blank" rel="noreferrer">
        Política de privacidad
      </a>
    </p>
  );
}
