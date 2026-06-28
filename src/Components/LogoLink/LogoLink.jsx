import { Link } from 'react-router-dom';

const LogoLink = ({ to = '/', className = '', ...props }) => {
  return (
    <Link
      to={to}
      aria-label="NASA App"
      className={`flex items-center gap-2.5 group ${className}`}
      {...props}
    >
      <span className="w-9 h-9 grid place-items-center rounded-md border border-line bg-surface text-blue-400 transition-colors group-hover:border-blue-500">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
        </svg>
      </span>
      <span className="text-xl font-semibold tracking-tight text-ink">
        NASA<span className="text-muted font-normal ml-1">App</span>
      </span>
    </Link>
  );
};

export default LogoLink;
