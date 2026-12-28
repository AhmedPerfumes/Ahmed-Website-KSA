// components/InfoCard.jsx
import React from "react";
import "./InfoCard.css";
import Image from "next/image";

const InfoCard = ({
  icon,
  title,
  description,
  layout = "column", // column | row
  onClick,
  clickable = false,
}) => {
  return (
    <div className={`info-card ${layout} ${clickable ? "clickable" : ""}`} onClick={clickable ? onClick : undefined}>
      {/* Icon */}
      {icon && ( <Image src={icon} alt="icon" className="info-card-icon" height={100} width={100} />  )}

      {/* Text */}
      <div className="info-card-text">
        {title && <p className="info-card-title">{title}</p>}
        {description && ( <p className="info-card-desc">{description}</p> )}
      </div>
    </div>
  );
};

export default InfoCard;
