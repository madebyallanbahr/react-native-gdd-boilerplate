import { Asset } from 'expo-asset';

export async function loadImage(source: number): Promise<unknown> {
  const image = new Image();
  image.src = Asset.fromModule(source).uri;
  await image.decode();
  return image;
}
