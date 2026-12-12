export interface AddedLine {
  file: string | null;
  line: number;
  text: string;
}

export interface LeakHit {
  file: string | null;
  line: number;
  rule: string;
}

export declare const RULES: ReadonlyArray<{ readonly name: string; readonly re: RegExp }>;
export declare function parseAddedLines(diffText: string): AddedLine[];
export declare function findLeaks(entries: AddedLine[]): LeakHit[];
