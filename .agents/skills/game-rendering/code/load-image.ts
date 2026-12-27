import { Asset } from 'expo-asset';

/** expo-gl decodes the file natively when it gets a local address. */
export async function loadImage(source: number): Promise<unknown> {
  const asset = await Asset.fromModule(source).downloadAsync();
  if (!asset.localUri) throw Error(`Imagem indisponível: ${asset.name}`);
  const { localUri, width, height } = asset;
  return { localUri, width, height };
}
