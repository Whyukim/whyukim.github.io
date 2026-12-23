// 설정 버튼과 창: 테마(라이트/다크/시스템), 움직임(켜기/줄이기/끄기). 값은 nanostores에 있다.
import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $motion, $theme, setMotion, setTheme, type Motion, type Theme } from '../../shared/preferences';

const THEMES: { value: Theme; label: string }[] = [
  { value: 'light', label: '라이트' },
  { value: 'dark', label: '다크' },
  { value: 'system', label: '시스템' },
];
const MOTIONS: { value: Motion; label: string }[] = [
  { value: 'on', label: '켜기' },
  { value: 'reduce', label: '줄이기' },
  { value: 'off', label: '끄기' },
];

function Choice<T extends string>(props: {
  legend: string;
  name: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="mt-5">
      <legend className="mb-2 font-bold">{props.legend}</legend>
      <div className="bg-soft grid grid-cols-3 gap-1 rounded-2xl p-1">
        {props.options.map((o) => (
          <label
            key={o.value}
            className="has-checked:bg-grad has-checked:text-on-grad has-focus-visible:outline-accent relative grid min-h-11.5 cursor-pointer place-items-center rounded-xl font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2"
          >
            <input
              type="radio"
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              name={props.name}
              value={o.value}
              checked={props.value === o.value}
              onChange={() => props.onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const icon = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  'aria-hidden': true,
};

export default function SettingsPanel() {
  // 서버는 저장된 값과 운영체제 설정을 모른다. 처음 그림은 서버와 같게 두고, 살아난 뒤 진짜 값을 보여 준다
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const theme = useStore($theme);
  const motion = useStore($motion);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        className="js-only hover:bg-soft text-note flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full font-semibold md:px-4"
        aria-haspopup="dialog"
        onClick={(e) => {
          // Safari는 버튼을 눌러도 포커스를 주지 않는다. 먼저 줘야 창을 닫을 때 여기로 돌아온다
          e.currentTarget.focus();
          dialog.current?.showModal();
        }}
      >
        <svg {...icon} className="size-5">
          <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="8" cy="17" r="2" />
        </svg>
        <span className="max-md:sr-only">설정</span>
      </button>
      {/* 바깥(뒤 배경)을 누르면 누른 곳이 dialog 자신이 된다 */}
      <dialog
        ref={dialog}
        aria-labelledby="settings-title"
        className="bg-bg text-ink m-auto w-[min(460px,calc(100vw-2rem))] rounded-3xl p-0 shadow-2xl backdrop:bg-black/50"
        onClick={(e) => e.target === dialog.current && close()}
      >
        <div className="p-7">
          <div className="flex items-center justify-between">
            <h2 id="settings-title" className="text-heading font-bold">
              설정
            </h2>
            <button
              type="button"
              className="hover:bg-soft grid size-11 place-items-center rounded-full"
              aria-label="닫기"
              onClick={close}
            >
              <svg {...icon} className="size-5.5">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <Choice legend="테마" name="theme" options={THEMES} value={mounted ? theme : null} onChange={setTheme} />
          <Choice legend="움직임" name="motion" options={MOTIONS} value={mounted ? motion : null} onChange={setMotion} />
          <p className="text-small text-sub mt-2">줄이기는 화면이 바뀔 때 짧게 흐려지기만 하고, 끄기는 그것도 없습니다.</p>
        </div>
      </dialog>
    </>
  );
}
