"use client";

import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import AlgorithmInfo from "../../components/AlgorithmInfo";
import ResultBox from "../../components/ResultBox";

export default function SignaturesPage() {
  const [algorithm, setAlgorithm] = useState("SHA256");
  const [documentText, setDocumentText] = useState("");
  const [signatureHash, setSignatureHash] = useState("");
  const [verifyText, setVerifyText] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);

  async function apiHash(text) {
    const res = await fetch("/api/hash", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, algorithm })
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) throw new Error(data?.message || "No se pudo hashear.");
    return data.hash;
  }

  async function onSign(e) {
    e.preventDefault();
    setError("");
    setVerifyResult(null);

    if (documentText.trim().length === 0) return setError("Escribe un documento.");

    setLoading(true);
    try {
      const h = await apiHash(documentText);
      setSignatureHash(h);
      setVerifyText(documentText);
    } catch (err) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  async function onVerify(e) {
    e.preventDefault();
    setError("");
    setVerifyResult(null);

    if (!signatureHash) return setError("Primero crea una firma (hash guardado).");
    if (verifyText.trim().length === 0) return setError("Escribe el documento a verificar.");

    setLoading(true);
    try {
      const h = await apiHash(verifyText);
      const valid = h === signatureHash;
      setVerifyResult({
        valid,
        recalculated: h
      });
    } catch (err) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="stack">
      <PageHeader
        title="Firma Digital (Simulada)"
        subtitle="Simulamos una firma guardando el hash de un documento. Si cambia el documento, la “firma” deja de coincidir."
      />

      <div className="card">
        <form className="form" onSubmit={onSign}>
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
              <input value="Firma = hash(documento)" readOnly />
            </label>
          </div>

          <AlgorithmInfo algorithm={algorithm} />

          <label>
            Documento a firmar
            <textarea
              value={documentText}
              onChange={(e) => setDocumentText(e.target.value)}
              placeholder="Pega aquí el documento..."
            />
          </label>

          <div className="btnRow">
            <button className="btn" disabled={loading}>
              {loading ? "Firmando..." : "Crear firma (hash)"}
            </button>
            <button
              className="btn btnSecondary"
              type="button"
              onClick={() => {
                setDocumentText("");
                setVerifyText("");
                setSignatureHash("");
                setVerifyResult(null);
                setError("");
              }}
              disabled={loading}
            >
              Limpiar
            </button>
          </div>
        </form>
      </div>

      {signatureHash ? (
        <ResultBox title="Firma guardada (hash)" status="ok">
          {signatureHash}
        </ResultBox>
      ) : null}

      <div className="card">
        <h2>Verificar firma</h2>
        <form className="form" onSubmit={onVerify}>
          <label>
            Documento a verificar (puede ser modificado)
            <textarea
              value={verifyText}
              onChange={(e) => setVerifyText(e.target.value)}
              placeholder="Modifica una palabra para simular alteración..."
            />
          </label>
          <div className="btnRow">
            <button className="btn" disabled={loading}>
              {loading ? "Verificando..." : "Verificar firma"}
            </button>
          </div>
        </form>
      </div>

      {error ? (
        <ResultBox title="Error" status="bad">
          {error}
        </ResultBox>
      ) : null}

      {verifyResult ? (
        <ResultBox title="Resultado" status={verifyResult.valid ? "ok" : "bad"}>
          <div>{verifyResult.valid ? "Firma válida" : "Firma inválida (documento alterado)"}</div>
          <hr className="hr" />
          <div className="muted">Hash recalculado:</div>
          <div>{verifyResult.recalculated}</div>
        </ResultBox>
      ) : null}
    </div>
  );
}

