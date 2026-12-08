const StatCard = ({ title, value, icon }) => (
  <article className="stat-card">
    <div>
      <p>{title}</p>
      <strong>{value}</strong>
    </div>
    <span aria-hidden="true">{icon}</span>
  </article>
);

export default StatCard;