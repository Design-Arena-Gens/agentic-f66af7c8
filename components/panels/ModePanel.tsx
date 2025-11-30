'use client';

import { motion } from 'framer-motion';
import { useAssistantStore } from '../../hooks/useAssistantStore';
import styles from './ModePanel.module.css';

export default function ModePanel() {
  const { modes, activeModeId, setActiveMode } = useAssistantStore((state) => ({
    modes: state.modes,
    activeModeId: state.activeModeId,
    setActiveMode: state.setActiveMode
  }));

  return (
    <div className={styles.card}>
      <header className={styles.header}>
        <div>
          <h2>Live Modes</h2>
          <p>Select a persona to calibrate prompt strategy, tone, and tool routing.</p>
        </div>
      </header>
      <div className={styles.grid}>
        {modes.map((mode) => {
          const isActive = mode.id === activeModeId;
          return (
            <button
              key={mode.id}
              className={styles.modeButton}
              style={
                isActive
                  ? { borderColor: mode.accentColor, boxShadow: `0 0 0 2px ${mode.accentColor}30` }
                  : undefined
              }
              onClick={() => setActiveMode(mode.id)}
            >
              {isActive && (
                <motion.span
                  layoutId="mode-glow"
                  className={styles.selectionAura}
                  style={{ background: `${mode.accentColor}30` }}
                />
              )}
              <div className={styles.modeIcon} style={{ color: mode.accentColor }}>
                {mode.icon ?? '●'}
              </div>
              <div className={styles.modeText}>
                <h3>{mode.name}</h3>
                <p>{mode.description}</p>
                <span className={styles.persona}>
                  Persona: <strong>{mode.voicePersona}</strong>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
