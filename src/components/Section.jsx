/** Shared section shell: heading, introduction, and content on one left edge. */
function Section({ id, title, lede, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-rule">
      <div className="shell py-14 sm:py-24 lg:py-28">
        <h2 id={`${id}-title`} data-reveal className="section-title max-w-[22ch]">{title}</h2>
        {lede && <p className="lede mt-4">{lede}</p>}
        <div className="mt-10 sm:mt-14">{children}</div>
      </div>
    </section>
  );
}

export default Section;
