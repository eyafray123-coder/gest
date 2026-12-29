import LuxuryIcon, { type LuxuryIconName } from "./LuxuryIcon";

interface RoleCardProps {
  title: string;
  description: string;
  icon: LuxuryIconName;
  index: string;
  onClick: () => void;
}

function RoleCard({
  title,
  description,
  icon,
  index,
  onClick,
}: RoleCardProps) {
  return (
    <div className="role-card">
      <div className="role-card-top">
        <span className="role-index">{index}</span>
        <div className="role-icon"><LuxuryIcon name={icon} size={29} /></div>
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      <button type="button" onClick={onClick}>
        <span>Accéder à l’espace</span>
        <LuxuryIcon name="arrow" size={18} />
      </button>
    </div>
  );
}

export default RoleCard;
