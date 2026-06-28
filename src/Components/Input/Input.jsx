// Input reutilizable y "form-ready": reenvía cualquier prop nativa
// (name, id, autoComplete, aria-*, required, etc.) vía {...props}.
function Input({ type = 'text', className = '', ...props }) {
  return (
    <input
      type={type}
      className={`w-full px-4 py-2.5 bg-surface border border-line rounded-md text-ink placeholder:text-faint focus:outline-none focus:border-blue-500 transition-colors ${className}`}
      {...props}
    />
  );
}

export default Input;
