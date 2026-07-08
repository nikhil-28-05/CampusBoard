import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function AvatarUpload({ userId, currentUrl, onUploaded }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    setError('')

    const filePath = `${userId}/${Date.now()}-${file.name}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true })

    if (uploadError) {
      setError(uploadError.message)
      setUploading(false)
      return
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath)

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: data.publicUrl })
      .eq('id', userId)

    setUploading(false)

    if (updateError) {
      setError(updateError.message)
      return
    }

    onUploaded(data.publicUrl)
  }

  return (
    <div className="avatar-upload">
      <div className="avatar-preview-container">
        {currentUrl ? (
          <img src={currentUrl} alt="avatar" className="avatar-preview" />
        ) : (
          <div className="avatar-placeholder">No Photo</div>
        )}
      </div>

      <div className="custom-file-input-wrapper">
        <label className="custom-file-upload-btn">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          {uploading ? 'Uploading...' : 'Upload Photo'}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </label>
      </div>

      {uploading && <p className="avatar-upload-status">Processing file upload...</p>}
      {error && <p className="error-text">{error}</p>}
    </div>
  )
}
