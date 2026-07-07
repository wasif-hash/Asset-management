import { generateSequentialId } from '../../core/services/id.service';

export async function generateAssetId(): Promise<string> {
  return generateSequentialId('asset', 'AST');
}
