import React from 'react';

/* Título hecho de trozos: texto normal o { g } con el degradado de marca */
export function Title({ as: Tag = 'h2', parts, className = '', id }) {
  return (
    <Tag id={id} className={'tv3d-split ' + className}>
      {parts.map((p, i) => (typeof p === 'string' ? <React.Fragment key={i}>{p}</React.Fragment> : <span key={i} className="g">{p.g}</span>))}
    </Tag>
  );
}

/* Marco de teléfono fijo; dentro cambian las pantallas (opacidad y 24 px, 450 ms) */
export function Phone({ screens, active, className = '', label }) {
  return (
    <div className={'tv3d-phone ' + className} role="img" aria-label={label}>
      <div className="tv3d-phone-in">
        {screens.map((s, i) => (
          <img key={s} src={s} alt="" width="390" height="844" decoding="async" className={i === active ? 'is-on' : (i < active ? 'is-past' : '')} />
        ))}
      </div>
    </div>
  );
}

/* Logo plano de respaldo cuando no hay WebGL */
export const FallbackMark = React.forwardRef(function FallbackMark({ label }, ref) {
  return (
    <div className="tv3d-fallback" ref={ref} role="img" aria-label={label}>
      <svg viewBox="0 0 64 64">
        <defs>
          <linearGradient id="tv3dfg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#F07623" /><stop offset=".5" stopColor="#B95C69" /><stop offset="1" stopColor="#6A4398" /></linearGradient>
          <mask id="tv3dfm"><rect width="64" height="64" fill="#fff" /><circle cx="32" cy="32" r="10.8" fill="#000" /></mask>
        </defs>
        <g transform="rotate(-12 32 32)" fill="url(#tv3dfg)">
          <g mask="url(#tv3dfm)">
            <rect className="t t1" x="3.4" y="3.4" width="27.6" height="27.6" rx="4.6" />
            <rect className="t t2" x="33" y="3.4" width="27.6" height="27.6" rx="4.6" />
            <rect className="t t3" x="3.4" y="33" width="27.6" height="27.6" rx="4.6" />
            <rect className="t t4" x="33" y="33" width="27.6" height="27.6" rx="4.6" />
          </g>
          <circle cx="32" cy="32" r="8.6" />
        </g>
      </svg>
    </div>
  );
});

/* Marca para el preloader: se llena de abajo arriba */
export function LoaderMark({ fill }) {
  return (
    <svg className="tv3d-lmark" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="tv3dlg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#F07623" /><stop offset=".5" stopColor="#B95C69" /><stop offset="1" stopColor="#8E5BD0" /></linearGradient>
        <mask id="tv3dlm"><rect width="64" height="64" fill="#fff" /><circle cx="32" cy="32" r="10.8" fill="#000" /></mask>
        <clipPath id="tv3dlc"><rect x="-8" width="80" y={72 - fill * 80} height="80" /></clipPath>
      </defs>
      <g transform="rotate(-12 32 32)">
        <g mask="url(#tv3dlm)" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth=".8">
          <rect x="3.4" y="3.4" width="27.6" height="27.6" rx="4.6" /><rect x="33" y="3.4" width="27.6" height="27.6" rx="4.6" />
          <rect x="3.4" y="33" width="27.6" height="27.6" rx="4.6" /><rect x="33" y="33" width="27.6" height="27.6" rx="4.6" />
        </g>
        <circle cx="32" cy="32" r="8.6" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth=".8" />
        <g clipPath="url(#tv3dlc)" fill="url(#tv3dlg)">
          <g mask="url(#tv3dlm)">
            <rect x="3.4" y="3.4" width="27.6" height="27.6" rx="4.6" /><rect x="33" y="3.4" width="27.6" height="27.6" rx="4.6" />
            <rect x="3.4" y="33" width="27.6" height="27.6" rx="4.6" /><rect x="33" y="33" width="27.6" height="27.6" rx="4.6" />
          </g>
          <circle cx="32" cy="32" r="8.6" />
        </g>
      </g>
    </svg>
  );
}
