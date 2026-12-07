import { useId, useRef } from 'react';
import { useT } from './useT';

export function getOpenHelp() {
  return document.querySelector<HTMLDialogElement>('.help-dialog[open]');
}

export function HelpButton({ icon = false }: { icon?: boolean }) {
  const { t } = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        className={icon ? 'icon help-icon' : 'help-trigger'}
        aria-label={t.help}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        {icon ? <span aria-hidden="true">?</span> : t.help}
      </button>
      <dialog ref={dialog} className="help-dialog" aria-labelledby={titleId}>
        <h2 id={titleId}>{t.help}</h2>
        <p>{t.helpRules}</p>
        <ol>
          <li>{t.helpEntry}</li>
          <li>{t.helpPencil}</li>
          <li>{t.helpTools}</li>
        </ol>
        <p className="help-tip">
          <strong>{t.helpTipLabel}</strong> {t.helpTip}
        </p>
        <form method="dialog">
          <button type="submit" className="primary">
            {t.close}
          </button>
        </form>
      </dialog>
    </>
  );
}
