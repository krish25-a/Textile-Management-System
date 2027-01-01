import React, { useState, useEffect, useRef } from 'react';
import {
  Bot, Mic, MicOff, Volume2, VolumeX, Send, Clock,
  CheckCircle2, Sparkles, Flag, AlertCircle, User, Loader2
} from 'lucide-react';

export default function InterviewRoom({ session, candidate, aiConfig, onFinishInterview }) {
  const { sessionId, greeting, extractedSkills, questions } = session;

  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFollowUpPhase, setIsFollowUpPhase] = useState(false);
  const [activeFollowUpPrompt, setActiveFollowUpPrompt] = useState(null);
  const [pendingMainAnswer, setPendingMainAnswer] = useState('');
  const [pendingMainEval, setPendingMainEval] = useState(null);

  const [messages, setMessages] = useState([
    { id: 'greet', sender: 'ai', text: greeting, round: 'Introduction' },
    { id: 'q0', sender: 'ai', text: questions[0].question, round: questions[0].round },
  ]);

  const [qaPairs, setQaPairs] = useState([]);
  const [answer, setAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Voice features (100% Free Browser Web Speech API)
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  const speechSupported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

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
    utterance.pitch = 1.0;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (voiceEnabled && messages.length > 0) {
      const last = messages[messages.length - 1];
      if (last.sender === 'ai') speakText(last.text);
    } else if (!voiceEnabled && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [voiceEnabled]);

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
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interim += transcript;
        }
      }
      setAnswer(finalTranscript + interim);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  const depthLabel = wordCount === 0 ? 'Waiting' : wordCount < 20 ? 'Brief' : wordCount < 50 ? 'Good' : 'Detailed';
  const depthColor = wordCount < 20 ? 'text-amber-400' : wordCount < 50 ? 'text-cyan-400' : 'text-emerald-400';

  const currentQuestion = questions[currentIdx];

  const finalizeSession = async (finalPairs) => {
    setIsCompleting(true);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (recognitionRef.current) recognitionRef.current.stop();
    await onFinishInterview({
      sessionId,
      candidate: { ...candidate, extractedSkills },
      qaPairs: finalPairs,
      durationSeconds: elapsedSeconds,
      aiProvider: aiConfig.provider,
    });
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim() || isEvaluating || isCompleting) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const submittedText = answer.trim();
    setAnswer('');

    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, sender: 'candidate', text: submittedText },
    ]);

    setIsEvaluating(true);
    try {
      const res = await fetch('/api/interview/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionObj: currentQuestion,
          answerText: isFollowUpPhase ? `${pendingMainAnswer} ${submittedText}` : submittedText,
          isFollowUp: isFollowUpPhase,
          experienceLevel: candidate.experienceLevel,
          role: candidate.role,
          aiConfig,
        }),
      });
      const data = await res.json();
      const evaluation = data.evaluation;

      // Trigger adaptive follow-up if needed and not already in follow-up
      if (!isFollowUpPhase && evaluation.needsFollowUp && evaluation.followUpPrompt) {
        setPendingMainAnswer(submittedText);
        setPendingMainEval(evaluation);
        setIsFollowUpPhase(true);
        setActiveFollowUpPrompt(evaluation.followUpPrompt);

        const followMsg = {
          id: `fu_${Date.now()}`,
          sender: 'ai',
          text: evaluation.followUpPrompt,
          round: `${currentQuestion.round} • Follow-Up`,
          isFollowUp: true,
        };
        setMessages((prev) => [...prev, followMsg]);
        if (voiceEnabled) speakText(evaluation.followUpPrompt);
        setIsEvaluating(false);
        return;
      }

      // Record completed Q&A pair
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
          ? {
              ...evaluation,
              score: Number(Math.max(evaluation.score, pendingMainEval.score).toFixed(1)),
            }
          : evaluation,
      };

      const updatedPairs = [...qaPairs, completedPair];
      setQaPairs(updatedPairs);
      setIsFollowUpPhase(false);
      setActiveFollowUpPrompt(null);
      setPendingMainAnswer('');
      setPendingMainEval(null);

      // Advance to next question or finish
      const nextIdx = currentIdx + 1;
      if (nextIdx < questions.length) {
        setCurrentIdx(nextIdx);
        const nextQ = questions[nextIdx];
        const ack =
          completedPair.evaluation.score >= 7.5
            ? 'Great explanation. Let’s move to the next round.'
            : 'Thank you for sharing that. Let’s continue to the next topic.';
        const nextText = `${ack} ${nextQ.question}`;
        setMessages((prev) => [
          ...prev,
          { id: `q_${nextIdx}`, sender: 'ai', text: nextText, round: nextQ.round, scoreHint: completedPair.evaluation.score },
        ]);
        if (voiceEnabled) speakText(nextText);
      } else {
        const closing = `Thank you, ${candidate.name}! That concludes all ${questions.length} rounds. I am now compiling your detailed performance report and hiring recommendation.`;
        setMessages((prev) => [
          ...prev,
          { id: 'done', sender: 'ai', text: closing, round: 'Wrap-up', scoreHint: completedPair.evaluation.score },
        ]);
        if (voiceEnabled) speakText(closing);
        setTimeout(() => finalizeSession(updatedPairs), 1200);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: `err_${Date.now()}`, sender: 'ai', text: 'I encountered a brief connection hiccup. Please try submitting your answer again.' },
      ]);
    } finally {
      setIsEvaluating(false);
    }
  };

  const avgLiveScore = qaPairs.length
    ? (qaPairs.reduce((acc, p) => acc + p.evaluation.score, 0) / qaPairs.length).toFixed(1)
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar: AI Agent Status & Telemetry */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 backdrop-blur-md">
            {/* Animated AI Avatar */}
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-4 flex h-24 w-24 items-center justify-center">
                {(isSpeaking || isEvaluating) && (
                  <span className="animate-pulse-ring absolute inset-0 rounded-full bg-indigo-500/40"></span>
                )}
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 shadow-xl shadow-indigo-500/30">
                  <Bot className="h-10 w-10 text-white" />
                </div>
              </div>

              <h2 className="text-lg font-bold text-white">HireMind AI Interviewer</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {isCompleting
                  ? 'Generating Performance Report...'
                  : isEvaluating
                  ? 'Analyzing Response & Rubric...'
                  : isSpeaking
                  ? 'Speaking Question...'
                  : isListening
                  ? 'Listening to Candidate...'
                  : 'Awaiting Candidate Response'}
              </p>

              {/* Voice Toggle */}
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setVoiceEnabled((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    voiceEnabled
                      ? 'border-indigo-500 bg-indigo-500/20 text-indigo-200'
                      : 'border-slate-700 bg-slate-800/80 text-slate-400 hover:text-white'
                  }`}
                >
                  {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  {voiceEnabled ? 'AI Voice On' : 'AI Voice Off'}
                </button>
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-mono text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  {formatTime(elapsedSeconds)}
                </div>
              </div>
            </div>

            {/* Progress */}
            <div className="mt-6 border-t border-slate-800 pt-5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-400">
                  Round {Math.min(currentIdx + 1, questions.length)} of {questions.length}
                </span>
                <span className="font-semibold text-indigo-300">{currentQuestion?.round}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                  style={{ width: `${((qaPairs.length) / questions.length) * 100}%` }}
                />
              </div>

              {/* Live Competency Pulse */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-950/70 p-3 border border-slate-800/80">
                  <div className="text-[11px] text-slate-400">Questions Answered</div>
                  <div className="mt-0.5 text-lg font-bold text-white">
                    {qaPairs.length} <span className="text-xs font-normal text-slate-500">/ {questions.length}</span>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-3 border border-slate-800/80">
                  <div className="text-[11px] text-slate-400">Running Score</div>
                  <div className="mt-0.5 text-lg font-bold text-emerald-400">
                    {avgLiveScore ? `${avgLiveScore}/10` : '—'}
                  </div>
                </div>
              </div>
            </div>

            {/* Candidate Info & Extracted Skills */}
            <div className="mt-5 border-t border-slate-800 pt-4 text-xs">
              <div className="font-semibold text-slate-200">{candidate.name}</div>
              <div className="text-slate-400">{candidate.role} • {candidate.experienceLevel}</div>
              {extractedSkills.length > 0 && (
                <div className="mt-3">
                  <div className="mb-1.5 text-[11px] font-medium text-slate-400">Extracted Resume Skills:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {extractedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-300 border border-indigo-500/20"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {qaPairs.length > 0 && (
              <button
                type="button"
                onClick={() => finalizeSession(qaPairs)}
                disabled={isCompleting}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 py-2.5 text-xs font-medium text-slate-300 transition hover:border-amber-500/50 hover:text-white"
              >
                <Flag className="h-3.5 w-3.5 text-amber-400" />
                End Early & Generate Report
              </button>
            )}
          </div>
        </aside>

        {/* Right Main Area: Live Interview Transcript & Input */}
        <section className="flex h-[calc(100vh-8.5rem)] min-h-[540px] flex-col rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md lg:col-span-8">
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              <span className="text-sm font-semibold text-white">Live Interview Transcript</span>
            </div>
            {isFollowUpPhase && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-300 border border-amber-500/30">
                <AlertCircle className="h-3 w-3" />
                Adaptive Follow-Up Probe
              </span>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.sender === 'candidate' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    msg.sender === 'ai'
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                      : 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/30'
                  }`}
                >
                  {msg.sender === 'ai' ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.sender === 'ai'
                      ? 'bg-slate-800/80 text-slate-100 border border-slate-700/60'
                      : 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  }`}
                >
                  {msg.round && (
                    <div className="mb-1 flex items-center justify-between gap-4 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                      <span>{msg.round}</span>
                      {msg.scoreHint !== undefined && (
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                          Prev Score: {msg.scoreHint}/10
                        </span>
                      )}
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}

            {isEvaluating && (
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600/20 border border-indigo-500/30">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
                </div>
                <span>HireMind AI is evaluating technical accuracy, depth & clarity...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Box */}
          <div className="border-t border-slate-800 bg-slate-950/60 p-4 rounded-b-2xl">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-3">
                <span>Words: <strong className="text-slate-200">{wordCount}</strong></span>
                <span>Depth: <strong className={depthColor}>{depthLabel}</strong></span>
              </div>
              {speechSupported && (
                <span className="text-[11px] text-slate-500">Tip: Use Mic for voice answers or type/paste code</span>
              )}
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
                placeholder="Type your answer here (Shift+Enter for new line, Enter to submit)..."
                className="flex-1 resize-none rounded-xl border border-slate-700/80 bg-slate-900/90 p-3 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <div className="flex flex-col gap-2">
                {speechSupported && (
                  <button
                    type="button"
                    onClick={toggleListening}
                    disabled={isEvaluating || isCompleting}
                    title={isListening ? 'Stop Voice Dictation' : 'Start Voice Dictation'}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                      isListening
                        ? 'border-red-500 bg-red-500/20 text-red-400 animate-pulse'
                        : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-indigo-500 hover:text-white'
                    }`}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  disabled={!answer.trim() || isEvaluating || isCompleting}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:opacity-40"
                  title="Submit Answer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
