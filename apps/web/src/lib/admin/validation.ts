type Fields = Record<string, unknown>;

export type FlagInput = {
  field: string;
  severity: "red" | "amber" | "info";
  message: string;
};

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function dateStr(v: unknown): string | null {
  if (!v) return null;
  const s = String(v);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  return s;
}

export function validateJobFields(input: {
  title: string;
  department?: string | null;
  officialUrl?: string | null;
  fields: Fields;
  sourceDomain?: string | null;
}): FlagInput[] {
  const flags: FlagInput[] = [];
  const f = input.fields || {};

  const start = dateStr(f.startDate || f.applicationStart);
  const end = dateStr(f.lastDate || f.applicationEnd);
  if (f.lastDate && !end) {
    flags.push({ field: "lastDate", severity: "red", message: "Last date must be YYYY-MM-DD" });
  }
  if (start && end && end < start) {
    flags.push({ field: "lastDate", severity: "red", message: "Last date is before start date" });
  }

  const total = num(f.vacanciesTotal);
  const cat =
    num(f.vacanciesUR) !== null ||
    num(f.vacanciesOBC) !== null ||
    num(f.vacanciesSC) !== null ||
    num(f.vacanciesST) !== null ||
    num(f.vacanciesEWS) !== null;
  if (cat && total !== null) {
    const sum =
      (num(f.vacanciesUR) || 0) +
      (num(f.vacanciesOBC) || 0) +
      (num(f.vacanciesSC) || 0) +
      (num(f.vacanciesST) || 0) +
      (num(f.vacanciesEWS) || 0);
    if (sum > 0 && sum !== total) {
      flags.push({
        field: "vacancies",
        severity: "red",
        message: `Category vacancies (${sum}) do not add up to total (${total})`,
      });
    }
  }

  const ageMin = num(f.ageMin);
  const ageMax = num(f.ageMax);
  if (ageMin !== null && ageMax !== null && ageMin > ageMax) {
    flags.push({ field: "age", severity: "amber", message: "Minimum age is above maximum age" });
  }
  if ((ageMin !== null || ageMax !== null) && !f.ageCutoffDate) {
    flags.push({ field: "ageCutoffDate", severity: "amber", message: "Age cut-off date missing" });
  }

  const fee = num(f.feeGeneral ?? f.applicationFee);
  if (f.feeGeneral !== undefined && f.feeGeneral !== null && f.feeGeneral !== "" && fee === null) {
    flags.push({ field: "fee", severity: "amber", message: "Fee must be numeric (rupees)" });
  }

  if (input.officialUrl) {
    try {
      const host = new URL(input.officialUrl).hostname.replace(/^www\./, "");
      if (input.sourceDomain) {
        const domain = input.sourceDomain.replace(/^www\./, "");
        if (!host.endsWith(domain)) {
          flags.push({
            field: "officialUrl",
            severity: "red",
            message: `Official URL host ${host} is not on source domain ${domain}`,
          });
        }
      }
    } catch {
      flags.push({ field: "officialUrl", severity: "red", message: "Official URL is not valid" });
    }
  } else {
    flags.push({ field: "officialUrl", severity: "red", message: "Official URL is required to publish" });
  }

  return flags;
}
