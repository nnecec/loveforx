import { useId } from 'react'
import { Field, FieldContent, FieldLabel } from '@/components/ui/field'
import { type AppAppearance } from '@/lib/app-settings'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export interface AppearanceOption {
  value: AppAppearance
  label: string
}

interface AppearanceToggleProps {
  label?: string
  value: AppAppearance
  options: AppearanceOption[]
  onChange: (value: AppAppearance) => void
}

export function AppearanceToggle({
  label,
  value,
  options,
  onChange,
}: AppearanceToggleProps) {
  const triggerId = useId()

  return (
    <Field data-testid='appearance-toggle' className='max-w-60'>
      <FieldContent>
        {label ? <FieldLabel htmlFor={triggerId}>{label}</FieldLabel> : null}
      </FieldContent>
      <Select
        value={value}
        onValueChange={nextValue => onChange(nextValue as AppAppearance)}
      >
        <SelectTrigger id={triggerId} size='sm'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  )
}
