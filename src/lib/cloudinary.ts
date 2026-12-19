const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? '';
const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? '';

export const isCloudinaryConfigured = Boolean(cloudName && uploadPreset);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // Cloudinary free plan allows up to 10 MB images

/**
 * Uploads an image selected from the admin's device to Cloudinary using an
 * unsigned upload preset and returns its public https URL.
 */
export async function uploadImageToCloudinary(file: File): Promise<string> {
    if (!cloudName || !uploadPreset) {
        throw new Error(
            'Image uploads are not configured. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env.local and restart the dev server.',
        );
    }
    if (!file.type.startsWith('image/')) {
        throw new Error('Please choose an image file (JPG, PNG, WebP, GIF, SVG…).');
    }
    if (file.size > MAX_FILE_BYTES) {
        throw new Error('That image is larger than 10 MB. Please choose a smaller file.');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    let response: Response;
    try {
        response = await fetch(
            `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
            { method: 'POST', body: formData },
        );
    } catch {
        throw new Error('Could not reach Cloudinary. Check your internet connection and try again.');
    }

    const data = (await response.json().catch(() => null)) as
        | { secure_url?: string; url?: string; error?: { message?: string } }
        | null;

    if (!response.ok) {
        const detail = data?.error?.message;
        throw new Error(
            detail
                ? `Cloudinary upload failed: ${detail}`
                : `Cloudinary upload failed (HTTP ${response.status}). Check your cloud name and upload preset.`,
        );
    }

    const url = data?.secure_url ?? data?.url;
    if (!url) {
        throw new Error('Cloudinary did not return an image URL.');
    }
    return url;
}
