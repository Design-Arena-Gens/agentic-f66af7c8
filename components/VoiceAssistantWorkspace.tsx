'use client';

import ModePanel from './panels/ModePanel';
import VoiceConsole from './panels/VoiceConsole';
import DesignLab from './panels/DesignLab';
import styles from './VoiceAssistantWorkspace.module.css';

export default function VoiceAssistantWorkspace() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div>
          <h1>Agentic Voice Studio</h1>
          <p>
            Adaptive Gemini Live assistant with extensible modes, connectors, and self-design
            tooling.
          </p>
        </div>
      </header>
      <main className={styles.layout}>
        <section className={styles.column}>
          <ModePanel />
          <VoiceConsole />
        </section>
        <aside className={styles.sidebar}>
          <DesignLab />
        </aside>
      </main>
    </div>
  );
}
