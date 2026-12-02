import Icon from "./Icon";

export default function StateMessage({ icon, title, children, action }) {
  return (
    <div className="state">
      {icon && <Icon name={icon} size="xl" weight="duotone" />}
      <h2 className="state-title">{title}</h2>
      {children && <p className="state-text">{children}</p>}
      {action && <div className="state-action">{action}</div>}
    </div>
  );
}