import { Job } from '@/data/jobs';

export type Frequency = 'Daily' | 'Weekly' | 'Biweekly' | 'Monthly';

export type AgentPreferences = {
  keywords: string[];
  location: string;
  remotePreference: 'remote' | 'hybrid' | 'onsite' | 'any';
  experienceLevel: 'junior' | 'mid' | 'senior' | 'lead' | 'any';
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship' | 'any';
  minimumSalary?: number;
  schedule: {
    frequency: Frequency;
    timeOfDay: string;
  };
};

export type AgentActivity = {
  id: string;
  step: string;
  detail: string;
  timestamp: string;
};

export type JobMatch = Job & {
  score: number;
  confidence: 'high' | 'medium' | 'low';
  reasons: string[];
};

const clampScore = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

const scoreKeywords = (job: Job, keywords: string[]) => {
  if (!keywords.length) return { score: 20, reasons: ['No keywords provided, using baseline score'] };

  const haystack = [job.title, job.description, ...job.tags].join(' ').toLowerCase();
  const matches = keywords.filter((keyword) => haystack.includes(keyword.toLowerCase()));

  if (!matches.length) {
    return {
      score: 0,
      reasons: ['Keywords provided do not appear in the job title, description, or tags'],
    };
  }

  const ratio = matches.length / keywords.length;
  const score = 20 + ratio * 60;

  return {
    score,
    reasons: [`Matches keywords: ${matches.join(', ')}`],
  };
};

const scoreLocation = (job: Job, location: string) => {
  if (!location.trim()) return { score: 20, reasons: ['No location preference, treating as flexible'] };

  const normalizedJobLocation = job.location.toLowerCase();
  const normalizedRequestedLocation = location.toLowerCase();

  if (normalizedJobLocation.includes(normalizedRequestedLocation)) {
    return {
      score: 20,
      reasons: [`Location aligns with preference: ${job.location}`],
    };
  }

  if (job.remote === 'remote') {
    return {
      score: 15,
      reasons: [`Remote-friendly role offsets location difference (${job.location})`],
    };
  }

  return {
    score: 0,
    reasons: [`Location differs (prefers ${location}, job is ${job.location})`],
  };
};

const scoreRemotePreference = (job: Job, remotePreference: AgentPreferences['remotePreference']) => {
  if (remotePreference === 'any') {
    return { score: 20, reasons: ['Remote preference marked as flexible'] };
  }

  if (job.remote === remotePreference) {
    return { score: 25, reasons: [`Remote preference matches: ${remotePreference}`] };
  }

  if (remotePreference === 'remote' && job.remote === 'hybrid') {
    return { score: 10, reasons: ['Hybrid role may satisfy remote requirement with some flexibility'] };
  }

  return { score: 0, reasons: [`Remote preference mismatch (prefers ${remotePreference})`] };
};

const scoreExperience = (job: Job, experienceLevel: AgentPreferences['experienceLevel']) => {
  if (experienceLevel === 'any') {
    return { score: 15, reasons: ['Experience level marked as flexible'] };
  }

  if (job.experienceLevel === experienceLevel) {
    return { score: 20, reasons: [`Experience level matches: ${experienceLevel}`] };
  }

  const experienceHierarchy: Record<Job['experienceLevel'], number> = {
    junior: 1,
    mid: 2,
    senior: 3,
    lead: 4,
  };

  const delta = experienceHierarchy[job.experienceLevel] - experienceHierarchy[experienceLevel as Job['experienceLevel']];

  if (delta === 1) {
    return {
      score: 12,
      reasons: ['One seniority level above preference; could be a stretch role'],
    };
  }

  if (delta === -1) {
    return {
      score: 10,
      reasons: ['One seniority level below preference; may still align if scope is strong'],
    };
  }

  return {
    score: 0,
    reasons: [`Experience level mismatch (job is ${job.experienceLevel})`],
  };
};

const scoreEmploymentType = (job: Job, employmentType: AgentPreferences['employmentType']) => {
  if (employmentType === 'any') {
    return { score: 10, reasons: ['Employment type marked as flexible'] };
  }

  if (job.employmentType === employmentType) {
    return { score: 15, reasons: [`Employment type matches: ${employmentType}`] };
  }

  return { score: 0, reasons: [`Employment type mismatch (job is ${job.employmentType})`] };
};

const scoreSalary = (job: Job, minimumSalary?: number) => {
  if (!minimumSalary) return { score: 10, reasons: ['No salary floor specified'] };

  const [min, max] = job.salaryRange;
  if (max < minimumSalary) {
    return {
      score: 0,
      reasons: [`Salary range ($${min.toLocaleString()}-$${max.toLocaleString()}) below expectation`],
    };
  }

  if (min >= minimumSalary) {
    return {
      score: 20,
      reasons: [`Salary meets or exceeds expectation ($${min.toLocaleString()}-$${max.toLocaleString()})`],
    };
  }

  return {
    score: 12,
    reasons: [`Salary partially meets expectation ($${min.toLocaleString()}-$${max.toLocaleString()})`],
  };
};

const determineConfidence = (score: number): JobMatch['confidence'] => {
  if (score >= 75) return 'high';
  if (score >= 55) return 'medium';
  return 'low';
};

export const computeJobMatches = (preferences: AgentPreferences, sourceJobs: Job[]): JobMatch[] => {
  return sourceJobs
    .map((job) => {
      const keywordScore = scoreKeywords(job, preferences.keywords);
      const locationScore = scoreLocation(job, preferences.location);
      const remoteScore = scoreRemotePreference(job, preferences.remotePreference);
      const experienceScore = scoreExperience(job, preferences.experienceLevel);
      const employmentScore = scoreEmploymentType(job, preferences.employmentType);
      const salaryScore = scoreSalary(job, preferences.minimumSalary);

      const aggregateScore =
        keywordScore.score +
        locationScore.score +
        remoteScore.score +
        experienceScore.score +
        employmentScore.score +
        salaryScore.score;

      const roundedScore = clampScore(aggregateScore / 6);
      const confidence = determineConfidence(roundedScore);

      return {
        ...job,
        score: roundedScore,
        confidence,
        reasons: [
          ...keywordScore.reasons,
          ...locationScore.reasons,
          ...remoteScore.reasons,
          ...experienceScore.reasons,
          ...employmentScore.reasons,
          ...salaryScore.reasons,
        ],
      };
    })
    .filter((job) => job.score > 30)
    .sort((a, b) => b.score - a.score);
};

export const buildAgentTimeline = (preferences: AgentPreferences, matchCount: number): AgentActivity[] => {
  const now = new Date();

  const detail = (text: string, offsetMinutes: number) => ({
    id: `${offsetMinutes}-${Math.random().toString(16).slice(2, 6)}`,
    step: text.split(':')[0] ?? text,
    detail: text,
    timestamp: new Date(now.getTime() - offsetMinutes * 60_000).toISOString(),
  });

  return [
    detail('Ingest job sources: Pulled 10 curated listings', 8),
    detail(
      `Apply filters: ${preferences.keywords.length ? preferences.keywords.join(', ') : 'No keyword filter applied'}`,
      6,
    ),
    detail(
      `Score candidates: Ranked ${matchCount} roles by salary, remote preference, and seniority alignment`,
      4,
    ),
    detail(`Schedule alerts: ${preferences.schedule.frequency} at ${preferences.schedule.timeOfDay}`, 2),
    detail('Summarize findings: Prepared briefing for user review', 0),
  ];
};

export const nextScheduledRun = (schedule: AgentPreferences['schedule']) => {
  const now = new Date();
  const [hourStr, minuteStr] = schedule.timeOfDay.split(':');
  const target = new Date(now);
  target.setHours(Number(hourStr), Number(minuteStr), 0, 0);

  if (target <= now) {
    target.setDate(target.getDate() + 1);
    if (schedule.frequency === 'Weekly') {
      target.setDate(target.getDate() + 6);
    } else if (schedule.frequency === 'Biweekly') {
      target.setDate(target.getDate() + 13);
    } else if (schedule.frequency === 'Monthly') {
      target.setMonth(target.getMonth() + 1);
    }
  }

  return target.toISOString();
};
