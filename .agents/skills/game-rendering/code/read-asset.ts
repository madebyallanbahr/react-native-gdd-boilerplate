import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';

export async function readAsset(source: number): Promise<Uint8Array> {
  const asset = await Asset.fromModule(source).downloadAsync();
  if (!asset.localUri) throw Error(`Asset indisponível: ${asset.name}`);
  return new File(asset.localUri).bytes();
}
