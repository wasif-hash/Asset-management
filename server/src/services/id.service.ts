import { Counter } from '../models/Counter.model';

export async function generateSequentialId(key: string, prefix: string): Promise<string> {
  const counter = await Counter.findOneAndUpdate(
    { key },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  );
  const padded = String(counter.seq).padStart(6, '0');
  return `${prefix}-${padded}`;
}
