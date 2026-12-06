import { useEffect, useState, type FormEvent } from 'react';
import { HooksIcon } from './HooksIcon';
import { useLanguage } from '@/contexts/LanguageContext';
import { getRegisterUrl } from '@/lib/registerUrl';

export default function UrlInputBar() {
  const { locale } = useLanguage();
  const isSpanish = locale === 'es';
  const defaultSlug = isSpanish ? 'tu-nombre' : 'your-name';
  const [slug, setSlug] = useState(defaultSlug);

  useEffect(() => {
    setSlug((currentSlug) => {
      const isDefaultSlug = currentSlug === 'tu-nombre' || currentSlug === 'your-name' || currentSlug === '';
      return isDefaultSlug ? defaultSlug : currentSlug;
    });
  }, [defaultSlug]);

  const handleFocus = () => {
    if (slug === defaultSlug) {
      setSlug('');
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    window.location.assign(getRegisterUrl(slug === defaultSlug ? undefined : slug));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-nowrap items-center bg-white rounded-full h-14 max-w-[480px] w-full pl-2.5 pr-1.5 sm:pl-4 gap-1.5 sm:gap-3 shadow-[0_0_30px_rgba(255,255,255,0.08)] hover:shadow-[0_0_40px_rgba(255,255,255,0.12)] transition-shadow duration-500"
    >
      <div className="flex items-center gap-1.5 sm:gap-2.5 flex-1 basis-0 min-w-0">
        <HooksIcon size={20} />
        <span className="text-gray-900 text-[13px] sm:text-base font-semibold select-none shrink-0 whitespace-nowrap">hooks.store/</span>
        <input
          id="hooks-store-slug"
          name="hooks-store-slug"
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          onFocus={handleFocus}
          // 16px stops iOS zooming the page on focus; scaled to match the 13px prefix on small screens.
          className={`bg-transparent text-base origin-left scale-[0.8125] sm:scale-100 font-semibold flex-1 min-w-0 outline-none ${slug === defaultSlug ? 'text-gray-400' : 'text-gray-900'}`}
          aria-label={isSpanish ? 'Tu enlace de Hooks' : 'Your Hooks link'}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <button
        type="submit"
        className="button-shine button-shine-primary shrink-0 bg-black text-white text-[13px] sm:text-base font-semibold px-4 sm:px-5 min-h-11 py-2.5 rounded-full hover:bg-gray-900 hover:scale-[1.02] active:scale-[0.98] transition-[background-color,transform] duration-200 whitespace-nowrap"
      >
        {isSpanish ? 'Crear gratis' : 'Start for free'}
      </button>
    </form>
  );
}
