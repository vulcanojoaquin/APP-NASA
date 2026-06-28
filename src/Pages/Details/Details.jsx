import { useParams } from "react-router-dom"
import { useState, useEffect } from "react"
import { useTranslation } from 'react-i18next';
import { getApodById } from "../../services/apodService"
import { Link } from "react-router-dom"
import Error404 from "../Error404/Error404"
import FavoriteButton from "../../Components/FavoriteButton/FavoriteButton"

const Details = () => {
    const { t } = useTranslation();

    const { id } = useParams() // con esto se obtiene el id de la url
    const [item, setItem] = useState(null)
    const [loading, setLoading] = useState(true)
    const [notFound, setNotFound] = useState(false)

    useEffect(() => {
        getApodById(id).then(data => {
            if (data === null) {
                setNotFound(true)
            }
            else {
                setItem(data);
            }
            setLoading(false)
        })
    }, [id]);

    if (loading) return <p className="max-w-7xl mx-auto px-6 py-10 text-muted">{t('details.loading')}</p>;
    if (notFound) return <Error404 />

    return (
        <main className="flex-1 bg-canvas">
            <div className="max-w-7xl mx-auto px-6 py-10">
                <Link to="/" className="text-blue-400 hover:text-blue-300 text-sm inline-block mb-8">
                    {t('details.back')}
                </Link>

                {/* Layout: imagen izquierda, texto derecha */}
                <div className="flex flex-col md:flex-row gap-10">

                    <div className="md:w-1/2">
                        <img
                            src={item.hdurl}
                            alt={item.title}
                            className="w-full h-auto rounded-lg border border-line object-cover"
                        />
                    </div>

                    <div className="md:w-1/2 flex flex-col gap-4">
                        <div className="flex justify-between items-start gap-4">
                            <h1 className="text-3xl font-semibold tracking-tight text-ink">{item.title}</h1>
                            <FavoriteButton item={item} />
                        </div>
                        <p className="text-blue-400 text-sm">{item.date}</p>
                        <p className="text-muted leading-relaxed">{item.explanation}</p>
                        {item.copyright && (
                            <p className="text-faint text-sm mt-auto">© {item.copyright}</p>
                        )}
                    </div>

                </div>
            </div>
        </main>
    );
}

export default Details
