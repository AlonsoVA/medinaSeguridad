"use client";

import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import AlgorithmInfo from "../../components/AlgorithmInfo";
import ResultBox from "../../components/ResultBox";

export default function IntegrityPage() {
  const [text, setText] = useState("");
  const [expectedHash, setExpectedHash] = useState("");
  const [algorithm, setAlgorithm] = useState("SHA256");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function onVerify(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (text.trim().length === 0) return setError("El texto original es obligatorio.");
    if (expectedHash.trim().length === 0) return setError("El hash es obligatorio.");

    setLoading(true);
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, hash: expectedHash, algorithm })
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.message || "Error al verificar.");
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
        title="Verificador de Integridad"
        subtitle="Recalcula el hash del texto y comprueba si coincide con el hash esperado."
      />

      <div className="card">
        <form className="form" onSubmit={onVerify}>
          <label>
            Texto original
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Pega aquí el texto original..."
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
              Hash esperado (hex)
              <input
                value={expectedHash}
                onChange={(e) => setExpectedHash(e.target.value)}
                placeholder="Ej: 2cf24dba5f... (hex)"
              />
            </label>
          </div>

          <AlgorithmInfo algorithm={algorithm} />

          <div className="btnRow">
            <button className="btn" disabled={loading}>
              {loading ? "Verificando..." : "Verificar integridad"}
            </button>
            <button
              className="btn btnSecondary"
              type="button"
              onClick={() => {
                setText("");
                setExpectedHash("");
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

      {result ? (
        <ResultBox title="Resultado" status={result.valid ? "ok" : "bad"}>
          {result.message}
        </ResultBox>
      ) : null}
    </div>
  );
}

