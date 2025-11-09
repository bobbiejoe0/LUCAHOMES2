import { put, del } from '@vercel/blob'

const BLOB_TOKEN = import.meta.env.BLOB_READ_WRITE_TOKEN || 'vercel_blob_rw_ZQW428bG1mVrtyF9_mmprxxdnurUMucN2WDQgOu6gf6mPnJ'

export const uploadImage = async (file: File, filename: string): Promise<string> => {
  try {
    const blob = await put(filename, file, {
      access: 'public',
      token: BLOB_TOKEN,
    })
    return blob.url
  } catch (error) {
    console.error('Error uploading image:', error)
    throw new Error('Failed to upload image')
  }
}

export const deleteImage = async (url: string): Promise<void> => {
  // Only attempt remote deletion for Vercel Blob-managed URLs
  const isVercelBlobUrl = (u: string): boolean => {
    try {
      const parsed = new URL(u)
      return parsed.hostname.endsWith('vercel-storage.com')
    } catch {
      return false
    }
  }

  if (!isVercelBlobUrl(url)) {
    // Skip deletion for external images (e.g., Cloudinary/Unsplash). UI will remove the reference.
    console.warn('Skipping remote delete: non-Vercel Blob URL', url)
    return
  }

  try {
    await del(url, { token: BLOB_TOKEN })
  } catch (error) {
    console.error('Error deleting image:', error)
    throw new Error('Failed to delete image')
  }
}

export const uploadMultipleImages = async (files: File[]): Promise<string[]> => {
  const uploadPromises = files.map((file, index) => {
    const filename = `property-${Date.now()}-${index}-${file.name}`
    return uploadImage(file, filename)
  })
  
  return Promise.all(uploadPromises)
}

// Generic file upload helper (for videos or other assets)
export const uploadFile = async (file: File, filename: string): Promise<string> => {
  try {
    const blob = await put(filename, file, {
      access: 'public',
      token: BLOB_TOKEN,
    })
    return blob.url
  } catch (error) {
    console.error('Error uploading file:', error)
    throw new Error('Failed to upload file')
  }
}