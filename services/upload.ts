const CLOUD_NAME = 'dxn5owy3q';
const UPLOAD_PRESET = 'easyhome-preset';

export async function uploadImageToCloudinary(uri: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', {
    uri,
    type: 'image/jpeg',
    name: 'photo.jpg',
  } as any);
  formData.append('upload_preset', UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );

  if (!response.ok) {
    throw new Error("Échec de l'upload de l'image");
  }

  const data = await response.json();
  return data.secure_url;
}