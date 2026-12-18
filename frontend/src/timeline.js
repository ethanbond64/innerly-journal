const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const previousDay = (date) => { const day = new Date(date); day.setDate(day.getDate() - 1); return day; };
const newRow = (date, entries = []) => ({ date, endDate: null, collapse: false, entries });

// Keep the partially loaded last day visible; copy only rows changed by the next page.
export const appendEntries = (rows, entries, today) => {
    const result = rows.length ? [...rows] : [newRow(today)];
    for (const entry of entries) {
        const date = new Date(entry.functional_datetime);
        date.setHours(23, 59, 0, 0);
        const last = result[result.length - 1];
        if (sameDay(last.date, date)) {
            result[result.length - 1] = { ...last, entries: [...last.entries, entry] };
        } else {
            const start = previousDay(last.date);
            const end = new Date(date);
            end.setDate(end.getDate() + 1);
            if (start >= end) result.push({ date: start, endDate: sameDay(start, end) ? null : end, collapse: true, entries: [] });
            result.push(newRow(date, [entry]));
        }
    }
    return result;
};

// Past the oldest entry there is nothing left to page in, so the timeline just
// keeps counting days backwards. They are ordinary rows rather than one collapsed
// block, a chunk at a time so a scroll costs a bounded number of new rows.
export const appendEmptyDays = (rows, count, today) => {
    const result = rows.length ? [...rows] : [newRow(today)];
    const last = result[result.length - 1];
    let date = previousDay(last.endDate || last.date);
    for (let i = 0; i < count; i++) {
        result.push(newRow(date));
        date = previousDay(date);
    }
    return result;
};

// A day whose cards are all filled would end in a row of blanks. Fold that row
// into a "(more)" collapse, together with any gap of empty days right after it.
export const foldFullDays = (rows) => {
    const result = [];
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const full = !row.collapse && row.entries.length > 0 && row.entries.length % 3 === 0;
        result.push({ row, full });
        if (!full) continue;
        const gap = rows[i + 1]?.collapse ? rows[++i] : null;
        result.push({ row: { date: row.date, endDate: gap ? gap.endDate || gap.date : null, collapse: true, more: true, entries: [] }, full: false });
    }
    return result;
};
