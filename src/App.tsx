import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, FileClock,
  LayoutDashboard, LogOut, Menu, Moon, MoreHorizontal, PanelLeftClose,
  ShieldCheck, Sparkles, Sun, Table2, Users, WandSparkles, X, Zap
} from 'lucide-react';
import { generateProposal } from './services/ai';
import { getDatabase, runReadQuery } from './lib/database';
import { validateSql, withResultLimit } from './lib/sqlSecurity';
import type { AuditEntry, PageKey, QueryProposal, QueryRecord, Role, User } from './types';
import DemoLogin from './pages/DemoLogin';
import Overview from './pages/Overview';
import Assistant from './pages/Assistant';
import Queries from './pages/Queries';
import Permissions from './pages/Permissions';
import Audit from './pages/Audit';
import Placeholder from './pages/Placeholder';

const adminUser: User = { name: 'Mariana Costa', role: 'admin', email: 'mariana.costa@empresa.demo' };
const analystUser: User = { name: 'Rafael Lima', role: 'analyst', email: 'rafael.lima@empresa.demo' };
const nav: { key: PageKey; label: string; icon: typeof LayoutDashboard; group: string }[] = [
  { key: 'overview', label: 'Visão geral', icon: LayoutDashboard, group: 'WORKSPACE' },
  { key: 'assistant', label: 'Assistente IA', icon: Sparkles, group: 'WORKSPACE' },
  { key: 'queries', label: 'Consultas', icon: Table2, group: 'WORKSPACE' },
  { key: 'automations', label: 'Automações', icon: Zap, group: 'BUILD' },
  { key: 'builder', label: 'Construtor de telas', icon: WandSparkles, group: 'BUILD' },
  { key: 'permissions', label: 'Permissões', icon: ShieldCheck, group: 'GOVERNANÇA' },
  { key: 'audit', label: 'Auditoria', icon: FileClock, group: 'GOVERNANÇA' }
];

export default function App() {
  const [user, setUser] = useState<User>(adminUser);
  const [loggedIn, setLoggedIn] = useState(false);
  const [page, setPage] = useState<PageKey>('overview');
  const [dark, setDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [question, setQuestion] = useState('');
  const [clarification, setClarification] = useState('');
  const [proposal, setProposal] = useState<QueryProposal | null>(null);
  const [sql, setSql] = useState('');
  const [validation, setValidation] = useState<ReturnType<typeof validateSql> | null>(null);
  const [approved, setApproved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ columns: string[]; values: unknown[][]; durationMs: number } | null>(null);
  const [history, setHistory] = useState<QueryRecord[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [search, setSearch] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  useEffect(() => { if (toast) { const timer = window.setTimeout(() => setToast(''), 3200); return () => window.clearTimeout(timer); } }, [toast]);
  const changeRole = (role: Role) => { setUser(role === 'admin' ? adminUser : analystUser); setApproved(false); setValidation(sql.trim() ? validateSql(sql, role) : null); setResult(null); if (role === 'analyst' && (page === 'permissions' || page === 'audit')) setPage('overview'); };
  const logout = () => { setLoggedIn(false); setShowProfile(false); setPage('overview'); setQuestion(''); setClarification(''); setProposal(null); setSql(''); setValidation(null); setApproved(false); setResult(null); setError(''); setLoading(false); setHistory([]); setAudit([]); };
  const addAudit = (action: string, description: string, status: AuditEntry['status'], extras: Partial<AuditEntry> = {}) => {
    setAudit(old => [{ id: crypto.randomUUID(), action, description, actor: user.name, timestamp: new Date().toISOString(), status, ...extras }, ...old]);
  };
  const startQuestion = async (value = question, extra = '') => {
    if (!value.trim()) return;
    setQuestion(value); setError(''); setProposal(null); setResult(null); setValidation(null); setApproved(false); setClarification(''); setLoading(true); setPage('assistant');
    addAudit('Pergunta recebida', value.trim(), 'info', { question: value.trim() });
    try {
      const next = await generateProposal(value.trim(), extra, user.role);
      setProposal(next); setSql(next.sql); setValidation(next.sql ? validateSql(next.sql, user.role) : null);
      addAudit('Proposta gerada', next.clarificationNeeded ? 'A IA solicitou esclarecimento.' : 'A IA preparou uma consulta para revisão.', 'pending', { question: value.trim(), sql: next.sql });
      if (next.clarificationNeeded) setToast('Precisamos de um detalhe para continuar.');
    } catch (err) { const message = err instanceof Error ? err.message : 'Falha inesperada ao chamar a IA.'; setError(message); addAudit('Falha na geração', message, 'blocked', { question: value.trim() }); }
    finally { setLoading(false); }
  };
  const revalidate = (nextSql: string) => { setSql(nextSql); setApproved(false); setResult(null); setValidation(nextSql.trim() ? validateSql(nextSql, user.role) : null); };
  const approve = () => {
    const checked = validateSql(sql, user.role); setValidation(checked);
    if (!checked.valid) { setToast('A consulta possui bloqueios e não pode ser aprovada.'); addAudit('Validação bloqueada', checked.errors.join(' '), 'blocked', { sql }); return; }
    setApproved(true); addAudit('Consulta aprovada', 'A pessoa usuária aprovou explicitamente o SQL revisado.', 'success', { sql }); setToast('Consulta aprovada. A execução está liberada.');
  };
  const execute = async () => {
    if (!approved) return;
    const checked = validateSql(sql, user.role); setValidation(checked);
    if (!checked.valid) { setApproved(false); setToast('A consulta mudou ou não passou pela validação.'); return; }
    setExecuting(true); addAudit('Execução iniciada', 'Consulta enviada ao SQLite local no navegador.', 'info', { sql });
    try {
      const db = await getDatabase(); const output = runReadQuery(db, withResultLimit(sql));
      setResult(output); const record: QueryRecord = { id: crypto.randomUUID(), question, sql, createdAt: new Date().toISOString(), status: 'executed', rows: output.rowCount, durationMs: output.durationMs, explanation: proposal?.explanation || '' };
      setHistory(old => [record, ...old]); setApproved(false); addAudit('Consulta executada', `${output.rowCount} registro(s) retornado(s) em ${output.durationMs} ms.`, 'success', { sql, question }); setToast(`${output.rowCount} registro(s) retornado(s).`);
    } catch (err) { const message = err instanceof Error ? err.message : 'Erro ao executar SQL.'; setError(`O SQLite não conseguiu executar a consulta: ${message}`); addAudit('Falha na execução', message, 'blocked', { sql, question }); }
    finally { setExecuting(false); setApproved(false); }
  };
  const cancelProposal = () => { addAudit('Consulta descartada', 'A pessoa usuária descartou a proposta sem executar.', 'info', { sql, question }); setProposal(null); setSql(''); setValidation(null); setApproved(false); setResult(null); setToast('Consulta descartada. Nada foi executado.'); };
  const askClarification = () => { if (!clarification.trim()) return; startQuestion(question, clarification); };
  const openRecord = (record: QueryRecord) => { setQuestion(record.question); setSql(record.sql); setProposal({ interpretation: record.explanation, clarificationNeeded: false, clarificationQuestion: null, tables: [], fields: [], filters: [], orderBy: [], sql: record.sql, explanation: record.explanation }); setValidation(validateSql(record.sql, user.role)); setApproved(false); setResult(null); setPage('assistant'); };
  const filteredHistory = history.filter(item => `${item.question} ${item.sql}`.toLowerCase().includes(search.toLowerCase()));
  const pageTitle = nav.find(item => item.key === page)?.label || 'Visão geral';
  const userInitials = user.name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase();

  if (!loggedIn) return <DemoLogin onLogin={role => { changeRole(role); setLoggedIn(true); }}/>;

  return <div className="app-shell" data-theme={dark ? 'dark' : 'light'}>
    <AnimatePresence>{mobileMenu && <motion.div className="mobile-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileMenu(false)} />}</AnimatePresence>
    <aside className={`sidebar ${sidebarOpen ? '' : 'sidebar-collapsed'} ${mobileMenu ? 'sidebar-mobile-open' : ''}`}>
      <div className="brand-row"><div className="brand-mark"><Activity size={19} strokeWidth={2.6}/></div>{sidebarOpen && <div className="brand-name">areco<span>insight</span><small>INTELLIGENCE PLATFORM</small></div>}<button className="icon-button sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} title={sidebarOpen ? 'Recolher menu' : 'Expandir menu'} aria-label={sidebarOpen ? 'Recolher menu' : 'Expandir menu'}><PanelLeftClose size={17}/></button></div>
      <div className="workspace-switch"><div className="workspace-avatar">A</div>{sidebarOpen && <><div className="workspace-meta"><strong>Areco Demo</strong><span>Workspace</span></div><ChevronDown size={15} className="muted-icon"/></>}</div>
      <nav className="side-nav">{['WORKSPACE','BUILD','GOVERNANÇA'].map(group => <div className="nav-group" key={group}><div className="nav-group-title">{sidebarOpen ? group : '···'}</div>{nav.filter(item => item.group === group && !(user.role === 'analyst' && (item.key === 'permissions' || item.key === 'audit'))).map(item => { const Icon = item.icon; return <button key={item.key} className={`nav-item ${page === item.key ? 'active' : ''}`} onClick={() => { setPage(item.key); setMobileMenu(false); }} title={item.label}><Icon size={18}/>{sidebarOpen && <span>{item.label}</span>}{sidebarOpen && item.key === 'assistant' && <span className="nav-new">AI</span>}</button>; })}</div>)}</nav>
      <div className="sidebar-bottom"><div className="plan-card">{sidebarOpen && <><div className="plan-card-top"><span className="plan-dot"/> Ambiente de demonstração</div><p>Dados fictícios · SQLite local</p><div className="plan-progress"><span/></div></>}</div><button className="user-card" onClick={() => setShowProfile(!showProfile)} disabled={executing || loading}><div className="avatar">{userInitials}</div>{sidebarOpen && <><div className="user-meta"><strong>{user.name}</strong><span>{user.role === 'admin' ? 'Administrador' : 'Analista restrito'}</span></div><MoreHorizontal size={17}/></>}</button>{showProfile && <div className="profile-popover"><strong>Perfil demonstrativo</strong><button onClick={() => changeRole(user.role === 'admin' ? 'analyst' : 'admin')} disabled={executing || loading}><Users size={15}/> Alternar para {user.role === 'admin' ? 'Analista restrito' : 'Administrador'}</button><button onClick={logout}><LogOut size={15}/> Sair da demonstração</button><button onClick={() => setShowProfile(false)}><X size={15}/> Fechar</button></div>}</div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu-button" onClick={() => setMobileMenu(true)}><Menu size={19}/></button><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14}/><strong>{pageTitle}</strong></div></div><div className="topbar-right"><div className="environment-pill"><span/> DEMO ENVIRONMENT</div><button className="icon-button" onClick={() => setDark(!dark)} title="Alternar tema">{dark ? <Sun size={18}/> : <Moon size={18}/>}</button><button className="icon-button" title="Ajuda" onClick={() => setToast('Dica: descreva o indicador desejado. A IA propõe o SQL; você valida e aprova antes da execução.')}><CircleHelp size={18}/></button><div className="topbar-avatar">{userInitials}</div></div></header>
      <div className="page-scroll"><AnimatePresence mode="wait"><motion.div key={page} className="page-content" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: .18 }}>
        {page === 'overview' && <Overview user={user} history={history} audit={audit} onNavigate={setPage} onAsk={startQuestion}/>}
        {page === 'assistant' && <Assistant question={question} setQuestion={value => { setQuestion(value); if (proposal) { setProposal(null); setSql(''); setValidation(null); setApproved(false); setResult(null); } }} loading={loading} executing={executing} error={error} proposal={proposal} sql={sql} onSqlChange={revalidate} validation={validation} approved={approved} result={result} clarification={clarification} setClarification={setClarification} onAsk={() => startQuestion()} onClarify={askClarification} onApprove={approve} onExecute={execute} onCancel={cancelProposal} onRetry={() => startQuestion()} role={user.role}/>}
        {page === 'queries' && <Queries history={filteredHistory} search={search} setSearch={setSearch} onOpen={openRecord}/>}
        {page === 'automations' && <Placeholder icon={Zap} eyebrow="BUILD · EM DESENVOLVIMENTO" title="Automações inteligentes" description="Imagine fluxos que conectam eventos, regras e tarefas recorrentes. Esta área é demonstrativa e não executa automações neste protótipo." bullets={['Agendamento por horário ou evento','Condições e aprovações humanas','Monitoramento e histórico de execução']}/>}
        {page === 'builder' && <Placeholder icon={WandSparkles} eyebrow="BUILD · EM DESENVOLVIMENTO" title="Construtor de telas" description="Uma experiência visual para adaptar a interface aos processos da sua operação. A construção de telas está fora do escopo deste protótipo." bullets={['Componentes e campos configuráveis','Prévia responsiva','Regras de acesso por perfil']}/>}
        {page === 'permissions' && <Permissions role={user.role} onRoleChange={changeRole}/>}
        {page === 'audit' && <Audit audit={audit}/>}
      </motion.div></AnimatePresence></div>
    </main>
    {toast && <motion.div className="toast" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><CheckCircle2 size={17}/>{toast}</motion.div>}
  </div>;
}


