export default function PageHeader({ eyebrow, title, subtitle, aside, children }) {
  return (
    <section
      className="relative overflow-hidden"
      style={{ backgroundColor: "#F7F9FC", borderBottom: "1px solid #DCE3EE" }}
    >
      <span
        aria-hidden="true"
        className="absolute -top-28 -right-20 w-[420px] h-[420px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(245,162,24,0.16) 0%, rgba(245,162,24,0) 65%)" }}
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 lg:py-14">
        <div className={aside ? "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center" : ""}>
          <div className={aside ? "lg:col-span-7" : ""}>
            {eyebrow && (
              <p
                className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: "#B26A00" }}
              >
                <span aria-hidden="true" className="inline-block w-6 h-[2px]" style={{ backgroundColor: "#F5A218" }} />
                {eyebrow}
              </p>
            )}
            <h1
              className="font-display text-[32px] sm:text-[40px] lg:text-[46px] leading-[1.08] mt-2.5"
              style={{ color: "#0E2647", fontWeight: 700 }}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="text-[16px] sm:text-[18px] leading-[26px] max-w-2xl mt-3" style={{ color: "#4B5563" }}>
                {subtitle}
              </p>
            )}
            {children}
          </div>
          {aside && <div className="lg:col-span-5 w-full">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
