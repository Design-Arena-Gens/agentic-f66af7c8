'use client';

import { FormEvent, useState } from 'react';
import { useAssistantStore } from '../../hooks/useAssistantStore';
import styles from './DesignLab.module.css';

const blankMode = {
  name: '',
  description: '',
  accentColor: '#4338ca',
  waveformColor: '#6366f1',
  promptPrimer: '',
  voicePersona: ''
};

const blankConnector = {
  name: '',
  description: '',
  endpoint: '',
  authType: 'apiKey' as const
};

export default function DesignLab() {
  const { modes, connectors, enhancements, addMode, addEnhancement, toggleConnector } =
    useAssistantStore((state) => ({
      modes: state.modes,
      connectors: state.connectors,
      enhancements: state.enhancements,
      addMode: state.addMode,
      addEnhancement: state.addEnhancement,
      toggleConnector: state.toggleConnector
    }));

  const [modeDraft, setModeDraft] = useState(blankMode);
  const [connectorDraft, setConnectorDraft] = useState(blankConnector);
  const [ideaDraft, setIdeaDraft] = useState({ title: '', summary: '', category: 'mode' as const });

  const submitMode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = { ...modeDraft };
    addMode(payload);
    setModeDraft(blankMode);
  };

  const submitConnector = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      ...connectorDraft,
      enabled: false
    };
    addEnhancement({
      title: `Connector: ${payload.name}`,
      summary: payload.description,
      category: 'connector'
    });
    setConnectorDraft(blankConnector);
  };

  const submitIdea = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    addEnhancement(ideaDraft);
    setIdeaDraft({ title: '', summary: '', category: 'mode' });
  };

  return (
    <div className={styles.stack}>
      <section className={styles.card}>
        <header>
          <h3>Mode Forge</h3>
          <p>Prototype new personas and push them to the live workspace instantly.</p>
        </header>
        <form className={styles.form} onSubmit={submitMode}>
          <label>
            Name
            <input
              value={modeDraft.name}
              onChange={(event) => setModeDraft({ ...modeDraft, name: event.target.value })}
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={modeDraft.description}
              onChange={(event) =>
                setModeDraft({ ...modeDraft, description: event.target.value })
              }
              required
            />
          </label>
          <div className={styles.inline}>
            <label>
              Accent
              <input
                type="color"
                value={modeDraft.accentColor}
                onChange={(event) =>
                  setModeDraft({ ...modeDraft, accentColor: event.target.value })
                }
              />
            </label>
            <label>
              Waveform
              <input
                type="color"
                value={modeDraft.waveformColor}
                onChange={(event) =>
                  setModeDraft({ ...modeDraft, waveformColor: event.target.value })
                }
              />
            </label>
          </div>
          <label>
            Voice Persona
            <input
              value={modeDraft.voicePersona}
              onChange={(event) =>
                setModeDraft({ ...modeDraft, voicePersona: event.target.value })
              }
            />
          </label>
          <label>
            Prompt Primer
            <textarea
              value={modeDraft.promptPrimer}
              onChange={(event) =>
                setModeDraft({ ...modeDraft, promptPrimer: event.target.value })
              }
            />
          </label>
          <button type="submit">Ship Mode</button>
        </form>
        <div className={styles.palette}>
          {modes.map((mode) => (
            <span
              key={mode.id}
              style={{ background: mode.accentColor }}
              title={mode.name}
              className={styles.swatch}
            />
          ))}
        </div>
      </section>

      <section className={styles.card}>
        <header>
          <h3>Connector Grid</h3>
          <p>Toggle and blueprint MCP and API surfaces for agent execution.</p>
        </header>
        <div className={styles.connectorList}>
          {connectors.map((connector) => (
            <button
              key={connector.id}
              className={`${styles.connector} ${connector.enabled ? styles.enabled : ''}`}
              onClick={() => toggleConnector(connector.id)}
              type="button"
            >
              <strong>{connector.name}</strong>
              <span>{connector.description}</span>
              <small>{connector.endpoint}</small>
            </button>
          ))}
        </div>
        <form className={styles.form} onSubmit={submitConnector}>
          <label>
            Connector Name
            <input
              value={connectorDraft.name}
              onChange={(event) =>
                setConnectorDraft({ ...connectorDraft, name: event.target.value })
              }
              required
            />
          </label>
          <label>
            Summary
            <textarea
              value={connectorDraft.description}
              onChange={(event) =>
                setConnectorDraft({ ...connectorDraft, description: event.target.value })
              }
              required
            />
          </label>
          <label>
            Endpoint
            <input
              value={connectorDraft.endpoint}
              onChange={(event) =>
                setConnectorDraft({ ...connectorDraft, endpoint: event.target.value })
              }
              required
            />
          </label>
          <button type="submit">Log Integration Idea</button>
        </form>
      </section>

      <section className={styles.card}>
        <header>
          <h3>Agentic Roadmap</h3>
          <p>Queue enhancements for voice UX, new modes, and MCP server pairings.</p>
        </header>
        <form className={styles.form} onSubmit={submitIdea}>
          <label>
            Title
            <input
              value={ideaDraft.title}
              onChange={(event) => setIdeaDraft({ ...ideaDraft, title: event.target.value })}
              required
            />
          </label>
          <label>
            Summary
            <textarea
              value={ideaDraft.summary}
              onChange={(event) => setIdeaDraft({ ...ideaDraft, summary: event.target.value })}
              required
            />
          </label>
          <label>
            Category
            <select
              value={ideaDraft.category}
              onChange={(event) =>
                setIdeaDraft({
                  ...ideaDraft,
                  category: event.target.value as typeof ideaDraft.category
                })
              }
            >
              <option value="mode">Mode</option>
              <option value="connector">Connector</option>
              <option value="experience">Experience</option>
            </select>
          </label>
          <button type="submit">Add to Roadmap</button>
        </form>
        <div className={styles.ideas}>
          {enhancements.slice(0, 6).map((idea) => (
            <article key={idea.id} className={styles.idea}>
              <header>
                <span className={styles.tag}>{idea.category}</span>
                <span className={styles.status}>{idea.status}</span>
              </header>
              <h4>{idea.title}</h4>
              <p>{idea.summary}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
