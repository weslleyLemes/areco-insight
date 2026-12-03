import type { LucideIcon } from 'lucide-react';

export default function Metric({ icon: Icon, label, value, detail, tone }: { icon: LucideIcon; label: string; value: string; detail: string; tone: string }) { return <div className="metric-card"><div className={`metric-icon ${tone}`}><Icon size={18}/></div><span className="metric-label">{label}</span><strong>{value}</strong><small>{detail}</small></div>; }

