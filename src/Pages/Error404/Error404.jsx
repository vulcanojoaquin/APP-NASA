import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Error404 = () => {
    const { t } = useTranslation();
    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24">
            <p className="text-7xl font-bold tracking-tight text-blue-500/90">404</p>
            <h2 className="text-2xl font-semibold text-ink mt-4 mb-3">{t('error404.title')}</h2>
            <p className="text-muted max-w-md mb-8">
                {t('error404.message')}
            </p>

            <Link
                to="/"
                className="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
            >
                {t('error404.button')}
            </Link>
        </div>
    );
};

export default Error404;
