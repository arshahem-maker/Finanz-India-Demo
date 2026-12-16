export type ReleaseCheckInput = {
  version: unknown;
  health: unknown;
  rootStatus: number;
  healthStatus: number;
  versionStatus: number;
  expectSha?: string;
};

export type ReleaseCheckResult = {
  ok: boolean;
  problems: string[];
  release: { sha: string; shortSha: string; environment: string } | null;
};

export function checkRelease(input: ReleaseCheckInput): ReleaseCheckResult;
