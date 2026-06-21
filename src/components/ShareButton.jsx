import { useEffect, useState } from 'react';

export default function ShareButton({
  url,
  title,
}) {
  const [status, setStatus] =
    useState('idle');

  useEffect(() => {
    if (status === 'idle') {
      return undefined;
    }

    const timeoutId = window.setTimeout(
      () => {
        setStatus('idle');
      },
      2200,
    );

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [status]);

  async function handleShare() {
    try {
      if (navigator.share) {
        await navigator.share({
          title,
          url,
        });

        setStatus('shared');
        return;
      }

      await navigator.clipboard.writeText(
        url,
      );

      setStatus('copied');
    } catch (error) {
      if (error?.name !== 'AbortError') {
        setStatus('error');
      }
    }
  }

  function getLabel() {
    switch (status) {
      case 'copied':
        return 'Tautan Disalin';
      case 'shared':
        return 'Berhasil Dibagikan';
      case 'error':
        return 'Gagal Menyalin';
      default:
        return 'Bagikan Bracket';
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-5 text-sm font-bold text-slate-200 transition hover:border-slate-600 hover:bg-slate-700"
    >
      {getLabel()}
    </button>
  );
}