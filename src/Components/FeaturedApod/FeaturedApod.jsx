import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getLatestApod } from '../../services/apodService';
import FavoriteButton from '../FavoriteButton/FavoriteButton';

const FeaturedApod = () => {
  const { t } = useTranslation();
  const [apod, setApod] = useState(null);

  useEffect(() => {
    getLatestApod().then(setApod);
  }, []);

  if (!apod) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 mb-12">
      <p className="text-xs font-medium tracking-[0.2em] uppercase text-blue-400 mb-4">
        {t('featured.label', 'Imagen destacada')}
      </p>

      <div className="relative rounded-xl overflow-hidden border border-line group">
        <img
          src={apod.hdurl || apod.url}
          alt={apod.title}
          className="w-full h-[480px] object-cover brightness-75 group-hover:brightness-90 transition-[filter] duration-300"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <p className="text-blue-300 text-sm">{apod.date}</p>
            <h2 className="text-white text-2xl md:text-3xl font-semibold tracking-tight leading-tight">
              {apod.title}
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed line-clamp-2">
              {apod.explanation}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <FavoriteButton item={apod} />
            <Link
              to={`/details/${apod.id}`}
              className="bg-white text-black text-sm font-medium px-5 py-2 rounded-lg hover:bg-slate-200 transition-colors"
            >
              {t('featured.cta', 'Ver detalle')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedApod;
