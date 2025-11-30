'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Waveform from '../Waveform';
import { useAssistantStore } from '../../hooks/useAssistantStore';
import styles from './VoiceConsole.module.css';

type GeminiResponse = {
  text: string;
};

export default function VoiceConsole() {
  const {
    messages,
    addMessage,
    activeModeId,
    modes,
    isListening,
    setListening,
    resetConversation
  } = useAssistantStore((state) => ({
    messages: state.messages,
    addMessage: state.addMessage,
    activeModeId: state.activeModeId,
    modes: state.modes,
    isListening: state.isListening,
    setListening: state.setListening,
    resetConversation: state.resetConversation
  }));

  const [transcript, setTranscript] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speechAvailable, setSpeechAvailable] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const transcriptRef = useRef('');
  const loadingRef = useRef(false);
  const activeMode = useMemo(
    () => modes.find((mode) => mode.id === activeModeId) ?? modes[0],
    [activeModeId, modes]
  );
  const listRef = useRef<HTMLDivElement | null>(null);

  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined') return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = window.speechSynthesis
      .getVoices()
      .find((voice) => voice.name.toLowerCase().includes('english')) ?? null;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, []);

  const handleSubmit = useCallback(
    async (prompt: string, fromVoice = false) => {
      if (!prompt.trim() || loadingRef.current) return;
      loadingRef.current = true;
      setError(null);
      setLoading(true);
      setTranscript(fromVoice ? prompt : '');
      setInput('');
      const mode = activeMode;
      addMessage('user', prompt);
      try {
        const response = await fetch('/api/gemini/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            modeId: mode?.id,
            messages: [...messages, { role: 'user', content: prompt }],
            promptPrimer: mode?.promptPrimer
          })
        });
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error ?? 'Gemini request failed');
        }
        const data = (await response.json()) as GeminiResponse;
        addMessage('assistant', data.text);
        speak(data.text);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unexpected error';
        setError(message);
        addMessage('assistant', `⚠️ ${message}`);
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [activeMode, addMessage, messages, speak]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition: SpeechRecognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const text = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? '')
        .join(' ');
      transcriptRef.current = text;
      setTranscript(text);
      if (event.results[event.results.length - 1]?.isFinal) {
        void handleSubmit(text, true);
      }
    };

    recognition.onend = () => {
      setListening(false);
    };
    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setError(event.error);
      setListening(false);
    };

    recognitionRef.current = recognition;
    setSpeechAvailable(true);

    return () => {
      recognition.stop();
    };
  }, [handleSubmit, setListening]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, transcript]);

  const triggerListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    setError(null);
    transcriptRef.current = '';
    setTranscript('');
    recognitionRef.current.start();
    setListening(true);
  };

  return (
    <div className={styles.card}>
      <header className={styles.header}>
        <div>
          <h2>Live Voice Console</h2>
          <p>Hands-free Gemini sessions with contextual persona tuning and waveform telemetry.</p>
        </div>
        <button className={styles.reset} onClick={resetConversation}>
          Reset Thread
        </button>
      </header>
      <div className={styles.voiceBlock}>
        <Waveform active={isListening || loading} color={activeMode?.waveformColor ?? '#38bdf8'} />
        <div className={styles.voiceActions}>
          <span className={styles.liveBadge}>
            <span className={`${styles.dot} ${isListening ? styles.pulsing : ''}`} />
            {isListening ? 'Listening…' : 'Standby'}
          </span>
          <button
            className={styles.listenButton}
            style={{ background: activeMode?.accentColor }}
            onClick={triggerListening}
            disabled={!speechAvailable}
          >
            {isListening ? 'Stop' : 'Talk'}
          </button>
        </div>
        <p className={styles.transcript}>
          {transcript || (speechAvailable ? 'Hold talk to stream your prompt live.' : 'Voice API unavailable in this browser.')}
        </p>
      </div>
      <div className={styles.console}>
        <div ref={listRef} className={styles.messages}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              className={`${styles.message} ${message.role === 'assistant' ? styles.assistant : styles.user}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className={styles.role}>{message.role === 'assistant' ? 'Gemini' : 'You'}</span>
              <p>{message.content}</p>
            </motion.div>
          ))}
          {loading && (
            <motion.div
              className={`${styles.message} ${styles.assistant}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className={styles.role}>Gemini</span>
              <p className={styles.typing}>Synthesizing response…</p>
            </motion.div>
          )}
        </div>
        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            void handleSubmit(input, false);
          }}
        >
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={`Type to collaborate with ${activeMode?.name ?? 'the assistant'}…`}
          />
          <button type="submit" disabled={loading}>
            Send
          </button>
        </form>
        {error && <p className={styles.error}>{error}</p>}
      </div>
    </div>
  );
}
