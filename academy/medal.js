// One mastery look (PLANSYS 25): facts, skills, certifications and units all show progress with the same three medals,
// bronze, silver and gold, drawn in CSS (no images), so "how far along am I" reads the same everywhere.
// Loop: your career grows. Read by learn (lesson bars), skills (branches), certs and units; one string, no per-frame cost.
export const MEDALS = [null, ['Bronze', '#cd7f32'], ['Silver', '#c9d2dd'], ['Gold', '#f5b800']];
// a tier from progress: anything started is bronze, two thirds is silver, all of it is gold
export const tierOf = (done, total) => (!total || done <= 0 ? 0 : done >= total ? 3 : done / total >= 2 / 3 ? 2 : 1);
export function medal(t, what) { if (!t || !MEDALS[t]) return ''; const n = MEDALS[t][0]; return '<i class="medal m' + t + '" role="img" aria-label="' + n + (what ? ': ' + String(what).replace(/"/g, '') : '') + '" title="' + n + '"></i>'; }
