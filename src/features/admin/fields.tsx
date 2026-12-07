import { useId, useState } from 'react';

type FieldDef = { name: string; label: string; type: string; options?: string[]; help?: string; required?: boolean };

type Props = {
  field: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
};

export function Field({ field, value, onChange, disabled }: Props) {
  const id = useId();
  const helpId = `${id}-help`;
  const common = { id, disabled, 'aria-describedby': field.help ? helpId : undefined };
  const label = <label htmlFor={id}>{field.label}{field.required ? <span aria-hidden="true"> *</span> : null}</label>;
  const help = field.help ? <small id={helpId}>{field.help}</small> : null;

  if (field.type === 'boolean') {
    return (
      <div className="admin-field admin-field-check">
        <input {...common} type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} />
        {label}
        {help}
      </div>
    );
  }
  if (field.type === 'select') {
    return (
      <div className="admin-field">
        {label}
        <select {...common} value={String(value ?? '')} onChange={(event) => onChange(event.target.value)}>
          {field.options?.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        {help}
      </div>
    );
  }
  if (field.type === 'list') {
    return <ListField {...common} label={label} help={help} value={value} onChange={onChange} />;
  }
  if (field.type === 'textarea') {
    return (
      <div className="admin-field">
        {label}
        <textarea {...common} rows={3} value={String(value ?? '')} onChange={(event) => onChange(event.target.value)} />
        {help}
      </div>
    );
  }
  return (
    <div className="admin-field">
      {label}
      <input {...common} type={field.type === 'url' ? 'url' : 'text'} value={String(value ?? '')} onChange={(event) => onChange(event.target.value)} />
      {help}
    </div>
  );
}

// Keeps the raw text locally so typing a newline is not swallowed by the parsed-list round trip.
function ListField({ label, help, value, onChange, ...common }: { label: React.ReactNode; help: React.ReactNode; value: unknown; onChange: (value: unknown) => void; id: string; disabled?: boolean; 'aria-describedby'?: string }) {
  const [text, setText] = useState(Array.isArray(value) ? value.join('\n') : '');
  return (
    <div className="admin-field">
      {label}
      <textarea {...common} rows={Math.min(8, Math.max(3, text.split('\n').length + 1))} value={text} spellCheck={false} onChange={(event) => {
        setText(event.target.value);
        onChange(event.target.value.split('\n').map((line) => line.trim()).filter(Boolean));
      }} />
      {help}
    </div>
  );
}
