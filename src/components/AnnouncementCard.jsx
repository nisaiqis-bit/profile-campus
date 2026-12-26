function AnnouncementCard({ tittle, date, summary }) {
  return (
    <article className="card">
      <span className="card-date">{date}</span>
      <h3>{tittle}</h3>
      <p>{summary}</p>
    </article>
  );
}


export default AnnouncementCard;
