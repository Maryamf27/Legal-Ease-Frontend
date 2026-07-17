/**
 * Image compression and validation utilities for profile uploads
 */

export interface ImageCompressionOptions {
  maxWidth?: number
  maxHeight?: number
  maxSizeMB?: number
  quality?: number
}

const DEFAULT_OPTIONS: ImageCompressionOptions = {
  maxWidth: 512,
  maxHeight: 512,
  maxSizeMB: 2,
  quality: 0.8,
}

/**
 * Compress an image file and convert to base64 data URL
 * 
 * @param file - The image file to compress
 * @param options - Compression options
 * @returns Promise<string> - Base64 data URL
 */
export async function compressImageToBase64(
  file: File,
  options: ImageCompressionOptions = {}
): Promise<string> {
  const opts = { ...DEFAULT_OPTIONS, ...options }

  return new Promise((resolve, reject) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      reject(new Error('File must be an image'))
      return
    }

    // Validate initial file size
    const maxBytes = (opts.maxSizeMB || 2) * 1024 * 1024
    if (file.size > maxBytes) {
      reject(new Error(`File size exceeds ${opts.maxSizeMB}MB limit`))
      return
    }

    const reader = new FileReader()

    reader.onload = (event) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas')
          let width = img.width
          let height = img.height

          // Calculate new dimensions while maintaining aspect ratio
          const maxW = opts.maxWidth || 512
          const maxH = opts.maxHeight || 512

          if (width > height) {
            if (width > maxW) {
              height *= maxW / width
              width = maxW
            }
          } else {
            if (height > maxH) {
              width *= maxH / height
              height = maxH
            }
          }

          canvas.width = width
          canvas.height = height

          const ctx = canvas.getContext('2d')
          if (!ctx) {
            reject(new Error('Could not get canvas context'))
            return
          }

          ctx.drawImage(img, 0, 0, width, height)

          // Convert to base64 with quality setting
          const quality = opts.quality || 0.8
          const base64 = canvas.toDataURL('image/jpeg', quality)

          // Validate compressed size
          const base64Size = base64.length * 0.75 // approximate bytes
          if (base64Size > maxBytes) {
            reject(new Error(`Compressed image still exceeds ${opts.maxSizeMB}MB limit`))
            return
          }

          resolve(base64)
        } catch (error) {
          reject(error)
        }
      }

      img.onerror = () => {
        reject(new Error('Could not load image'))
      }

      img.src = event.target?.result as string
    }

    reader.onerror = () => {
      reject(new Error('Could not read file'))
    }

    reader.readAsDataURL(file)
  })
}

/**
 * Validate image file before upload
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: 'No file selected' }
  }

  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'File must be an image (JPG, PNG, WebP)' }
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Only JPG, PNG, and WebP images are supported' }
  }

  const maxSize = 5 * 1024 * 1024 // 5MB
  if (file.size > maxSize) {
    return { valid: false, error: 'Image must be smaller than 5MB' }
  }

  return { valid: true }
}
