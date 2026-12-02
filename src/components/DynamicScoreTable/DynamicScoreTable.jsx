import React, { useState } from "react";

const DynamicScoreTable = ({ tableData: initialTableData, tableFormat }) => {


  const [rows, setRows] = useState(() =>
    initialTableData.flatMap(item =>
      Object.entries(item).map(([team, { Players, Score, TotalScore }]) => [
        team,
        ...Score,
        TotalScore,
      ])
    )
  );

  const { columnHeader, rowHeader } = tableFormat[0].headers;

  const updateCell = (rowIndex, colIndex, value) => {
    setRows(prev =>
      prev.map((row, i) =>
        i === rowIndex
          ? row.map((cell, j) => (j === colIndex ? value : cell))
          : row
      )
    );
  };



  
  return (
    <div className="table-container">
      <h2>Score Table</h2>
      {/* Dynamic table */}
      <div className="table-wrapper">
        <table>

          <thead>
            <tr>
          <th>{rowHeader[0]}</th>
          {columnHeader.map((h, i) => <th key={i}>{h}</th>)}
        </tr>
          </thead>


          <tbody>
 {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j}>
                <input
                  type="text"
                  value={cell.value !== undefined ? cell.value : cell}
                  onChange={e => updateCell(i, j, e.target.value)}
                />
              </td>
            ))}
          </tr>
        ))}
           
          </tbody>

        </table>

      </div>

    </div>
  );
};

export default DynamicScoreTable;