'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/hooks/useAuth';
import { Globe, Bell, User, Settings, Sliders, Sun, Moon, Check, Save } from 'lucide-react';
import clsx from 'clsx';

type Tab = 'language' | 'notifications' | 'account' | 'system' | 'preferences';

interface NotifSettings { enabled: boolean; sound: boolean; email: boolean; riskAlerts: boolean; lessonReminders: boolean; }
interface PrefSettings { riskThreshold: number; attentionThreshold: number; defaultSort: string; }

const DEFAULT_NOTIF: NotifSettings = { enabled: true, sound: true, email: false, riskAlerts: true, lessonReminders: true };
const DEFAULT_PREFS: PrefSettings = { riskThreshold: 45, attentionThreshold: 60, defaultSort: 'performance' };

const Toggle = ({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) => (
  <div className="flex items-center justify-between py-3">
    <div>
      <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{label}</p>
      {desc && <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{desc}</p>}
    </div>
    <button onClick={() => onChange(!checked)}
      className={clsx('relative inline-flex w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none', checked ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-slate-600')}>
      <span className={clsx('inline-block w-5 h-5 rounded-full bg-white shadow transform transition-transform duration-200 mt-0.5', checked ? 'translate-x-5' : 'translate-x-0.5')} />
    </button>
  </div>
);

export default function SettingsPage() {
  const { t, language, setLanguage } = useLanguage();
  const { isDark, toggle: toggleTheme } = useTheme();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('language');
  const [notifSettings, setNotifSettings] = useState<NotifSettings>(DEFAULT_NOTIF);
  const [prefs, setPrefs] = useState<PrefSettings>(DEFAULT_PREFS);
  const [savedMsg, setSavedMsg] = useState('');
  const [refreshInterval, setRefreshInterval] = useState('15');
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    try {
      const n = localStorage.getItem('notif_settings');
      const p = localStorage.getItem('pref_settings');
      const r = localStorage.getItem('refresh_interval');
      if (n) setNotifSettings(JSON.parse(n));
      if (p) setPrefs(JSON.parse(p));
      if (r) setRefreshInterval(r);
    } catch { /* noop */ }
  }, []);

  const saveNotifSettings = (s: NotifSettings) => {
    setNotifSettings(s);
    localStorage.setItem('notif_settings', JSON.stringify(s));
  };

  const savePrefs = () => {
    localStorage.setItem('pref_settings', JSON.stringify(prefs));
    localStorage.setItem('refresh_interval', refreshInterval);
    setSavedMsg(t('settings.saved'));
    setTimeout(() => setSavedMsg(''), 2000);
  };

  const handlePwChange = () => {
    if (!pwForm.current || !pwForm.newPw) { setPwMsg('Please fill all fields.'); return; }
    if (pwForm.newPw !== pwForm.confirm) { setPwMsg('Passwords do not match.'); return; }
    setPwMsg('Password updated successfully (demo mode).');
    setPwForm({ current: '', newPw: '', confirm: '' });
    setTimeout(() => setPwMsg(''), 3000);
  };

  const TABS: { key: Tab; icon: React.ElementType; label: string }[] = [
    { key: 'language', icon: Globe, label: t('settings.language') },
    { key: 'notifications', icon: Bell, label: t('settings.notifications') },
    { key: 'account', icon: User, label: t('settings.account') },
    { key: 'system', icon: Settings, label: t('settings.system') },
    { key: 'preferences', icon: Sliders, label: t('settings.preferences') },
  ];

  const LANGS = [
    { code: 'en' as const, label: 'English', flag: '🇬🇧', native: 'English' },
    { code: 'uz' as const, label: 'Uzbek', flag: '🇺🇿', native: "O'zbek" },
    { code: 'ru' as const, label: 'Russian', flag: '🇷🇺', native: 'Русский' },
  ];

  return (
    <>
      <Header title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <main className="pt-16 px-6 pb-8">
        <div className="mt-6 max-w-4xl">
          <div className="grid grid-cols-12 gap-6">
            {/* Sidebar tabs */}
            <div className="col-span-3">
              <div className="card p-2 space-y-0.5">
                {TABS.map(({ key, icon: Icon, label }) => (
                  <button key={key} onClick={() => setActiveTab(key)}
                    className={clsx('w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left',
                      activeTab === key ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                    )}>
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="col-span-9">
              <div className="card p-6">

                {/* Language */}
                {activeTab === 'language' && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="section-title">{t('settings.languageTitle')}</h2>
                      <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{t('settings.languageSubtitle')}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      {LANGS.map(l => (
                        <button key={l.code} onClick={() => setLanguage(l.code)}
                          className={clsx('relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all hover:shadow-card-lg',
                            language === l.code ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/20' : 'border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800'
                          )}>
                          {language === l.code && (
                            <div className="absolute top-2 right-2 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
                              <Check className="w-3 h-3 text-white" />
                            </div>
                          )}
                          <span className="text-4xl">{l.flag}</span>
                          <div className="text-center">
                            <p className={clsx('font-bold text-sm', language === l.code ? 'text-indigo-700 dark:text-indigo-400' : 'text-gray-800 dark:text-slate-200')}>{l.native}</p>
                            <p className="text-xs text-gray-400 dark:text-slate-500">{l.label}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900 rounded-xl p-4">
                      <p className="text-sm text-blue-700 dark:text-blue-400">
                        🌐 Language changes apply instantly. All UI text will be translated to your selected language.
                      </p>
                    </div>
                  </div>
                )}

                {/* Notifications */}
                {activeTab === 'notifications' && (
                  <div className="space-y-4">
                    <h2 className="section-title">{t('settings.notificationsTitle')}</h2>
                    <div className="divide-y divide-gray-50 dark:divide-slate-700/50">
                      <Toggle checked={notifSettings.enabled} onChange={v => saveNotifSettings({ ...notifSettings, enabled: v })} label={t('settings.enableNotifications')} desc={t('settings.enableNotificationsDesc')} />
                      <Toggle checked={notifSettings.sound} onChange={v => saveNotifSettings({ ...notifSettings, sound: v })} label={t('settings.soundAlerts')} desc={t('settings.soundAlertsDesc')} />
                      <Toggle checked={notifSettings.email} onChange={v => saveNotifSettings({ ...notifSettings, email: v })} label={t('settings.emailNotifications')} desc={t('settings.emailNotificationsDesc')} />
                      <Toggle checked={notifSettings.riskAlerts} onChange={v => saveNotifSettings({ ...notifSettings, riskAlerts: v })} label={t('settings.riskAlerts')} desc={t('settings.riskAlertsDesc')} />
                      <Toggle checked={notifSettings.lessonReminders} onChange={v => saveNotifSettings({ ...notifSettings, lessonReminders: v })} label={t('settings.lessonReminders')} desc={t('settings.lessonRemindersDesc')} />
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900 rounded-xl p-3 text-sm text-amber-700 dark:text-amber-400">
                      Settings are saved automatically on toggle. Notification polling runs every 15 seconds.
                    </div>
                  </div>
                )}

                {/* Account */}
                {activeTab === 'account' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="section-title">{t('settings.accountTitle')}</h2>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-slate-800/60 rounded-2xl">
                      <div className={clsx('w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white', user?.role === 'admin' ? 'bg-rose-500' : 'bg-indigo-600')}>
                        {user?.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="text-lg font-bold text-gray-900 dark:text-slate-100">{user?.name}</p>
                        <p className="text-sm text-gray-500 dark:text-slate-400">{user?.email}</p>
                        <span className={clsx('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold mt-1 capitalize',
                          user?.role === 'admin' ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400' : 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                        )}>
                          {user?.role}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 dark:border-slate-700 pt-5">
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200 mb-4">{t('settings.changePassword')}</h3>
                      <div className="space-y-3">
                        <div>
                          <label className="label">{t('settings.currentPassword')}</label>
                          <input type="password" className="input max-w-sm" value={pwForm.current} onChange={e => setPwForm(f => ({ ...f, current: e.target.value }))} placeholder="••••••••" />
                        </div>
                        <div>
                          <label className="label">{t('settings.newPassword')}</label>
                          <input type="password" className="input max-w-sm" value={pwForm.newPw} onChange={e => setPwForm(f => ({ ...f, newPw: e.target.value }))} placeholder="••••••••" />
                        </div>
                        <div>
                          <label className="label">{t('settings.confirmPassword')}</label>
                          <input type="password" className="input max-w-sm" value={pwForm.confirm} onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))} placeholder="••••••••" />
                        </div>
                        {pwMsg && <p className={clsx('text-sm', pwMsg.includes('success') ? 'text-emerald-600' : 'text-rose-600')}>{pwMsg}</p>}
                        <button className="btn-primary" onClick={handlePwChange}>{t('settings.updatePassword')}</button>
                      </div>
                    </div>
                  </div>
                )}

                {/* System */}
                {activeTab === 'system' && (
                  <div className="space-y-6">
                    <h2 className="section-title">{t('settings.systemTitle')}</h2>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-3">{t('settings.theme')}</h3>
                      <div className="grid grid-cols-2 gap-3 max-w-sm">
                        <button onClick={() => isDark && toggleTheme()}
                          className={clsx('flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                            !isDark ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/20' : 'border-gray-100 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800'
                          )}>
                          <Sun className={clsx('w-6 h-6', !isDark ? 'text-indigo-600' : 'text-gray-400')} />
                          <span className="text-sm font-medium text-gray-700 dark:text-slate-300">{t('settings.lightMode')}</span>
                          {!isDark && <Check className="w-4 h-4 text-indigo-600" />}
                        </button>
                        <button onClick={() => !isDark && toggleTheme()}
                          className={clsx('flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                            isDark ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/20' : 'border-gray-100 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800'
                          )}>
                          <Moon className={clsx('w-6 h-6', isDark ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400')} />
                          <span className="text-sm font-medium text-gray-700 dark:text-slate-300">{t('settings.darkMode')}</span>
                          {isDark && <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
                        </button>
                      </div>
                    </div>
                    <div className="border-t border-gray-100 dark:border-slate-700 pt-5">
                      <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-3">{t('settings.timezone')}</h3>
                      <div className="bg-gray-50 dark:bg-slate-800 rounded-xl px-4 py-3 text-sm text-gray-600 dark:text-slate-400 max-w-sm">
                        🕐 {Intl.DateTimeFormat().resolvedOptions().timeZone} · {new Date().toLocaleTimeString()}
                      </div>
                    </div>
                    <div className="border-t border-gray-100 dark:border-slate-700 pt-5">
                      <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-3">{t('settings.refreshInterval')}</h3>
                      <p className="text-xs text-gray-400 dark:text-slate-500 mb-2">{t('settings.refreshIntervalDesc')}</p>
                      <div className="flex gap-2">
                        {[['10', t('settings.seconds10')], ['30', t('settings.seconds30')], ['60', t('settings.minute1')]].map(([val, label]) => (
                          <button key={val} onClick={() => setRefreshInterval(val)}
                            className={clsx('px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all',
                              refreshInterval === val ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400' : 'border-gray-100 dark:border-slate-700 text-gray-500 dark:text-slate-400'
                            )}>
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Preferences */}
                {activeTab === 'preferences' && (
                  <div className="space-y-6">
                    <h2 className="section-title">{t('settings.prefsTitle')}</h2>
                    <div>
                      <label className="label">{t('settings.riskThreshold')}</label>
                      <p className="text-xs text-gray-400 dark:text-slate-500 mb-2">{t('settings.riskThresholdDesc')}</p>
                      <div className="flex items-center gap-3">
                        <input type="range" min="30" max="65" value={prefs.riskThreshold}
                          onChange={e => setPrefs(p => ({ ...p, riskThreshold: +e.target.value }))}
                          className="flex-1 accent-indigo-600" />
                        <span className="w-12 text-center font-bold text-rose-600 text-sm bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-lg py-1">{prefs.riskThreshold}</span>
                      </div>
                    </div>
                    <div>
                      <label className="label">{t('settings.attentionThreshold')}</label>
                      <p className="text-xs text-gray-400 dark:text-slate-500 mb-2">{t('settings.attentionThresholdDesc')}</p>
                      <div className="flex items-center gap-3">
                        <input type="range" min={prefs.riskThreshold + 5} max="80" value={prefs.attentionThreshold}
                          onChange={e => setPrefs(p => ({ ...p, attentionThreshold: +e.target.value }))}
                          className="flex-1 accent-indigo-600" />
                        <span className="w-12 text-center font-bold text-amber-600 text-sm bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg py-1">{prefs.attentionThreshold}</span>
                      </div>
                    </div>
                    <div>
                      <label className="label">{t('settings.defaultSort')}</label>
                      <div className="flex gap-2 flex-wrap mt-1">
                        {[
                          { key: 'performance', label: t('settings.sortByPerformance') },
                          { key: 'name', label: t('settings.sortByName') },
                          { key: 'risk', label: t('settings.sortByRisk') },
                        ].map(({ key, label }) => (
                          <button key={key} onClick={() => setPrefs(p => ({ ...p, defaultSort: key }))}
                            className={clsx('px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all',
                              prefs.defaultSort === key ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400' : 'border-gray-100 dark:border-slate-700 text-gray-500 dark:text-slate-400'
                            )}>
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                      <button className="btn-primary" onClick={savePrefs}>
                        <Save className="w-4 h-4" /> {t('settings.savePreferences')}
                      </button>
                      {savedMsg && <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1"><Check className="w-4 h-4" />{savedMsg}</span>}
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
