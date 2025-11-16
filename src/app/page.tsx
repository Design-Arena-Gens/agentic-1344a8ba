'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from './page.module.css';
import { jobs } from '@/data/jobs';
import {
  AgentActivity,
  AgentPreferences,
  Frequency,
  JobMatch,
  buildAgentTimeline,
  computeJobMatches,
  nextScheduledRun,
} from '@/lib/agent';

type FormState = {
  keywords: string;
  location: string;
  remotePreference: AgentPreferences['remotePreference'];
  experienceLevel: AgentPreferences['experienceLevel'];
  employmentType: AgentPreferences['employmentType'];
  minimumSalary: string;
  frequency: Frequency;
  timeOfDay: string;
};

type AgentStatus = 'idle' | 'running' | 'completed';

const defaultPreferences: AgentPreferences = {
  keywords: ['frontend', 'react', 'design systems'],
  location: 'Remote - North America',
  remotePreference: 'remote',
  experienceLevel: 'senior',
  employmentType: 'full-time',
  minimumSalary: 170_000,
  schedule: {
    frequency: 'Daily',
    timeOfDay: '09:00',
  },
};

const defaultFormState: FormState = {
  keywords: defaultPreferences.keywords.join(', '),
  location: defaultPreferences.location,
  remotePreference: defaultPreferences.remotePreference,
  experienceLevel: defaultPreferences.experienceLevel,
  employmentType: defaultPreferences.employmentType,
  minimumSalary: defaultPreferences.minimumSalary?.toString() ?? '',
  frequency: defaultPreferences.schedule.frequency,
  timeOfDay: defaultPreferences.schedule.timeOfDay,
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);

const formatRelativeTime = (iso: string) => {
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes <= 0) return 'just now';
  if (diffMinutes === 1) return '1 minute ago';
  if (diffMinutes < 60) return `${diffMinutes} minutes ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours === 1) return '1 hour ago';
  if (diffHours < 24) return `${diffHours} hours ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return '1 day ago';
  return `${diffDays} days ago`;
};

const formatTimestamp = (iso: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));

export default function Home() {
  const [formState, setFormState] = useState<FormState>(defaultFormState);
  const [status, setStatus] = useState<AgentStatus>('idle');
  const [matches, setMatches] = useState<JobMatch[]>([]);
  const [activity, setActivity] = useState<AgentActivity[]>([]);
  const [lastRun, setLastRun] = useState<string | null>(null);
  const [nextRunIso, setNextRunIso] = useState<string>(nextScheduledRun(defaultPreferences.schedule));
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearPendingTimers = useCallback(() => {
    timeoutsRef.current.forEach((timer) => clearTimeout(timer));
    timeoutsRef.current = [];
  }, []);

  const extractPreferences = useCallback(
    (state: FormState): AgentPreferences => ({
      keywords: state.keywords
        .split(',')
        .map((token) => token.trim())
        .filter(Boolean),
      location: state.location.trim(),
      remotePreference: state.remotePreference,
      experienceLevel: state.experienceLevel,
      employmentType: state.employmentType,
      minimumSalary: state.minimumSalary ? Number(state.minimumSalary) : undefined,
      schedule: {
        frequency: state.frequency,
        timeOfDay: state.timeOfDay,
      },
    }),
    [],
  );

  const runAgent = useCallback(
    (preferences: AgentPreferences) => {
      clearPendingTimers();
      setStatus('running');
      setActivity([]);

      const computedMatches = computeJobMatches(preferences, jobs);
      const timeline = buildAgentTimeline(preferences, computedMatches.length);

      setNextRunIso(nextScheduledRun(preferences.schedule));

      const matchesTimer = setTimeout(() => {
        setMatches(computedMatches);
      }, 350);
      timeoutsRef.current.push(matchesTimer);

      timeline.forEach((entry, index) => {
        const timer = setTimeout(() => {
          setActivity((prev) => [...prev, entry]);
        }, index * 480);

        timeoutsRef.current.push(timer);
      });

      const completionTimer = setTimeout(() => {
        setStatus('completed');
        setLastRun(new Date().toISOString());
      }, timeline.length * 480 + 420);
      timeoutsRef.current.push(completionTimer);
    },
    [clearPendingTimers],
  );

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      runAgent(extractPreferences(formState));
    },
    [extractPreferences, formState, runAgent],
  );

  useEffect(() => {
    const kickoffTimer = setTimeout(() => {
      runAgent(extractPreferences(defaultFormState));
    }, 0);

    return () => {
      clearTimeout(kickoffTimer);
      clearPendingTimers();
    };
  }, [clearPendingTimers, extractPreferences, runAgent]);

  const topMatch = matches[0];

  const metrics = useMemo(
    () => [
      {
        label: 'Matching Roles',
        value: matches.length,
      },
      {
        label: 'Top Match Score',
        value: topMatch ? `${topMatch.score}%` : '—',
      },
      {
        label: 'Remote Options',
        value: matches.filter((job) => job.remote === 'remote').length,
      },
    ],
    [matches, topMatch],
  );

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <div>
            <div className={styles.badge}>Agent Online</div>
            <h1>Job Intelligence Agent</h1>
            <p>
              Configure your preferences and let the agent surface tailored job opportunities, complete with scoring,
              rationale, and alert scheduling.
            </p>
          </div>

          <dl className={styles.metrics}>
            {metrics.map((metric) => (
              <div key={metric.label} className={styles.metric}>
                <dt>{metric.label}</dt>
                <dd>{metric.value}</dd>
              </div>
            ))}
          </dl>
        </header>

        <div className={styles.grid}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Alert Strategy</h2>
                <p>Refine inputs to guide the agent&apos;s matching pipeline.</p>
              </div>
              <span className={`${styles.status} ${styles[status]}`}>{status === 'running' ? 'Running' : 'Ready'}</span>
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.fieldGroup}>
                <label htmlFor="keywords">Target skills &amp; roles</label>
                <input
                  id="keywords"
                  name="keywords"
                  placeholder="e.g. frontend, react, design systems"
                  value={formState.keywords}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      keywords: event.target.value,
                    }))
                  }
                />
                <span className={styles.hint}>Separate keywords with commas.</span>
              </div>

              <div className={styles.split}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="location">Preferred location</label>
                  <input
                    id="location"
                    name="location"
                    placeholder="Remote - North America"
                    value={formState.location}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        location: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="remotePreference">Work style</label>
                  <select
                    id="remotePreference"
                    name="remotePreference"
                    value={formState.remotePreference}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        remotePreference: event.target.value as AgentPreferences['remotePreference'],
                      }))
                    }
                  >
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">Onsite</option>
                    <option value="any">Flexible</option>
                  </select>
                </div>
              </div>

              <div className={styles.split}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="experienceLevel">Seniority</label>
                  <select
                    id="experienceLevel"
                    name="experienceLevel"
                    value={formState.experienceLevel}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        experienceLevel: event.target.value as AgentPreferences['experienceLevel'],
                      }))
                    }
                  >
                    <option value="junior">Junior</option>
                    <option value="mid">Mid</option>
                    <option value="senior">Senior</option>
                    <option value="lead">Lead</option>
                    <option value="any">Flexible</option>
                  </select>
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="employmentType">Employment type</label>
                  <select
                    id="employmentType"
                    name="employmentType"
                    value={formState.employmentType}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        employmentType: event.target.value as AgentPreferences['employmentType'],
                      }))
                    }
                  >
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="contract">Contract</option>
                    <option value="internship">Internship</option>
                    <option value="any">Flexible</option>
                  </select>
                </div>
              </div>

              <div className={styles.split}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="minimumSalary">Minimum salary</label>
                  <input
                    id="minimumSalary"
                    name="minimumSalary"
                    type="number"
                    min={0}
                    step={5000}
                    placeholder="150000"
                    value={formState.minimumSalary}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        minimumSalary: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="frequency">Alert cadence</label>
                  <select
                    id="frequency"
                    name="frequency"
                    value={formState.frequency}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        frequency: event.target.value as Frequency,
                      }))
                    }
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Biweekly">Biweekly</option>
                    <option value="Monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="timeOfDay">Agent run time</label>
                <input
                  id="timeOfDay"
                  name="timeOfDay"
                  type="time"
                  value={formState.timeOfDay}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      timeOfDay: event.target.value,
                    }))
                  }
                />
              </div>

              <button type="submit" className={styles.submit} disabled={status === 'running'}>
                {status === 'running' ? 'Analyzing...' : 'Update Alert Plan'}
              </button>

              <div className={styles.schedule}>
                <div>
                  <span>Next run</span>
                  <strong>{formatTimestamp(nextRunIso)}</strong>
                </div>
                <div>
                  <span>Last run</span>
                  <strong>{lastRun ? formatRelativeTime(lastRun) : 'pending'}</strong>
                </div>
              </div>
            </form>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Match Briefing</h2>
                <p>Scores, confidence levels, and rationale for each opportunity.</p>
              </div>
            </div>

            <div className={styles.matches}>
              {matches.length === 0 && status !== 'running' ? (
                <div className={styles.emptyState}>
                  <h3>No matches yet</h3>
                  <p>Adjust the filters or relax requirements to discover more options.</p>
                </div>
              ) : (
                matches.map((job) => {
                  const uniqueReasons = Array.from(new Set(job.reasons)).slice(0, 4);

                  return (
                    <article key={job.id} className={styles.matchCard}>
                      <header className={styles.matchHeader}>
                        <div>
                          <h3>{job.title}</h3>
                          <span className={styles.company}>{job.company}</span>
                        </div>
                        <div className={styles.scoreBadge}>
                          <span>{job.score}%</span>
                          <small>{job.confidence} confidence</small>
                          <div className={styles.scoreBar}>
                            <div className={styles.scoreFill} style={{ width: `${job.score}%` }} />
                          </div>
                        </div>
                      </header>

                      <div className={styles.metaRow}>
                        <span>{job.location}</span>
                        <span className={styles.divider}>•</span>
                        <span>{job.remote === 'remote' ? 'Remote' : job.remote === 'hybrid' ? 'Hybrid' : 'Onsite'}</span>
                        <span className={styles.divider}>•</span>
                        <span>{job.experienceLevel.charAt(0).toUpperCase() + job.experienceLevel.slice(1)} level</span>
                        <span className={styles.divider}>•</span>
                        <span>
                          {formatCurrency(job.salaryRange[0])} – {formatCurrency(job.salaryRange[1])}
                        </span>
                      </div>

                      <p className={styles.description}>{job.description}</p>

                      <ul className={styles.reasons}>
                        {uniqueReasons.map((reason) => (
                          <li key={reason}>{reason}</li>
                        ))}
                      </ul>

                      <footer className={styles.cardFooter}>
                        <div className={styles.tags}>
                          {job.tags.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </div>
                        <span className={styles.postedAt}>Posted {formatRelativeTime(job.postedAt)}</span>
                      </footer>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        </div>

        <section className={styles.timelinePanel}>
          <div className={styles.timelineHeader}>
            <h2>Agent Activity</h2>
            <span>{status === 'running' ? 'Processing insights…' : 'Latest run summary'}</span>
          </div>
          <ol className={styles.timeline}>
            {activity.map((entry) => (
              <li key={entry.id}>
                <div className={styles.timelineDot} />
                <div className={styles.timelineContent}>
                  <div className={styles.timelineMeta}>
                    <strong>{entry.step}</strong>
                    <span>{formatRelativeTime(entry.timestamp)}</span>
                  </div>
                  <p>{entry.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
