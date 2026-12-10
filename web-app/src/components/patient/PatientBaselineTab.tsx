import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { toast } from 'sonner';

type Props = { patient: any; onSaved: (baseline: Record<string, unknown>) => void };

export const PatientBaselineTab: React.FC<Props> = ({ patient, onSaved }) => {
  const base = patient.baseline_data || {};
  const [values, setValues] = useState({ heart_rate: '', temperature: '', spo2: '', moisture_threshold: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setValues({
      heart_rate: String(base.heart_rate ?? patient.baselineVitals?.heartRate ?? 75),
      temperature: String(base.temperature ?? patient.baselineVitals?.temperature ?? 36.8),
      spo2: String(base.spo2 ?? patient.baselineVitals?.spo2 ?? 98),
      moisture_threshold: String(base.moisture_threshold ?? 30)
    });
  }, [patient]);

  const save = async () => {
    const parsed = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Number(value)]));
    if (Object.values(parsed).some(v => !Number.isFinite(v))) {
      toast.error('Enter a valid number for each baseline.');
      return;
    }
    if (parsed.heart_rate < 20 || parsed.heart_rate > 250 || parsed.temperature < 25 || parsed.temperature > 45 || parsed.spo2 < 50 || parsed.spo2 > 100 || parsed.moisture_threshold < 0 || parsed.moisture_threshold > 100) {
      toast.error('One or more values are outside the supported range.');
      return;
    }
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/caregiver/patients/${patient.patient_id || patient.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ heart_rate: parsed.heart_rate, temperature: parsed.temperature, spo2: parsed.spo2, moisture_threshold: parsed.moisture_threshold })
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Could not save patient baseline.');
      onSaved({ ...parsed });
      toast.success('Patient baseline saved and synced with AI monitoring.');
    } catch (error: any) {
      toast.error(error.message || 'Could not save patient baseline.');
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    ['heart_rate', 'Heart rate', 'bpm'],
    ['temperature', 'Temperature', '°C'],
    ['spo2', 'SpO₂', '%'],
    ['moisture_threshold', 'Moisture alert threshold', '%']
  ] as const;

  return <Card className="border-slate-200 shadow-sm">
    <CardHeader><CardTitle>Patient monitoring baseline</CardTitle><p className="text-sm text-slate-500">Set this patient’s usual values and moisture alert threshold. Saved values are shared with backend AI baseline checks.</p></CardHeader>
    <CardContent className="grid gap-5 sm:grid-cols-2">
      {fields.map(([key, title, unit]) => <div className="space-y-2" key={key}>
        <Label htmlFor={`baseline-${key}`}>{title} ({unit})</Label>
        <Input id={`baseline-${key}`} type="number" value={values[key]} onChange={event => setValues(prev => ({ ...prev, [key]: event.target.value }))} />
      </div>)}
      <div className="sm:col-span-2"><Button onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save baseline'}</Button></div>
    </CardContent>
  </Card>;
};
