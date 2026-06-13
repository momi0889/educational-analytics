'use client';
import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/layout/Header';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Modal from '@/components/ui/Modal';
import { messagesAPI, studentsAPI } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';
import { MessageSquare, Send, Users, AlertCircle, CheckCircle, Plus, Mail } from 'lucide-react';
import clsx from 'clsx';

interface Msg { _id: string; fromName: string; fromRole: string; subject: string; body: string; type: string; isRead: boolean; createdAt: string; }
interface InboxEntry { student: { _id: string; firstName: string; lastName: string; studentId: string; group: string; status: string; }; lastMessage: Msg | null; unreadCount: number; }
interface Student { _id: string; firstName: string; lastName: string; group: string; }

const typeColors: Record<string, string> = {
  lesson_alert: 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400',
  reminder: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400',
  performance_feedback: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400',
  general: 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400',
  bulk: 'bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400',
};

const statusColors: Record<string, string> = {
  risk: 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400',
  needs_attention: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400',
  declined: 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400',
  improved: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400',
  stable: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400',
};

const MSG_TYPES = ['general', 'reminder', 'lesson_alert', 'performance_feedback'];

export default function MessagesPage() {
  const { t } = useLanguage();
  const [inbox, setInbox] = useState<InboxEntry[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selected, setSelected] = useState<InboxEntry | null>(null);
  const [thread, setThread] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);
  const [threadLoading, setThreadLoading] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [bulkSuccess, setBulkSuccess] = useState('');
  const [search, setSearch] = useState('');

  const [form, setForm] = useState({ toStudent: '', type: 'general', subject: '', body: '' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [inboxRes, studentsRes] = await Promise.all([
        messagesAPI.getInbox(),
        studentsAPI.getAll({ limit: 200 })
      ]);
      setInbox(inboxRes.data.data);
      setStudents(studentsRes.data.data);
    } catch { /* noop */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const loadThread = async (studentId: string) => {
    setThreadLoading(true);
    try {
      const res = await messagesAPI.getByStudent(studentId);
      setThread(res.data.data);
    } catch { /* noop */ }
    finally { setThreadLoading(false); }
  };

  const handleSelect = (entry: InboxEntry) => {
    setSelected(entry);
    loadThread(entry.student._id);
  };

  const handleSend = async () => {
    if (!form.toStudent || !form.subject || !form.body) { setSuccessMsg('Please fill all fields.'); return; }
    setSaving(true);
    try {
      await messagesAPI.send(form);
      setShowCompose(false);
      setForm({ toStudent: '', type: 'general', subject: '', body: '' });
      setSuccessMsg('Message sent successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
      load();
      if (selected && selected.student._id === form.toStudent) loadThread(form.toStudent);
    } catch { /* noop */ }
    finally { setSaving(false); }
  };

  const handleBulkMessage = async () => {
    const subject = 'Important: Academic Support Required';
    const body = 'Dear Student,\n\nWe have reviewed your academic progress and want to inform you that additional support is available. Please contact your teacher or check your scheduled extra lessons.\n\nBest regards,\nAcademic Support Team';
    try {
      const res = await messagesAPI.bulkSend({ subject, body, type: 'reminder' });
      setBulkSuccess(res.data.message);
      setTimeout(() => setBulkSuccess(''), 4000);
      load();
    } catch { /* noop */ }
  };

  const filteredInbox = inbox.filter(e =>
    `${e.student.firstName} ${e.student.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    e.student.studentId.toLowerCase().includes(search.toLowerCase())
  );

  const totalUnread = inbox.reduce((sum, e) => sum + e.unreadCount, 0);

  return (
    <>
      <Header title={t('messages.title')} subtitle={t('messages.subtitle')} />
      <main className="pt-16 px-6 pb-8">
        <div className="mt-6 space-y-4">
          {(successMsg || bulkSuccess) && (
            <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 rounded-xl px-4 py-3 text-sm">
              <CheckCircle className="w-4 h-4" /> {successMsg || bulkSuccess}
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="page-title">{t('messages.title')}</h2>
              {totalUnread > 0 && <span className="px-2.5 py-0.5 bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 text-sm font-bold rounded-full">{totalUnread} unread</span>}
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary text-sm" onClick={handleBulkMessage}>
                <Users className="w-4 h-4" /> {t('messages.bulkMessage')}
              </button>
              <button className="btn-primary text-sm" onClick={() => setShowCompose(true)}>
                <Plus className="w-4 h-4" /> {t('messages.compose')}
              </button>
            </div>
          </div>

          {loading ? <LoadingSpinner /> : (
            <div className="grid grid-cols-12 gap-4 h-[calc(100vh-220px)]">
              {/* Inbox list */}
              <div className="col-span-4 card overflow-hidden flex flex-col">
                <div className="p-3 border-b border-gray-50 dark:border-slate-700">
                  <input className="input text-sm" placeholder={`${t('common.search')} students...`} value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div className="flex-1 overflow-y-auto divide-y divide-gray-50 dark:divide-slate-700/50">
                  {filteredInbox.length === 0 ? (
                    <div className="py-10 text-center text-gray-400 text-sm"><MessageSquare className="w-8 h-8 mx-auto mb-2 text-gray-200 dark:text-slate-700" />{t('messages.noMessages')}</div>
                  ) : filteredInbox.map(entry => (
                    <button key={entry.student._id} onClick={() => handleSelect(entry)}
                      className={clsx('w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors flex items-center gap-3',
                        selected?.student._id === entry.student._id && 'bg-indigo-50 dark:bg-indigo-950/20 border-r-2 border-indigo-500'
                      )}>
                      <div className={clsx('w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center font-bold text-sm',
                        statusColors[entry.student.status] || statusColors.stable
                      )}>
                        {entry.student.firstName.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">{entry.student.firstName} {entry.student.lastName}</p>
                          {entry.unreadCount > 0 && <span className="w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center flex-shrink-0">{entry.unreadCount}</span>}
                        </div>
                        <p className="text-xs text-gray-400 dark:text-slate-500">{entry.student.group}</p>
                        {entry.lastMessage && <p className="text-xs text-gray-400 dark:text-slate-500 truncate mt-0.5">{entry.lastMessage.subject}</p>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Thread view */}
              <div className="col-span-8 card overflow-hidden flex flex-col">
                {!selected ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-gray-300 dark:text-slate-700">
                    <MessageSquare className="w-16 h-16 mb-3" />
                    <p className="text-sm">{t('messages.selectStudent')}</p>
                  </div>
                ) : (
                  <>
                    {/* Thread header */}
                    <div className="px-5 py-4 border-b border-gray-50 dark:border-slate-700 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center font-bold', statusColors[selected.student.status] || statusColors.stable)}>
                          {selected.student.firstName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-slate-100">{selected.student.firstName} {selected.student.lastName}</p>
                          <p className="text-xs text-gray-400 dark:text-slate-500">{selected.student.studentId} · {selected.student.group}</p>
                        </div>
                      </div>
                      <button onClick={() => { setForm(f => ({ ...f, toStudent: selected.student._id })); setShowCompose(true); }}
                        className="btn-primary text-sm">
                        <Mail className="w-4 h-4" /> Reply
                      </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-4">
                      {threadLoading ? <LoadingSpinner /> : thread.length === 0 ? (
                        <div className="text-center py-10 text-gray-300 dark:text-slate-700 text-sm">{t('messages.noMessages')}</div>
                      ) : thread.map(msg => (
                        <div key={msg._id} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-gray-700 dark:text-slate-300">{msg.fromName}</span>
                              <span className={clsx('px-1.5 py-0.5 text-[10px] font-semibold rounded capitalize', typeColors[msg.type] || typeColors.general)}>{msg.type.replace('_', ' ')}</span>
                            </div>
                            <span className="text-xs text-gray-300 dark:text-slate-600">{new Date(msg.createdAt).toLocaleString()}</span>
                          </div>
                          <div className="bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-700 rounded-xl px-4 py-3">
                            <p className="text-sm font-semibold text-gray-800 dark:text-slate-200 mb-1">{msg.subject}</p>
                            <p className="text-sm text-gray-600 dark:text-slate-400 whitespace-pre-line leading-relaxed">{msg.body}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Compose Modal */}
      <Modal isOpen={showCompose} onClose={() => setShowCompose(false)} title={t('messages.compose')} size="lg">
        <div className="space-y-4">
          <div>
            <label className="label">{t('messages.to')}</label>
            <select className="input" value={form.toStudent} onChange={e => setForm(f => ({ ...f, toStudent: e.target.value }))}>
              <option value="">{t('messages.selectStudent')}...</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName} — {s.group}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">{t('messages.type')}</label>
              <select className="input capitalize" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {MSG_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t('messages.subject')}</label>
              <input className="input" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} placeholder="Message subject..." />
            </div>
          </div>
          <div>
            <label className="label">{t('messages.body')}</label>
            <textarea className="input min-h-[120px] resize-none" value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} placeholder={t('messages.messagePlaceholder')} />
          </div>
          {successMsg && <div className="flex items-center gap-2 text-rose-600 text-sm"><AlertCircle className="w-4 h-4" />{successMsg}</div>}
          <div className="flex justify-end gap-2">
            <button className="btn-secondary" onClick={() => setShowCompose(false)}>{t('common.cancel')}</button>
            <button className="btn-primary" onClick={handleSend} disabled={saving}>
              <Send className="w-4 h-4" /> {saving ? 'Sending...' : t('messages.send')}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
