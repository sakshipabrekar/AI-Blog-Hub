export default function FormField({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  error,
  rightSlot,
  autoComplete,
  required = true,
}) {
  return (
    <div className="mb-5">
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className={`field-input ${rightSlot ? "pr-10" : ""} ${
            error ? "border-danger focus:border-danger" : ""
          }`}
        />
        {rightSlot && (
          <div className="absolute right-0 top-1/2 -translate-y-1/2">
            {rightSlot}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1.5 font-sans text-[12.5px] text-danger">{error}</p>
      )}
    </div>
  );
}
