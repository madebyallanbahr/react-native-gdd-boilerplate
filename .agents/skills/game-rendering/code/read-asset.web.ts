import { Asset } from 'expo-asset';

export async function readAsset(source: number): Promise<Uint8Array> {
  const response = await fetch(Asset.fromModule(source).uri);
  if (!response.ok) throw Error(`Asset indisponível: ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}
