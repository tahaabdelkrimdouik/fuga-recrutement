import { Field, FieldLabel, FieldLegend, FieldSet, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type Props = { name: string; legend: string; options: Record<string, string>; defaultValue?: string; value?: string; onChange?: (value: string) => void };

/** 2 to 4 short options, all visible. The first one is selected, unless the form gives a default or controls the value ("" = none yet). */
export function ChoiceField({ name, legend, options, defaultValue, value, onChange }: Props) {
  const entries = Object.entries(options);
  return (
    <FieldSet>
      <FieldLegend variant="label">{legend}</FieldLegend>
      <RadioGroup name={name} defaultValue={value === undefined ? (defaultValue ?? entries[0][0]) : undefined} value={value} onValueChange={onChange} aria-label={legend}>
        <div className="grid auto-cols-fr grid-flow-col gap-2">
          {entries.map(([option, label]) => (
            <FieldLabel key={option} htmlFor={`${name}-${option}`}>
              <Field orientation="horizontal">
                <RadioGroupItem value={option} id={`${name}-${option}`} />
                <FieldTitle>{label}</FieldTitle>
              </Field>
            </FieldLabel>
          ))}
        </div>
      </RadioGroup>
    </FieldSet>
  );
}
