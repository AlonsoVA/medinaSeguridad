"use client";

import { useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/PageHeader";
import AlgorithmInfo from "../../components/AlgorithmInfo";
import ResultBox from "../../components/ResultBox";

export default function PasswordsPage() {
  const [password, setPassword] = useState("");
  const [algorithm, setAlgorithm] = useState("BCRYPT");
  const [cost, setCost] = useState(10);
  const [iterations, setIterations] = useState(150000);
  const [rounds, setRounds] = useState(5000);

  const [loginPassword, setLoginPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ hasStoredHash: false, algorithm: null });
  const [hashResult, setHashResult] = useState(null);
  const [loginResult, setLoginResult] = useState(null);
  const [error, setError] = useState("");

  const algoForInfo = useMemo(() => {
    if (algorithm === "BCRYPT") return "BCRYPT";
    if (algorithm === "PBKDF2") return "PBKDF2";
    if (algorithm === "SHA256CRYPT") return "SHA256CRYPT";
    return null;
  }, [algorithm]);

  async function refreshStatus() {
    try {
      const res = await fetch("/api/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "status" })
      });
      const data = await res.json();
      if (data?.ok) setStatus({ hasStoredHash: data.hasStoredHash, algorithm: data.algorithm });
    } catch {
      // silencioso (solo estado de UI)
    }
  }

  useEffect(() => {
    refreshStatus();
  }, []);

  async function onHash(e) {
    e.preventDefault();
    setError("");
    setHashResult(null);
    setLoginResult(null);

    if (password.trim().length === 0) return setError("Escribe una contraseña.");

    setLoading(true);
    try {
      const payload = { action: "hash", algorithm, password };
      if (algorithm === "BCRYPT") payload.cost = cost;
      if (algorithm === "PBKDF2") payload.iterations = iterations;
      if (algorithm === "SHA256CRYPT") payload.rounds = rounds;

      const res = await fetch("/api/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.message || "Error al hashear.");
      setHashResult(data);
      await refreshStatus();
    } catch (err) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  async function onLogin(e) {
    e.preventDefault();
    setError("");
    setLoginResult(null);

    if (loginPassword.trim().length === 0) return setError("Escribe la contraseña para login.");

    setLoading(true);
    try {
      const res = await fetch("/api/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", password: loginPassword })
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.message || "Error al verificar.");
      setLoginResult(data);
      await refreshStatus();
    } catch (err) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  async function onClear() {
    setError("");
    setHashResult(null);
    setLoginResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear" })
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.message || "No se pudo limpiar.");
      await refreshStatus();
    } catch (err) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="stack">
      <PageHeader
        title="Gestión de Contraseñas"
        subtitle="Hashea una contraseña, guárdala en memoria (simulación) y luego haz login comparando contra el hash."
      />

      <div className="card">
        <h2>1) Crear hash (registro simulado)</h2>
        <form className="form" onSubmit={onHash}>
          <label>
            Contraseña
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Crea una contraseña..."
              autoComplete="new-password"
            />
          </label>

          <div className="row two">
            <label>
              Algoritmo
              <select
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value)}
              >
                <option value="BCRYPT">Bcrypt</option>
                <option value="PBKDF2">PBKDF2</option>
                <option value="SHA256CRYPT">SHA256Crypt</option>
              </select>
            </label>

            {algorithm === "BCRYPT" ? (
              <label>
                Costo (work factor)
                <input
                  type="number"
                  value={cost}
                  onChange={(e) => setCost(Number(e.target.value))}
                  min={8}
                  max={14}
                />
              </label>
            ) : null}

            {algorithm === "PBKDF2" ? (
              <label>
                Iteraciones
                <input
                  type="number"
                  value={iterations}
                  onChange={(e) => setIterations(Number(e.target.value))}
                  min={10000}
                  max={1000000}
                />
              </label>
            ) : null}

            {algorithm === "SHA256CRYPT" ? (
              <label>
                Rounds
                <input
                  type="number"
                  value={rounds}
                  onChange={(e) => setRounds(Number(e.target.value))}
                  min={1000}
                  max={500000}
                />
              </label>
            ) : null}
          </div>

          <AlgorithmInfo algorithm={algoForInfo} />

          <div className="btnRow">
            <button className="btn" disabled={loading}>
              {loading ? "Hasheando..." : "Hashear y guardar"}
            </button>
            <button
              className="btn btnSecondary"
              type="button"
              onClick={onClear}
              disabled={loading}
            >
              Limpiar hash guardado
            </button>
          </div>

          <p className="muted">
            Estado:{" "}
            {status.hasStoredHash ? (
              <>
                <strong>Hay hash guardado</strong> ({status.algorithm})
              </>
            ) : (
              <strong>No hay hash guardado</strong>
            )}
          </p>
        </form>
      </div>

      {hashResult?.hash ? (
        <ResultBox title="Hash guardado (demo)" status="ok">
          <div className="muted">Algoritmo: {hashResult.algorithm}</div>
          <div>{hashResult.hash}</div>
        </ResultBox>
      ) : null}

      <div className="card">
        <h2>2) Login (comparación contra el hash guardado)</h2>
        <form className="form" onSubmit={onLogin}>
          <label>
            Contraseña
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Escribe la contraseña para verificar..."
              autoComplete="current-password"
            />
          </label>
          <div className="btnRow">
            <button className="btn" disabled={loading}>
              {loading ? "Verificando..." : "Login"}
            </button>
            <button
              className="btn btnSecondary"
              type="button"
              onClick={refreshStatus}
              disabled={loading}
            >
              Actualizar estado
            </button>
          </div>
        </form>
      </div>

      {error ? (
        <ResultBox title="Error" status="bad">
          {error}
        </ResultBox>
      ) : null}

      {loginResult ? (
        <ResultBox
          title={`Resultado (${loginResult.algorithm})`}
          status={loginResult.valid ? "ok" : "bad"}
        >
          {loginResult.message}
        </ResultBox>
      ) : null}
    </div>
  );
}

