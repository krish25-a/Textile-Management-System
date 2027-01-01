import React, { useState, useEffect, useRef } from 'react';
import {
  Mic, MicOff, Volume2, VolumeX, Send, Clock,
  ArrowLeft, Flag, AlertCircle, User, Loader2, MessageSquare
} from 'lucide-react';
import { apiFetch } from '../api';

export default function RoundAiInterview({ application, roundType, aiConfig, onComplete, onCancel }) {
  const [session, setSession] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFollowUpPhase, setIsFollowUpPhase] = useState(false);
  const [activeFollowUpPrompt, setActiveFollowUpPrompt] = useState(null);
  const [pendingMainAnswer, setPendingMainAnswer] = useState('');
  const [pendingMainEval, setPendingMainEval] = useState(null);

  const [messages, setMessages] = useState([]);
  const [qaPairs, setQaPairs] = useState([]);
  const [answer, setAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  const speechSupported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    apiFetch(`/api/applications/${application.id}/ai-round/start`, {
      method: 'POST',
      body: JSON.stringify({ roundType, aiConfig }),
    }).then((data) => {
      setSession(data);
      setMessages([
        { id: 'greet', sender: 'ai', text: data.greeting, round: 'Introduction' },
        { id: 'q0', sender: 'ai', text: data.questions[0].question, round: data.questions[0].round },
      ]);
    });
  }, [application.id, roundType]);

  useEffect(() => {
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => {
      clearInterval(timer);
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isEvaluating]);

  const speakText = (text) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    if (!speechSupported) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    let finalTranscript = answer ? answer + ' ' : '';
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += transcript + ' ';
        else interim += transcript;
      }
      setAnswer(finalTranscript + interim);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  if (!session) {
    return <div className="p-12 text-center text-sm text-slate-500">Preparing AI Interview Session...</div>;
  }

  const questions = session.questions;
  const currentQuestion = questions[currentIdx];

  const finalizeRound = async (finalPairs) => {
    setIsCompleting(true);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (recognitionRef.current) recognitionRef.current.stop();
    try {
      const data = await apiFetch(`/api/applications/${application.id}/ai-round/complete`, {
        method: 'POST',
        body: JSON.stringify({ roundType, qaPairs: finalPairs }),
      });
      onComplete(data.application);
    } catch (err) {
      alert(err.message);
      setIsCompleting(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim() || isEvaluating || isCompleting) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const submittedText = answer.trim();
    setAnswer('');
    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, sender: 'candidate', text: submittedText }]);
    setIsEvaluating(true);

    try {
      const data = await apiFetch('/api/interview/evaluate', {
        method: 'POST',
        body: JSON.stringify({
          questionObj: currentQuestion,
          answerText: isFollowUpPhase ? `${pendingMainAnswer} ${submittedText}` : submittedText,
          isFollowUp: isFollowUpPhase,
          experienceLevel: application.experienceLevel,
          role: application.role,
          aiConfig,
        }),
      });
      const evaluation = data.evaluation;

      if (!isFollowUpPhase && evaluation.needsFollowUp && evaluation.followUpPrompt) {
        setPendingMainAnswer(submittedText);
        setPendingMainEval(evaluation);
        setIsFollowUpPhase(true);
        setActiveFollowUpPrompt(evaluation.followUpPrompt);
        setMessages((prev) => [
          ...prev,
          { id: `fu_${Date.now()}`, sender: 'ai', text: evaluation.followUpPrompt, round: `${currentQuestion.round} • Follow-Up` },
        ]);
        if (voiceEnabled) speakText(evaluation.followUpPrompt);
        setIsEvaluating(false);
        return;
      }

      const completedPair = {
        id: currentQuestion.id,
        round: currentQuestion.round,
        category: currentQuestion.category,
        question: currentQuestion.question,
        answer: isFollowUpPhase ? pendingMainAnswer : submittedText,
        followUpQuestion: isFollowUpPhase ? activeFollowUpPrompt : null,
        followUpAnswer: isFollowUpPhase ? submittedText : null,
        idealHint: currentQuestion.idealHint,
        evaluation: isFollowUpPhase && pendingMainEval
          ? { ...evaluation, score: Number(Math.max(evaluation.score, pendingMainEval.score).toFixed(1)) }
          : evaluation,
      };

      const updatedPairs = [...qaPairs, completedPair];
      setQaPairs(updatedPairs);
      setIsFollowUpPhase(false);
      setActiveFollowUpPrompt(null);
      setPendingMainAnswer('');
      setPendingMainEval(null);

      const nextIdx = currentIdx + 1;
      if (nextIdx < questions.length) {
        setCurrentIdx(nextIdx);
        const nextQ = questions[nextIdx];
        const nextText = `Thank you. Moving to the next question: ${nextQ.question}`;
        setMessages((prev) => [...prev, { id: `q_${nextIdx}`, sender: 'ai', text: nextText, round: nextQ.round }]);
        if (voiceEnabled) speakText(nextText);
      } else {
        setMessages((prev) => [
          ...prev,
          { id: 'done', sender: 'ai', text: 'Thank you! Saving your responses and updating your assessment scorecard...', round: 'Completed' },
        ]);
        setTimeout(() => finalizeRound(updatedPairs), 900);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setIsEvaluating(false);
    }
  };

  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.floor(elapsedSeconds / 60).toString().padStart(2, '0');
  const secs = (elapsedSeconds % 60).toString().padStart(2, '0');

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <button onClick={onCancel} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-base font-bold text-slate-900">
              {roundType === 'behavioralAi' ? 'Round 4: Behavioral & Cultural Fit (STAR)' : 'Round 3: AI Technical & Architecture'}
            </h1>
            <p className="text-xs text-slate-500">
              {application.role} • Question {Math.min(currentIdx + 1, questions.length)} of {questions.length} ({currentQuestion?.round})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
              voiceEnabled ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {voiceEnabled ? 'Voice On' : 'Voice Off'}
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-mono font-semibold text-slate-700 border border-slate-200">
            <Clock className="h-3.5 w-3.5 text-blue-600" />
            {mins}:{secs}
          </span>
          {qaPairs.length > 0 && (
            <button
              type="button"
              onClick={() => finalizeRound(qaPairs)}
              disabled={isCompleting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Flag className="h-3.5 w-3.5 text-amber-600" />
              Finish Early
            </button>
          )}
        </div>
      </div>

      {/* Transcript Container */}
      <div className="flex h-[calc(100vh-15rem)] min-h-[480px] flex-col rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <MessageSquare className="h-4 w-4 text-blue-600" />
            Interview Transcript
          </div>
          {isFollowUpPhase && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 border border-amber-200">
              <AlertCircle className="h-3 w-3" />
              Follow-Up Probe
            </span>
          )}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5 bg-slate-50/40">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.sender === 'candidate' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                msg.sender === 'ai' ? 'bg-slate-900 text-white' : 'bg-blue-600 text-white'
              }`}>
                {msg.sender === 'ai' ? 'AI' : <User className="h-4 w-4" />}
              </div>
              <div className={`max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                msg.sender === 'ai'
                  ? 'bg-white text-slate-800 border border-slate-200 shadow-2xs'
                  : 'bg-blue-600 text-white'
              }`}>
                {msg.round && (
                  <div className={`mb-1 text-[10px] font-bold uppercase tracking-wider ${
                    msg.sender === 'ai' ? 'text-blue-600' : 'text-blue-100'
                  }`}>
                    {msg.round}
                  </div>
                )}
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}
          {isEvaluating && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              Evaluating response...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-slate-200 bg-white p-4 rounded-b-xl">
          <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
            <span>Word count: <strong className="text-slate-800">{wordCount}</strong></span>
            {speechSupported && <span>Use Microphone to dictate or type your response</span>}
          </div>
          <div className="flex items-end gap-2">
            <textarea
              rows={3}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmitAnswer();
                }
              }}
              disabled={isEvaluating || isCompleting}
              placeholder="Write your detailed answer here (Enter to submit, Shift+Enter for new line)..."
              className="flex-1 resize-none rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
            <div className="flex flex-col gap-2">
              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg border transition ${
                    isListening
                      ? 'border-red-500 bg-red-50 text-red-600 animate-pulse'
                      : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}
              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={!answer.trim() || isEvaluating || isCompleting}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
