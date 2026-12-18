import React from "react";
import { formatShortDate } from './date-format.js';
import { Row } from "./row.jsx";
import { equalsDate } from "./utils.jsx";

// One open row per day from date back to endDate. A "(more)" collapse starts with
// the extra row of a day already shown above, so that row keeps no date label.
const expand = (row) => {
    const rows = [];
    let date = row.date;
    while (true) {
        rows.push({ date, endDate: null, collapse: false, entries: [], more: !!row.more && rows.length === 0 });
        if (!row.endDate || equalsDate(date, row.endDate)) return rows;
        date = new Date(date);
        date.setDate(date.getDate() - 1);
    }
};

export const Collapse = ({ row, setImagePath, dayTags = null }) => {

    const [rows, setRows] = React.useState(null);

    return rows ?
        rows.map((r, i) => <Row key={`collapse-row-${i}`} row={r} setImagePath={setImagePath} dayTags={dayTags} />) :
        (<div className="c_well" style={{ textAlign: 'center' }}>
            <div className={`row sm-margin-bottom`}>
                <div className="col-sm-3">

                </div>
                <div className="col-sm-8">
                    <button className="c_button" onClick={() => setRows(expand(row))}>
                        <span id="day1">
                            {formatShortDate(row.date)}
                            { row.more ? <>&nbsp;(more)</> : null }
                            { row.endDate !== null ?
                                <>&nbsp;...&nbsp;{formatShortDate(row.endDate)}</>:
                                null
                            }
                        </span>
                    </button>
                </div>
            </div>
        </div>);
};
