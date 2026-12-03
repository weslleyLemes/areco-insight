import type { LucideIcon } from 'lucide-react';
import PageHeading from '../components/ui/PageHeading';

export default function Placeholder({ icon: Icon, eyebrow, title, description, bullets }: { icon: LucideIcon; eyebrow: string; title: string; description: string; bullets: string[] }) {
  return <><PageHeading eyebrow={eyebrow} title={title} description={description}/><section className="placeholder-hero"><div className="placeholder-icon"><Icon size={25}/></div><span className="status-tag status-ai">ROADMAP</span><h2>Uma próxima etapa do Areco Insight.</h2><p>Esta área faz parte da visão de produto, mas não está implementada no escopo atual. Preferimos deixar claro o limite do protótipo a simular uma funcionalidade inexistente.</p><div className="placeholder-features">{bullets.map((item, i) => <div key={item}><span>0{i + 1}</span>{item}</div>)}</div></section></>;
}
