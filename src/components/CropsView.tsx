import { useState, FormEvent } from 'react';
import { Sprout, Plus, Trash2, CheckCircle2, Circle, Calendar } from 'lucide-react';
import { AppLanguage, TranslationStrings } from '../data/i18n';
import { CropRecordItem, CropTaskItem } from '../types';

interface CropsViewProps {
  language: AppLanguage;
  t: TranslationStrings;
  crops: CropRecordItem[];
  tasks: CropTaskItem[];
  onSaveCrop: (crop: CropRecordItem, isEdit: boolean) => Promise<void> | void;
  onDeleteCrop: (id: string) => Promise<void> | void;
  onSaveTask: (task: CropTaskItem) => Promise<void> | void;
  onToggleTask: (task: CropTaskItem) => Promise<void> | void;
  onDeleteTask: (id: string) => Promise<void> | void;
}

export function CropsView({
  language,
  t,
  crops,
  tasks,
  onSaveCrop,
  onDeleteCrop,
  onSaveTask,
  onToggleTask,
  onDeleteTask,
}: CropsViewProps) {
  const [cropName, setCropName] = useState('');
  const [farmName, setFarmName] = useState('');
  const [landArea, setLandArea] = useState('5');
  const [areaUnit, setAreaUnit] = useState<CropRecordItem['areaUnit']>('acre');
  const [status, setStatus] = useState<CropRecordItem['status']>('growing');
  const [plantingDate, setPlantingDate] = useState(new Date().toISOString().slice(0, 10));
  const [expectedHarvestDate, setExpectedHarvestDate] = useState('');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingCrop, setSavingCrop] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Task form
  const [taskCropId, setTaskCropId] = useState('');
  const [taskType, setTaskType] = useState<CropTaskItem['taskType']>('irrigation');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDue, setTaskDue] = useState(new Date().toISOString().slice(0, 10));
  const [taskError, setTaskError] = useState<string | null>(null);
  const [savingTask, setSavingTask] = useState(false);

  const resetForm = () => {
    setCropName('');
    setFarmName('');
    setLandArea('5');
    setAreaUnit('acre');
    setStatus('growing');
    setPlantingDate(new Date().toISOString().slice(0, 10));
    setExpectedHarvestDate('');
    setNotes('');
    setEditingId(null);
    setFormError(null);
  };

  const handleCropSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const areaNum = Number(landArea);
    if (!cropName.trim() || !farmName.trim() || !Number.isFinite(areaNum) || areaNum <= 0 || !plantingDate || !expectedHarvestDate) {
      setFormError(
        language === 'en'
          ? 'Please complete crop name, farm name, area (> 0), planting date, and harvest date.'
          : 'برائے مہربانی فصل کا نام، فارم، رقبہ، بوائی اور کٹائی کی تاریخ درج کریں۔'
      );
      return;
    }
    if (expectedHarvestDate < plantingDate) {
      setFormError(
        language === 'en'
          ? 'Expected harvest date cannot be earlier than the planting date.'
          : 'متوقع کٹائی کی تاریخ بوائی کی تاریخ سے پہلے نہیں ہو سکتی۔'
      );
      return;
    }
    setFormError(null);
    setSavingCrop(true);
    try {
      await onSaveCrop(
        {
          id: editingId || `crop-${Date.now()}`,
          cropName: cropName.trim(),
          farmName: farmName.trim(),
          landArea: areaNum,
          areaUnit,
          plantingDate,
          expectedHarvestDate,
          status,
          notes: notes.trim(),
        },
        Boolean(editingId)
      );
      resetForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save crop record.');
    } finally {
      setSavingCrop(false);
    }
  };

  const startEdit = (c: CropRecordItem) => {
    setEditingId(c.id);
    setCropName(c.cropName);
    setFarmName(c.farmName);
    setLandArea(String(c.landArea));
    setAreaUnit(c.areaUnit);
    setStatus(c.status);
    setPlantingDate(c.plantingDate);
    setExpectedHarvestDate(c.expectedHarvestDate);
    setNotes(c.notes);
    setFormError(null);
  };

  const handleTaskSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const targetCrop = taskCropId || crops[0]?.id;
    if (!targetCrop) {
      setTaskError(language === 'en' ? 'Add a crop before scheduling tasks.' : 'پہلے ایک فصل شامل کریں۔');
      return;
    }
    if (!taskTitle.trim()) {
      setTaskError(language === 'en' ? 'Please enter a task title.' : 'برائے مہربانی کام کی تفصیل لکھیں۔');
      return;
    }
    if (!taskDue) {
      setTaskError(language === 'en' ? 'Please choose a due date.' : 'برائے مہربانی تاریخ منتخب کریں۔');
      return;
    }
    setTaskError(null);
    setSavingTask(true);
    try {
      await onSaveTask({
        id: `task-${Date.now()}`,
        cropId: targetCrop,
        taskType,
        title: taskTitle.trim(),
        dueDate: taskDue,
        notes: '',
        completed: false,
      });
      setTaskTitle('');
    } catch (err) {
      setTaskError(err instanceof Error ? err.message : 'Unable to save reminder.');
    } finally {
      setSavingTask(false);
    }
  };

  const statusLabel = (s: CropRecordItem['status']) => {
    if (s === 'harvested') return language === 'en' ? 'Harvested' : 'کٹائی مکمل';
    if (s === 'planned') return language === 'en' ? 'Planned' : 'منصوبہ';
    return language === 'en' ? 'Growing' : 'جاری';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
          <Sprout className="w-6 h-6 text-[#176B3A] dark:text-[#A5C957]" />
          <span>{t.myCrops}</span>
        </h1>
        <p className="text-sm text-[#526157] dark:text-[#9CB0A2] mt-1">
          {language === 'en'
            ? 'Manage crop records, irrigation schedules, fertilizer tasks, and harvest dates.'
            : 'فصلوں کا ریکارڈ، آبپاشی، کھاد، سپرے اور کٹائی کا کیلنڈر محفوظ رکھیں۔'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add / Edit Crop Form */}
        <form onSubmit={handleCropSubmit} className="lg:col-span-5 ak-surface border rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-semibold">
            {editingId
              ? (language === 'en' ? 'Edit Crop Record' : 'فصل کا ریکارڈ تبدیل کریں')
              : (language === 'en' ? 'Add Crop Record' : 'نئی فصل درج کریں')}
          </h2>

          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Crop Name' : 'فصل کا نام'}</span>
            <input type="text" maxLength={100} value={cropName} onChange={(e) => setCropName(e.target.value)} placeholder={language === 'en' ? 'e.g., Wheat (Akbar-2019)' : 'مثلاً گندم (اکبر 2019)'} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Farm / Field Name' : 'فارم یا کھیت کا نام'}</span>
            <input type="text" maxLength={120} value={farmName} onChange={(e) => setFarmName(e.target.value)} placeholder={language === 'en' ? 'e.g., North Canal Block' : 'مثلاً نہری بلاک الف'} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          </label>

          <div className="grid grid-cols-3 gap-2">
            <label className="block space-y-1">
              <span className="text-sm font-medium">{language === 'en' ? 'Area' : 'رقبہ'}</span>
              <input type="number" min="0.1" step="any" value={landArea} onChange={(e) => setLandArea(e.target.value)} className="w-full min-h-[42px] px-2.5 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium">{language === 'en' ? 'Unit' : 'اکائی'}</span>
              <select value={areaUnit} onChange={(e) => setAreaUnit(e.target.value as CropRecordItem['areaUnit'])} className="w-full min-h-[42px] px-2 py-2 rounded-xl ak-surface border text-sm">
                <option value="acre">{language === 'en' ? 'Acre' : 'ایکڑ'}</option>
                <option value="kanal">{language === 'en' ? 'Kanal' : 'کنال'}</option>
                <option value="marla">{language === 'en' ? 'Marla' : 'مرلہ'}</option>
                <option value="hectare">{language === 'en' ? 'Hectare' : 'ہیکٹر'}</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium">{language === 'en' ? 'Status' : 'حالت'}</span>
              <select value={status} onChange={(e) => setStatus(e.target.value as CropRecordItem['status'])} className="w-full min-h-[42px] px-2 py-2 rounded-xl ak-surface border text-sm">
                <option value="growing">{language === 'en' ? 'Growing' : 'جاری'}</option>
                <option value="planned">{language === 'en' ? 'Planned' : 'منصوبہ'}</option>
                <option value="harvested">{language === 'en' ? 'Harvested' : 'کٹائی مکمل'}</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-sm font-medium">{language === 'en' ? 'Planting Date' : 'بوائی کی تاریخ'}</span>
              <input type="date" value={plantingDate} onChange={(e) => setPlantingDate(e.target.value)} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium">{language === 'en' ? 'Expected Harvest' : 'متوقع کٹائی'}</span>
              <input type="date" value={expectedHarvestDate} onChange={(e) => setExpectedHarvestDate(e.target.value)} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Notes' : 'نوٹس'}</span>
            <textarea rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 rounded-xl ak-surface border text-sm resize-none" />
          </label>

          {formError && <p className="text-sm text-red-600">{formError}</p>}

          <div className="flex gap-2">
            <button type="submit" disabled={savingCrop} className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#176B3A] hover:bg-[#0f4c28] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60">
              <Plus className="w-4 h-4" />
              <span>{savingCrop ? t.loading : t.save}</span>
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="min-h-[44px] px-4 py-2.5 rounded-xl ak-surface border text-sm font-medium">
                {t.cancel}
              </button>
            )}
          </div>
        </form>

        {/* Saved Crops + Task Calendar */}
        <div className="lg:col-span-7 space-y-6">
          <section className="ak-surface border rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold">{language === 'en' ? 'Saved Crops' : 'محفوظ فصلیں'} ({crops.length})</h2>
            {crops.length === 0 ? (
              <p className="text-sm text-[#526157] dark:text-[#9CB0A2] py-4">{t.noCropsYet}</p>
            ) : (
              <div className="divide-y divide-[#DCE2D3] dark:divide-[#283A2F]">
                {crops.map((c) => (
                  <div key={c.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm">{c.cropName}</div>
                      <div className="text-xs text-[#526157] dark:text-[#9CB0A2] mt-0.5">
                        {c.farmName} · {c.landArea} {c.areaUnit} · {statusLabel(c.status)} · {c.plantingDate} → {c.expectedHarvestDate}
                      </div>
                      {c.notes && <p className="text-xs text-[#526157] dark:text-[#9CB0A2] mt-1">{c.notes}</p>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => startEdit(c)} className="min-h-[36px] px-3 rounded-lg ak-surface border text-xs font-medium hover:bg-[#EFF2E6] dark:hover:bg-[#1E2C23]">
                        {t.edit}
                      </button>
                      <button type="button" aria-label={`${t.delete} ${c.cropName}`} onClick={() => void onDeleteCrop(c.id)} className="min-h-[36px] min-w-[36px] rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="ak-surface border rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#176B3A] dark:text-[#A5C957]" />
              <span>{language === 'en' ? 'Crop Calendar & Reminders' : 'فصل کیلنڈر اور یاددہانیاں'}</span>
            </h2>

            {crops.length > 0 && (
              <div className="space-y-2">
                <form onSubmit={handleTaskSubmit} className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select value={taskCropId || crops[0]?.id || ''} onChange={(e) => setTaskCropId(e.target.value)} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm">
                      {crops.map((c) => <option key={c.id} value={c.id}>{c.cropName}</option>)}
                    </select>
                    <select value={taskType} onChange={(e) => setTaskType(e.target.value as CropTaskItem['taskType'])} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm">
                      <option value="irrigation">{language === 'en' ? 'Irrigation' : 'آبپاشی'}</option>
                      <option value="fertilizer">{language === 'en' ? 'Fertilizer' : 'کھاد'}</option>
                      <option value="spray">{language === 'en' ? 'Spray' : 'سپرے'}</option>
                      <option value="inspection">{language === 'en' ? 'Inspection' : 'معائنہ'}</option>
                      <option value="harvesting">{language === 'en' ? 'Harvesting' : 'کٹائی'}</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input type="text" maxLength={160} value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder={language === 'en' ? 'Task title' : 'کام کی تفصیل'} className="sm:col-span-6 min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
                    <div className="sm:col-span-6 flex gap-2">
                      <input type="date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} className="flex-1 min-w-[140px] min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
                      <button type="submit" disabled={savingTask} aria-label={t.add} className="min-h-[42px] min-w-[42px] px-3 rounded-xl bg-[#176B3A] text-white flex items-center justify-center shrink-0 disabled:opacity-60">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </form>
                {taskError && <p className="text-xs text-red-600">{taskError}</p>}
              </div>
            )}

            {tasks.length === 0 ? (
              <p className="text-sm text-[#526157] dark:text-[#9CB0A2]">
                {crops.length > 0
                  ? language === 'en'
                    ? 'No reminders scheduled yet. Use the form above to add irrigation, fertilizer, or harvest tasks.'
                    : 'ابھی کوئی یاددہانی درج نہیں کی گئی۔ اوپر فارم سے آبپاشی، کھاد یا کٹائی کا کام شامل کریں۔'
                  : language === 'en'
                  ? 'Add a crop first, then schedule irrigation, fertilizer, or harvest reminders.'
                  : 'پہلے ایک فصل شامل کریں پھر آبپاشی، کھاد یا کٹائی کی یاددہانی لگائیں۔'}
              </p>
            ) : (
              <div className="divide-y divide-[#DCE2D3] dark:divide-[#283A2F]">
                {tasks.map((task) => {
                  const crop = crops.find((c) => c.id === task.cropId);
                  return (
                    <div key={task.id} className="py-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => void onToggleTask(task)}
                        className="flex items-start gap-3 text-start flex-1 min-w-0"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-[#176B3A] dark:text-[#A5C957] shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#526157] dark:text-[#9CB0A2] shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className={`text-sm font-medium ${task.completed ? 'line-through opacity-60' : ''}`}>
                            {task.title}
                          </div>
                          <div className="text-xs text-[#526157] dark:text-[#9CB0A2]">
                            {crop?.cropName || 'Crop'} · {task.taskType} · {task.dueDate}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        aria-label={`${t.delete} ${task.title}`}
                        onClick={() => void onDeleteTask(task.id)}
                        className="min-h-[34px] min-w-[34px] rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
