import { useState, useRef, useEffect } from 'react'

export default function NoticeForm({ onAdd, userId }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const formRef = useRef(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return

    setSubmitting(true)

    const { error } = await onAdd(title, content, userId)

    if (!error) {
      setTitle('')
      setContent('')
      setIsExpanded(false)
    }

    setSubmitting(false)
  }

  // Auto-collapse when clicking outside if both fields are empty
  useEffect(() => {
    function handleClickOutside(event) {
      if (formRef.current && !formRef.current.contains(event.target)) {
        if (!title.trim() && !content.trim()) {
          setIsExpanded(false)
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [title, content])

  return (
    <form ref={formRef} className="notice-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder={isExpanded ? 'Notice title' : 'Share something on the notice board...'}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onFocus={() => setIsExpanded(true)}
        required
      />
      <div className={`notice-form-expandable ${isExpanded ? 'expanded' : ''}`}>
        <textarea
          placeholder="Details (optional)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem', alignItems: 'center' }}>
          <button
            type="button"
            className="link-button"
            style={{ fontSize: '0.85rem' }}
            onClick={() => {
              setTitle('')
              setContent('')
              setIsExpanded(false)
            }}
          >
            Cancel
          </button>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Posting...' : 'Post Notice'}
          </button>
        </div>
      </div>
    </form>
  )
}