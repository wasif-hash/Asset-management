import { generateSequentialId } from './id.service';

export async function generateAssetId(): Promise<string> {
  return generateSequentialId('asset', 'AST');
}
