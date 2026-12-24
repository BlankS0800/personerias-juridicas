'use client';

export default function LoadingSpinner({ text = 'Cargando...', fullPage = false }: { text?: string; fullPage?: boolean }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${fullPage ? 'min-h-[60dvh]' : 'py-10'}`}>
      <div className="w-8 h-8 rounded-full border-2 border-[#E5DDD2] border-t-[#7F1D1D] animate-spin" />
      <p className="text-sm text-[#57534E] font-medium">{text}</p>
    </div>
  );
}
