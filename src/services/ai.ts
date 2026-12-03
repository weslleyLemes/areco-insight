import type { QueryProposal } from '../types';
export async function generateProposal(question: string, clarification = '', role: 'admin' | 'analyst' = 'admin'): Promise<QueryProposal> {
  const response = await fetch('/api/generate', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, clarification, role })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Não foi possível gerar a consulta.');
  return data as QueryProposal;
}
