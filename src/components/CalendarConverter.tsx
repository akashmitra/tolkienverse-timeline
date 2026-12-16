import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import {
  SUN_YEARS_PER_VALIAN_YEAR,
  sunToValianYears,
  valianToSunYears,
} from '../data/calendar';

interface CalendarConverterProps {
  initialValianYear?: number | null;
}

export function CalendarConverter({ initialValianYear }: CalendarConverterProps) {
  const [valianInput, setValianInput] = useState<string>(
    String(initialValianYear ?? 1050),
  );
  const [sunInput, setSunInput] = useState<string>(
    String(valianToSunYears(initialValianYear ?? 1050)),
  );

  useEffect(() => {
    if (initialValianYear !== null && initialValianYear !== undefined) {
      setValianInput(String(initialValianYear));
      setSunInput(String(valianToSunYears(initialValianYear)));
    }
  }, [initialValianYear]);

  const handleValianChange = (raw: string) => {
    setValianInput(raw);
    const num = Number.parseFloat(raw);
    if (Number.isFinite(num) && num >= 0) {
      setSunInput(String(valianToSunYears(num)));
    }
  };

  const handleSunChange = (raw: string) => {
    setSunInput(raw);
    const num = Number.parseFloat(raw);
    if (Number.isFinite(num) && num >= 0) {
      setValianInput(String(sunToValianYears(num)));
    }
  };

  return (
    <div className="calendar-converter">
      <div className="calendar-converter-title">
        <Clock size={11} />
        <span>Valian ↔ Sun Year Converter (1 V.Y. ≈ {SUN_YEARS_PER_VALIAN_YEAR} Sun Yrs)</span>
      </div>
      <div className="calendar-converter-fields">
        <label className="calendar-field">
          <span>Valian Years (V.Y.)</span>
          <input
            type="number"
            min={0}
            value={valianInput}
            onChange={(e) => handleValianChange(e.target.value)}
          />
        </label>
        <span style={{ color: 'var(--text-muted)', paddingTop: 14 }}>⇄</span>
        <label className="calendar-field">
          <span>Sun-Year Equivalent</span>
          <input
            type="number"
            min={0}
            value={sunInput}
            onChange={(e) => handleSunChange(e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
