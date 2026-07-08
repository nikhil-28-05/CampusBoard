import { formatDate } from '../utils/formatDate'

export default function NoticeCard({ notice, currentUserId, onDelete }) {
  const isOwner = notice.user_id === currentUserId
  const authorName = notice.profiles?.full_name || 'Anonymous'
  const avatarUrl = notice.profiles?.avatar_url

  return (
    <div className="notice-card">
      <div className="notice-author-header">
        {avatarUrl ? (
          <img src={avatarUrl} alt={authorName} className="notice-author-avatar" />
        ) : (
          <div className="notice-author-avatar-placeholder">
            {authorName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="notice-author-info">
          <span className="notice-author-name">{authorName}</span>
          <span className="notice-author-meta-time">{formatDate(notice.created_at)}</span>
        </div>
      </div>

      <h3>{notice.title}</h3>
      {notice.content && <p>{notice.content}</p>}

      {isOwner && (
        <div className="notice-meta">
          <span />
          <button className="link-button" onClick={() => onDelete(notice.id)}>
            Delete Notice
          </button>
        </div>
      )}
    </div>
  )
}
