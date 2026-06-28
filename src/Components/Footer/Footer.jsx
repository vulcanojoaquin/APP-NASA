import { useTranslation } from 'react-i18next';

const Footer = () => {
    const { t } = useTranslation();
    return (
        <footer className="bg-surface border-t border-line text-ink py-8 px-4 mt-auto">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-center md:text-left gap-6">
                <div>
                    <h3 className="font-semibold text-lg mb-1">{t('footer.title')}</h3>
                    <p className="text-sm text-muted">{t('footer.subtitle')}</p>
                </div>
                <div className="flex gap-5 text-sm text-muted">
                    <a href="#" className="hover:text-ink transition-colors">Twitter</a>
                    <a href="#" className="hover:text-ink transition-colors">Instagram</a>
                    <a href="#" className="hover:text-ink transition-colors">Facebook</a>
                </div>
                <div className="text-sm text-muted">
                    <p>contacto@nasa.com</p>
                    <p>+54 11 1234-1234</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
