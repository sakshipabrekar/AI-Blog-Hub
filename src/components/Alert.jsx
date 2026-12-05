export default function Alert({ type = "info", children }) {
  const styles = {
    error: "bg-danger/10 border-danger/30 text-danger",
    success: "bg-ribbon/10 border-ribbon/30 text-ribbonDark",
    info: "bg-gold/10 border-gold/30 text-inkSoft",
  };

  return (
    <div
      className={`mb-6 rounded-sm border px-4 py-3 font-sans text-[13px] leading-relaxed ${styles[type]}`}
      role={type === "error" ? "alert" : "status"}
    >
      {children}
    </div>
  );
}
