const Card = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`bg-surface border border-line rounded-lg overflow-hidden shadow-soft flex flex-col transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-slate-600 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
