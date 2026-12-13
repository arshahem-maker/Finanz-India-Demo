// The receipt states what was permitted and what was actually sent, as two separate facts.

export interface SharingRecord {
  granted: boolean;
  permittedFields: string[];
  transmittedFields: string[];
}

export interface SharingSentences {
  permitted: string;
  transmitted: string;
  /** "unexpected_field" when something was sent that the learner did not permit. Report it; never hide it. */
  integrity: "ok" | "unexpected_field";
}

function list(fields: string[]): string {
  return fields.join(", ");
}

/** Missing record means nothing was permitted and nothing was sent. Never implies a share that the record does not show. */
export function sharingSentences(record?: SharingRecord): SharingSentences {
  const permittedFields = record?.granted ? record.permittedFields : [];
  const transmittedFields = record?.transmittedFields ?? [];
  const permitted = permittedFields.length
    ? `Profile details you allowed to share: ${list(permittedFields)}.`
    : "Profile details you allowed to share: none.";
  const transmitted = transmittedFields.length
    ? `Profile details sent to the partner: ${list(transmittedFields)}.`
    : "Profile details sent to the partner: none.";
  const unexpected = transmittedFields.some((field) => !permittedFields.includes(field));
  return { permitted, transmitted, integrity: unexpected ? "unexpected_field" : "ok" };
}
