import Link from "next/link";

export default function CardLink({ title, description, href }) {
  return (
    <Link href={href} className="card cardLink">
      <div className="cardTitleRow">
        <h3>{title}</h3>
        <span className="pill">Abrir</span>
      </div>
      <p className="muted">{description}</p>
    </Link>
  );
}

