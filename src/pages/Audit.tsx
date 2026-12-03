import { Activity, Check, Clock3, FileClock, ShieldCheck, X } from 'lucide-react';
import { dateTime } from '../lib/format';
import type { AuditEntry } from '../types';
import PageHeading from '../components/ui/PageHeading';

export default function Audit({ audit }: { audit: AuditEntry[] }) {
  return <><PageHeading eyebrow="GOVERNANÇA · RASTREABILIDADE" title="Auditoria" description="Acompanhe as ações realizadas durante esta sessão." action={<span className="secure-label"><ShieldCheck size={14}/> LOG LOCAL DA SESSÃO</span>}/><section className="surface-card audit-card"><div className="table-toolbar"><div><strong>Registro de atividades</strong><span>{audit.length} eventos registrados</span></div><span className="subtle-label">ORDEM CRONOLÓGICA</span></div>{audit.length ? <div className="timeline">{audit.map(item => <div className="timeline-item" key={item.id}><div className={`timeline-dot ${item.status}`}>{item.status === 'success' ? <Check size={13}/> : item.status === 'blocked' ? <X size={13}/> : item.status === 'pending' ? <Clock3 size={13}/> : <Activity size={13}/>}</div><div className="timeline-content"><div className="timeline-head"><strong>{item.action}</strong><span>{dateTime(item.timestamp)}</span></div><p>{item.description}</p><small>Por {item.actor}</small>{item.sql && <pre>{item.sql}</pre>}</div></div>)}</div> : <div className="empty-state"><div className="empty-icon"><FileClock size={20}/></div><strong>Nenhuma atividade registrada</strong><p>As perguntas, validações, aprovações e execuções aparecerão aqui.</p></div>}</section></>;
}
