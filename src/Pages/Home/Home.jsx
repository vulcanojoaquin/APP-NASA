import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getAllApod } from "../../services/apodService";
import Card from '../../Components/Card/Card';
import { Link } from 'react-router-dom';
import FavoriteButton from '../../Components/FavoriteButton/FavoriteButton';
import FeaturedApod from '../../components/FeaturedApod/FeaturedApod';

const Home = ({ searchQuery }) => {
  const { t } = useTranslation();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Resetear búsqueda
  useEffect(() => {
    setPage(1);
    setData([]);
    setHasMore(true);
  }, [searchQuery]);

  // Cargar datos
  useEffect(() => {
    let ignore = false; // 1. Bandera para ignorar respuestas viejas

    setLoading(true);

    getAllApod(page, 10, searchQuery)
      .then(({ data: responseData, totalPages }) => {

        if (ignore) return; // 2. Si la petición fue cancelada, no hacemos nada
        if (responseData.length === 0) {
          setHasMore(false);
        } else {
          setData((prev) =>
            page === 1 ? responseData : [...prev, ...responseData]
          );
          if (page >= totalPages) { setHasMore(false); }
        }
        setLoading(false);
      })
      .catch((error) => {
        if (ignore) return;
        console.error(error);
        setLoading(false);
      });

    // 3. Cleanup: si searchQuery o page cambian antes de que llegue la respuesta,
    // marcamos ignore = true para que esa respuesta vieja no duplique datos.
    return () => {
      // ignore = true;
    };
  }, [searchQuery, page]);

  // Infinite Scroll
  useEffect(() => {
    const handleScroll = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 10;

      if (nearBottom && !loading && hasMore) {
        setPage((prev) => prev + 1);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, hasMore]);

  return (
    <main className="flex-1 bg-canvas">
      {/* Hero — imagen de fondo atenuada que se funde con el canvas */}
      <section className="relative overflow-hidden">
        {/* Imagen de fondo como textura, no como protagonista */}
        <img
          src="/hero-banner.webp"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        {/* Degradado que funde la imagen con el fondo de la página */}
        <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/60 to-transparent" />

        {/* Texto por encima — misma composición tipográfica */}
        <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-12">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-blue-400 mb-3">
            Astronomy Picture of the Day
          </p>
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight text-ink max-w-2xl leading-[1.05]">
            {t('home.title')}
          </h1>
          <p className="text-lg text-muted mt-5 max-w-xl">{t('home.subtitle')}</p>
        </div>
      </section>

      <FeaturedApod />

      <section className="max-w-7xl mx-auto px-6 pb-24">
        {loading && <p className="text-muted">{t('home.loading')}</p>}

        {!loading && data.length === 0 && (
          <p className="text-muted text-center mt-10">{t('home.noResults')}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((item, index) => (
            <Link to={`/details/${item.id}`} key={item.id}>
              <Card key={item.id || index}>
                <div className="relative">
                  <img
                    src={item.hdurl || item.url}
                    alt={item.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <FavoriteButton item={item} />
                  </div>
                </div>

                <div className="p-4">
                  <h2 className="text-ink font-medium text-base line-clamp-1">
                    {item.title}
                  </h2>
                  <p className="text-muted text-sm mt-1">{item.date}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
};

export default Home;
