export default function Footer() {
  return (
    <footer className="w-full bg-surface-container-low">
      <div className="max-w-[1280px] mx-auto px-gutter py-space-xl flex flex-col md:flex-row items-center justify-between gap-space-md">
        <div className="flex flex-col gap-space-2xs text-center md:text-left">
          <span className="font-headline-sm text-headline-sm text-primary">Учись-НеЛенись</span>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            © 2026 Учись-НеЛенись. Все права защищены.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-space-lg">
          <span className="font-body-sm text-body-sm text-on-surface-variant">Поддержка</span>
          <span className="font-body-sm text-body-sm text-on-surface-variant">Правила платформы</span>
          <span className="font-body-sm text-body-sm text-on-surface-variant">Политика конфиденциальности</span>
        </div>
      </div>
    </footer>
  );
}
