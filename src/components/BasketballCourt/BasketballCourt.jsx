import React, { useState } from "react";
import "./BasketballCourt.css";
import DynamicScoreTable from "../DynamicScoreTable/DynamicScoreTable";

import { data1 } from "../../data/dummy_score.js";
const data = data1;
const tableFormat = [{headers:{rowHeader:["Team"],columnHeader:["Game 1", "Game 2", "Game 3","Total"]},
                      Count:{rowCount:2,columnCount:5}
}];

const BasketballCourt = () => {
  const [selectedZone, setSelectedZone] = useState(null);

  const handleZoneClick = (zone) => {
    setSelectedZone(zone);
  };

  return (
    <div className="basketball-wrapper">
      <h2>Basketball Court</h2>

      <div className="basketball-court">

        {/* Left Basket */}
        <div className="basket-hoop left-hoop">
          <div className="backboard"></div>
          <div className="rim"></div>
        </div>

        {/* Left Key */}
        <div className="key left-key">
          <div className="free-throw-circle"></div>
        </div>

        {/* Left 3 Point Arc */}
        <div className="three-point left-three"></div>

        {/* Center */}
        <div className="center-line"></div>
        <div className="center-circle">
          <div className="center-dot"></div>
        </div>

        {/* Right Key */}
        <div className="key right-key">
          <div className="free-throw-circle"></div>
        </div>

        {/* Right 3 Point Arc */}
        <div className="three-point right-three"></div>

        {/* Right Basket */}
        <div className="basket-hoop right-hoop">
          <div className="backboard"></div>
          <div className="rim"></div>
        </div>

        {/* Clickable Zones */}
        <button
          className="court-zone left-zone"
          onClick={() => handleZoneClick("Left Half")}
        >
          Left Half
        </button>

        <button
          className="court-zone center-zone"
          onClick={() => handleZoneClick("Center")}
        >
          Center
        </button>

        <button
          className="court-zone right-zone"
          onClick={() => handleZoneClick("Right Half")}
        >
          Right Half
        </button>
      </div>

      {selectedZone && (
        <div className="selected-zone">
          Selected Zone: <strong>{selectedZone}</strong>
        </div>
      )}

       {/* ==================================================
                SCORE TABLE CONFIGURATION
            ================================================== */}
      
            <div className="score-section">
      
              <DynamicScoreTable 
              tableData={data}
              tableFormat={tableFormat}
              />

              </div>
    </div>
  );
};

export default BasketballCourt;