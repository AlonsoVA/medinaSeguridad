export default function PageHeader({ title, subtitle }) {
  return (
    <section className="pageHeader">
      <h1>{title}</h1>
      {subtitle ? <p className="subtitle">{subtitle}</p> : null}
    </section>
  );
}

