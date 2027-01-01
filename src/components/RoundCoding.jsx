import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, XCircle, ArrowLeft, Terminal, Send, RotateCcw } from 'lucide-react';
import { apiFetch } from '../api';

export default function RoundCoding({ application, onComplete, onCancel }) {
  const [challenge, setChallenge] = useState(null);
  const [code, setCode] = useState('');
  const [runResult, setRunResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`/api/applications/${application.id}/coding`)
      .then((d) => {
        setChallenge(d.challenge);
        setCode(d.challenge?.starterCode || '');
      })
      .finally(() => setLoading(false));
  }, [application.id]);

  const handleRunTests = async () => {
    setRunning(true);
    try {
      const data = await apiFetch(`/api/applications/${application.id}/coding/run`, {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      setRunResult(data.runResult);
    } catch (err) {
      alert(err.message);
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const data = await apiFetch(`/api/applications/${application.id}/coding/submit`, {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      onComplete(data.application);
    } catch (err) {
      alert(err.message);
      setSubmitting(false);
    }
  };

  if (loading || !challenge) {
    return <div className="p-12 text-center text-sm text-slate-500">Loading Coding Workspace...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <button onClick={onCancel} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">Round 2: {challenge.title}</h1>
              <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                {challenge.difficulty}
              </span>
            </div>
            <p className="text-xs text-slate-500">{application.role} • JavaScript (Node.js Sandbox)</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { setCode(challenge.starterCode); setRunResult(null); }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleRunTests}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {running ? 'Running...' : 'Run Test Cases'}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {submitting ? 'Submitting...' : 'Submit Solution'}
          </button>
        </div>
      </div>

      {/* Split-Pane IDE */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Problem & Test Results */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Problem Statement</h2>
              <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                {challenge.description}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Examples</h3>
              <div className="mt-2 space-y-2">
                {challenge.examples.map((ex, i) => (
                  <div key={i} className="rounded-lg bg-slate-50 p-3 border border-slate-200 font-mono text-[11px] text-slate-800">
                    <div><span className="text-slate-500">Input:</span> {ex.input}</div>
                    <div><span className="text-slate-500">Output:</span> {ex.output}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Constraints</h3>
              <ul className="mt-1.5 list-disc pl-4 space-y-1 text-xs text-slate-600">
                {challenge.constraints.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Test Case Output */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Terminal className="h-4 w-4 text-slate-600" />
                Test Case Results
              </h3>
              {runResult && (
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  runResult.passedCount === runResult.totalCount
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}>
                  {runResult.passedCount}/{runResult.totalCount} Passed
                </span>
              )}
            </div>

            {!runResult ? (
              <p className="text-xs text-slate-500">Click "Run Test Cases" to execute your function against automated test cases.</p>
            ) : runResult.error ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 font-mono text-xs text-red-700">
                {runResult.error}
              </div>
            ) : (
              <div className="space-y-2">
                {runResult.results.map((r, i) => (
                  <div
                    key={i}
                    className={`rounded-lg border p-2.5 text-xs ${
                      r.passed ? 'border-emerald-200 bg-emerald-50/50' : 'border-red-200 bg-red-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span className="flex items-center gap-1.5 text-slate-900">
                        {r.passed ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <XCircle className="h-3.5 w-3.5 text-red-600" />}
                        {r.label}
                      </span>
                      <span className={r.passed ? 'text-emerald-700' : 'text-red-700'}>
                        {r.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                    {!r.passed && (
                      <div className="mt-1 font-mono text-[11px] text-slate-700">
                        Expected: {r.expected} | Got: {r.actual}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Code Editor */}
        <div className="lg:col-span-7">
          <div className="flex h-full min-h-[520px] flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2.5 text-xs text-slate-300">
              <span className="font-mono font-medium">solution.js</span>
              <span className="text-[11px] text-slate-400">Function: {challenge.functionName}()</span>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="flex-1 w-full resize-none bg-slate-950 p-4 font-mono text-sm leading-relaxed text-slate-100 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
