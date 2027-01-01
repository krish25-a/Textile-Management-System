import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, ArrowLeft, Send } from 'lucide-react';
import { apiFetch } from '../api';

export default function RoundMcq({ application, onComplete, onCancel }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(300); // 5 min timer
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch(`/api/applications/${application.id}/mcq`)
      .then((d) => setQuestions(d.questions || []))
      .finally(() => setLoading(false));
  }, [application.id]);

  useEffect(() => {
    const t = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const data = await apiFetch(`/api/applications/${application.id}/mcq`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      onComplete(data.application);
    } catch (err) {
      alert(err.message);
      setSubmitting(false);
    }
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const answeredCount = Object.keys(answers).length;

  if (loading) {
    return <div className="p-12 text-center text-sm text-slate-500">Loading Round 1 MCQ Screening...</div>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <button onClick={onCancel} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-base font-bold text-slate-900">Round 1: Technical & Aptitude Screening</h1>
            <p className="text-xs text-slate-500">{application.role} • {answeredCount}/{questions.length} Answered</p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-mono font-semibold text-slate-800 border border-slate-200">
          <Clock className="h-3.5 w-3.5 text-blue-600" />
          {mins}:{secs}
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Question {idx + 1} of {questions.length}
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                {q.topic}
              </span>
            </div>
            <p className="text-sm font-medium text-slate-900">{q.question}</p>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {q.options.map((opt, optIdx) => {
                const selected = answers[q.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                    className={`flex items-center gap-3 rounded-lg border p-3 text-left text-xs font-medium transition ${
                      selected
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                      selected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 text-slate-500'
                    }`}>
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSubmit}
          disabled={submitting || answeredCount === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <CheckCircle2 className="h-4 w-4" />
          {submitting ? 'Grading Screening...' : 'Submit Round 1 Answers'}
          <Send className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
