"use client";

import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import AlgorithmInfo from "../../components/AlgorithmInfo";
import ResultBox from "../../components/ResultBox";

export default function HashPage() {
  const [text, setText] = useState("");
  const [algorithm, setAlgorithm] = useState("SHA256");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function onGenerate(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (text.trim().length === 0) {
      setError("Escribe un texto para hashear.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/hash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, algorithm })
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.message || "Error al generar hash.");
      }
      setResult(data);
    } catch (err) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="stack">
      <PageHeader
        title="Generador de Hash"
        subtitle="Genera un hash (SHA-2) de un texto y observa cómo un pequeño cambio altera el resultado."
      />

      <div className="card">
        <form className="form" onSubmit={onGenerate}>
          <label>
            Texto
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Escribe un texto..."
            />
          </label>

          <div className="row two">
            <label>
              Algoritmo
              <select
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value)}
              >
                <option value="SHA256">SHA256</option>
                <option value="SHA384">SHA384</option>
                <option value="SHA512">SHA512</option>
              </select>
            </label>
            <label>
              Tip
              <input
                value="Prueba cambiando 1 letra y vuelve a generar."
                readOnly
              />
            </label>
          </div>

          <AlgorithmInfo algorithm={algorithm} />

          <div className="btnRow">
            <button className="btn" disabled={loading}>
              {loading ? "Generando..." : "Generar hash"}
            </button>
            <button
              className="btn btnSecondary"
              type="button"
              onClick={() => {
                setText("");
                setResult(null);
                setError("");
              }}
              disabled={loading}
            >
              Limpiar
            </button>
          </div>
        </form>
      </div>

      {error ? (
        <ResultBox title="Error" status="bad">
          {error}
        </ResultBox>
      ) : null}

      {result?.hash ? (
        <ResultBox title={`Resultado (${result.algorithm})`} status="ok">
          <div>
            <div className="muted">Hash (hex):</div>
            <div>{result.hash}</div>
          </div>
        </ResultBox>
      ) : null}
    </div>
  );
}

