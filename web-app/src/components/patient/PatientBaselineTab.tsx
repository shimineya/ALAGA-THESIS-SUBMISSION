import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { toast } from 'sonner';

type RangeKey = 'heart_rate_lower' | 'heart_rate_upper' | 'temperature_lower' | 'temperature_upper' | 'spo2_lower' | 'spo2_upper' | 'moisture_threshold';
type Props = { patient: any; onSaved: (baseline: Record<string, unknown>) => void };

const defaults: Record<RangeKey, number> = {
  heart_rate_lower: 60, heart_rate_upper: 100,
  temperature_lower: 36.5, temperature_upper: 37.5,
  spo2_lower: 95, spo2_upper: 100,
  moisture_threshold: 30
};

const fields: { key: RangeKey; title: string; unit: string }[] = [
  { key: 'heart_rate_lower', title: 'Heart rate lower limit', unit: 'bpm' },
  { key: 'heart_rate_upper', title: 'Heart rate upper limit', unit: 'bpm' },
  { key: 'temperature_lower', title: 'Temperature lower limit', unit: '°C' },
  { key: 'temperature_upper', title: 'Temperature upper limit', unit: '°C' },
  { key: 'spo2_lower', title: 'SpO₂ lower limit', unit: '%' },
  { key: 'spo2_upper', title: 'SpO₂ upper limit', unit: '%' },
  { key: 'moisture_threshold', title: 'Moisture alert threshold', unit: '%' }
];

export const PatientBaselineTab: React.FC<Props> = ({ patient, onSaved }) => {
  const [values, setValues] = useState<Record<RangeKey, string>>({} as Record<RangeKey, string>);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const base = patient.baseline_data || {};
    setValues(Object.fromEntries(fields.map(({ key }) => [key, String(base[key] ?? defaults[key])])) as Record<RangeKey, string>);
  }, [patient]);

  const save = async () => {
    const parsed = Object.fromEntries(fields.map(({ key }) => [key, Number(values[key])])) as Record<RangeKey, number>;
    if (Object.values(parsed).some(value => !Number.isFinite(value))) {
      toast.error('Enter a valid number for each limit.');
      return;
    }
    if (parsed.heart_rate_lower < 20 || parsed.heart_rate_upper > 250 || parsed.temperature_lower < 25 || parsed.temperature_upper > 45 || parsed.spo2_lower < 50 || parsed.spo2_upper > 100 || parsed.moisture_threshold < 1 || parsed.moisture_threshold > 100 || parsed.heart_rate_lower >= parsed.heart_rate_upper || parsed.temperature_lower >= parsed.temperature_upper || parsed.spo2_lower >= parsed.spo2_upper) {
      toast.error('Check the ranges: lower limits must be below upper limits and values must be in range.');
      return;
    }
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/caregiver/patients/${patient.patient_id || patient.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(parsed)
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Could not save patient baseline.');
      onSaved({ ...parsed,
        heart_rate: (parsed.heart_rate_lower + parsed.heart_rate_upper) / 2,
        temperature: (parsed.temperature_lower + parsed.temperature_upper) / 2,
        spo2: (parsed.spo2_lower + parsed.spo2_upper) / 2
      });
      toast.success('Normal ranges saved and synced with backend AI monitoring.');
    } catch (error: any) {
      toast.error(error.message || 'Could not save patient baseline.');
    } finally {
      setSaving(false);
    }
  };

  return <Card className="border-slate-200 shadow-sm">
    <CardHeader><CardTitle>Patient normal ranges</CardTitle><p className="text-sm text-slate-500">The AI flags readings outside these ranges. Emergency safety limits remain active.</p></CardHeader>
    <CardContent className="grid gap-5 sm:grid-cols-2">
      {fields.map(({ key, title, unit }) => <div className="space-y-2" key={key}>
        <Label htmlFor={`baseline-${key}`}>{title} ({unit})</Label>
        <Input id={`baseline-${key}`} type="number" step={key.includes('temperature') ? '0.1' : '1'} value={values[key] ?? ''} onChange={event => setValues(prev => ({ ...prev, [key]: event.target.value }))} />
      </div>)}
      <div className="sm:col-span-2"><Button onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save normal ranges'}</Button></div>
    </CardContent>
  </Card>;
};
