export default function ResultBox({ title, status, children }) {
  const cls =
    status === "ok"
      ? "result resultOk"
      : status === "bad"
        ? "result resultBad"
        : "result";

  return (
    <div className={cls}>
      {title ? <div className="resultTitle">{title}</div> : null}
      <div className="resultBody">{children}</div>
    </div>
  );
}

