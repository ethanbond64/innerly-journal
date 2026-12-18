import React, { useEffect, useState } from 'react';
import { Link } from './router.jsx';
import { formatLongDate } from './date-format.js';
import { dayRoute } from './constants.js';
import { MemoriesModal } from './memories-modal.jsx';
import { dateToString } from './utils.jsx';
import { TextCard } from './cards/text-card.jsx';
import { BlankCard } from './cards/blank-card.jsx';
import { ImageCard } from './cards/image-card.jsx';
import { LinkCard } from './cards/link-card.jsx';
import { DayTags } from './day-tags.jsx';

export const Row = React.memo(({ row, setImagePath, label = null, minGroups = 0, linkDay = true, memories = [],
    dayTags = null, openTags = false, extraBlank = true, onEntriesChange = null }) =>  {

    const [entryGroups, setEntryGroups] = useState(() => groupEntries(row.entries, minGroups, extraBlank));
    const [showMemories, setShowMemories] = useState(false);

    // With onEntriesChange the owner of the list learns the day's entries, so it can
    // re-lay the day out (the home page folds a full day's blank row away).
    const replace = (entry, index) => {
        const groups = entryGroups.map((group) => [...group]);
        groups[Math.floor(index / 3)][index % 3] = entry;
        setEntryGroups(padGroups(groups, minGroups, extraBlank));
        if (onEntriesChange) onEntriesChange(row.date, groups.flat().filter((e) => e.entry_type !== 'blank'));
    };

    useEffect(() => {
        setEntryGroups(groupEntries(row.entries, minGroups, extraBlank));
    }, [row.entries, minGroups, extraBlank]);

    const createCard = (entry, replace) => {
        switch (entry.entry_type) {
            case "text":
                return <TextCard entry={entry} />;
            case "file":
                return <ImageCard entry={entry} setPath={setImagePath} replace={replace} />;
            case "link":
                return <LinkCard entry={entry} replace={replace} />;
            default:  
                return <BlankCard datetime={row.date} replace={replace} />;
        }
    };

    return entryGroups.map((entries, i) => (
        <div key={i} className="well owell" style={{ marginBottom: '0px' }}>
            { i === 0 && showMemories ?
                <MemoriesModal date={row.date} years={memories}
                    clear={() => setShowMemories(false)} /> :
                null
            }
            <div className="row shadow-sm">
                <div className="col-sm-3">
                    { i > 0 || row.more ? 
                        null :
                        <h3 id="title" className="datelabel" >
                            { linkDay ?
                                <Link className="datelabel-link" to={dayRoute + dateToString(row.date)}>
                                    {label === null ? formatLongDate(row.date) : label}
                                </Link> :
                                (label === null ? formatLongDate(row.date) : label)
                            }
                            { memories.length > 0 ?
                                <button type="button" className="memory-badge"
                                    onClick={() => setShowMemories(true)}>Memories</button> :
                                null
                            }
                            <DayTags date={row.date} dayTags={dayTags} open={openTags} />
                        </h3>
                    }
                </div>
                <div className="col-sm-8">
                    <div className="row" id="day_carousel">
                        {entries.map((entry, j) => <React.Fragment key={entry.id || `blank-${j}`}>
                            {createCard(entry, (e) => replace(e, i * 3 + j))}
                        </React.Fragment>)}
                    </div>
                </div>
            </div>
        </div>
    ));
});

const groupEntries = (entries, minGroups, extraBlank) => {
    const sorted = [...entries].sort((a, b) => textFirst(a) - textFirst(b));
    const groups = [];
    for (let i = 0; i < sorted.length; i += 3) {
        const group = sorted.slice(i, i + 3);
        while (group.length < 3) group.push({ entry_type: 'blank' });
        groups.push(group);
    }
    return padGroups(groups, minGroups, extraBlank);
};

const textFirst = (entry) => entry.entry_type === 'text' ? 0 : 1;

const blankGroup = () => {
    let group = [];
    for (let i = 0; i < 3; i++) {
        group.push({ entry_type: 'blank' });
    }
    return group;
}

//
// There is always somewhere to add to: one group of blanks if every card is
// taken, unless extraBlank is off because the caller offers that row itself.
// minGroups then holds the row open to a minimum height, which the day page
// uses so a sparse day still fills the page.
//
const padGroups = (groups, minGroups = 0, extraBlank = true) => {
    let containsBlanks = groups.some((group) => group.some((entry) => entry.entry_type === 'blank'));
    if (extraBlank && !containsBlanks) {
        groups.push(blankGroup());
    }
    while (groups.length < minGroups) {
        groups.push(blankGroup());
    }
    return groups;
}