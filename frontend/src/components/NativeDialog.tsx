'use client';

import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface NativeDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export default function NativeDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-2xl',
}: NativeDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = ref.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={maxWidthClass}
      onClose={() => {
        if (ref.current) ref.current.returnValue = '';
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutside(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutside(e)) {
          ref.current?.close();
        }
        pressedOutsideRef.current = false;
      }}
    >
      <div className="bg-paceño px-6 py-4 text-white flex items-start justify-between gap-4 border-b-2 border-[#B45309]">
        <div>
          <h1 id={titleId} className="font-official text-lg font-bold leading-snug">
            {title}
          </h1>
          {subtitle && <p className="text-xs text-red-100 mt-0.5">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Cerrar ventana"
          className="p-1.5 rounded-lg text-red-100 hover:bg-white/15 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6 max-h-[75dvh] overflow-y-auto">{children}</div>
    </dialog>
  );
}
