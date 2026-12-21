import { Check, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { bstyle, PALETTE } from '../lib/colors'
import { useStore } from '../lib/store'

/** White outer frame with a pastel block nested inside. */
export function Frame({ color, className = '', children }: { color?: string; className?: string; children: ReactNode }) {
  return (
    <div className="card p-2.5" style={bstyle(color)}>
      <div className={`b-fill rounded-[20px] ${className}`}>{children}</div>
    </div>
  )
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3 px-1">
      <h2 className="text-[13px] font-bold tracking-wide text-ink uppercase">{children}</h2>
      {hint && <span className="text-xs text-mute">{hint}</span>}
    </div>
  )
}

export function Checkbox({
  checked,
  onChange,
  round,
  size = 26,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  round?: boolean
  size?: number
  label?: string
}) {
  return (
    <button
      role="checkbox"
      aria-checked={checked}
      aria-label={label ?? 'Done'}
      onClick={() => onChange(!checked)}
      style={{ width: size, height: size }}
      className={`grid shrink-0 place-items-center border-[2.5px] b-border transition-colors ${round ? 'rounded-full' : 'rounded-[9px]'} ${checked ? 'b-fill' : 'bg-white hover:b-soft'}`}
    >
      {checked && <Check size={size * 0.6} strokeWidth={3} />}
    </button>
  )
}

/** Chunky pill switch: thick coloured border, crisp white thumb. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-9 w-16 shrink-0 rounded-full border-[3px] transition-colors ${on ? 'b-border b-fill' : 'border-[#dcdce3] bg-[#dcdce3]'}`}
    >
      <span
        className={`absolute top-[3px] left-[3px] h-6 w-6 rounded-full bg-white shadow-pill transition-transform ${on ? 'translate-x-7' : ''}`}
      />
    </button>
  )
}

export function Ring({
  value,
  size = 92,
  stroke = 10,
  children,
}: {
  value: number
  size?: number
  stroke?: number
  children?: ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke="color-mix(in srgb, var(--b) 16%, white)" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          stroke="var(--b)"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}

/** Small tag pill. `solid` fills with the bucket colour, otherwise a soft tint. */
export function Pill({
  color,
  solid,
  className = '',
  children,
  onClick,
}: {
  color?: string
  solid?: boolean
  className?: string
  children: ReactNode
  onClick?: () => void
}) {
  const Tag = onClick ? 'button' : 'span'
  return (
    <Tag
      onClick={onClick}
      style={bstyle(color)}
      className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold whitespace-nowrap ${solid ? 'b-fill' : 'b-soft b-text'} ${className}`}
    >
      {children}
    </Tag>
  )
}

/** White pill that floats over a card edge or corner. Position it with className. */
export function FloatBadge({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={`absolute inline-flex h-7 items-center gap-1 rounded-full bg-white px-2.5 text-xs font-bold b-text shadow-pill ${className}`}
    >
      {children}
    </span>
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  size = 'md',
}: {
  value: T
  options: { value: T; label: string; icon?: ReactNode }[]
  onChange: (v: T) => void
  size?: 'sm' | 'md'
}) {
  return (
    <div className="inline-flex rounded-full bg-well p-1">
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition-all ${size === 'sm' ? 'h-7 px-3 text-xs' : 'h-9 px-4 text-[13px]'} ${value === o.value ? 'bg-white text-ink shadow-pill' : 'text-mute hover:text-ink'}`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Btn({
  children,
  onClick,
  variant = 'solid',
  disabled,
  className = '',
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'solid' | 'soft' | 'ghost' | 'danger'
  disabled?: boolean
  className?: string
  type?: 'button' | 'submit'
}) {
  const styles = {
    solid: 'b-fill hover:brightness-105',
    soft: 'b-soft b-text hover:brightness-[.98]',
    ghost: 'bg-well text-ink hover:bg-line',
    danger: 'bg-[#fdeeee] text-[#d85c5c] hover:bg-[#fbe2e2]',
  }[variant]
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${className}`}
    >
      {children}
    </button>
  )
}

export function IconBtn({
  children,
  onClick,
  label,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  label: string
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-mute transition hover:bg-well hover:text-ink ${className}`}
    >
      {children}
    </button>
  )
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#26262e]/20 p-4 backdrop-blur-[3px]" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className={`card w-full p-6 ${wide ? 'max-w-xl' : 'max-w-md'}`}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <IconBtn label="Close" onClick={onClose}>
            <X size={18} />
          </IconBtn>
        </div>
        {children}
      </div>
    </div>
  )
}

/** Curated pastel swatches plus a custom colour well. */
export function ColorPicker({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const custom = !PALETTE.some((p) => p.hex.toLowerCase() === value.toLowerCase())
  return (
    <div className="flex flex-wrap items-center gap-2">
      {PALETTE.map((p) => (
        <button
          type="button"
          key={p.hex}
          aria-label={p.name}
          title={p.name}
          aria-pressed={p.hex === value}
          onClick={() => onChange(p.hex)}
          style={{ background: p.hex }}
          className={`grid h-8 w-8 place-items-center rounded-full text-white ring-offset-2 transition ${p.hex.toLowerCase() === value.toLowerCase() ? 'ring-2 ring-ink/70' : 'hover:scale-110'}`}
        >
          {p.hex.toLowerCase() === value.toLowerCase() && <Check size={15} strokeWidth={3} />}
        </button>
      ))}
      <label
        title="Custom colour"
        className={`relative grid h-8 w-8 cursor-pointer place-items-center overflow-hidden rounded-full ring-offset-2 ${custom ? 'ring-2 ring-ink/70' : ''}`}
        style={{ background: custom ? value : 'conic-gradient(#f77d7d,#edb84a,#8fcb5e,#52c7db,#937df7,#f27db6,#f77d7d)' }}
      >
        <input
          type="color"
          aria-label="Custom colour"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>
    </div>
  )
}

/** Bucket selector. `compact` shows just a coloured dot (for dense rows). */
export function BucketPicker({
  value,
  onChange,
  compact,
  up,
}: {
  value?: string
  onChange: (id?: string) => void
  compact?: boolean
  up?: boolean
}) {
  const buckets = useStore((s) => s.buckets)
  const [open, setOpen] = useState(false)
  const cur = buckets.find((b) => b.id === value)
  const pick = (id?: string) => {
    onChange(id)
    setOpen(false)
  }
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Bucket: ${cur?.name ?? 'none'}`}
        title={cur?.name ?? 'No bucket'}
        style={bstyle(cur?.color)}
        className={
          compact
            ? 'inline-flex h-7 items-center gap-1.5 rounded-full px-2 text-xs font-semibold b-text hover:b-soft'
            : 'inline-flex h-9 items-center gap-2 rounded-full b-soft px-3.5 text-[13px] font-semibold b-text'
        }
      >
        <span className="h-2.5 w-2.5 rounded-full b-fill" />
        <span className={compact ? 'hidden sm:inline' : ''}>{cur?.name ?? (compact ? '' : 'No bucket')}</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className={`absolute right-0 z-50 w-48 card p-2 ${up ? 'bottom-full mb-2' : 'top-full mt-2'}`}>
            {buckets.map((b) => (
              <button
                type="button"
                key={b.id}
                onClick={() => pick(b.id)}
                style={bstyle(b.color)}
                className="flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-left text-[13px] font-semibold hover:b-soft"
              >
                <span className="h-3 w-3 rounded-full b-fill" />
                <span className="flex-1 truncate">{b.name}</span>
                {b.id === value && <Check size={14} strokeWidth={3} className="b-text" />}
              </button>
            ))}
            <button
              type="button"
              onClick={() => pick(undefined)}
              className="flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-left text-[13px] font-semibold text-mute hover:bg-well"
            >
              <span className="h-3 w-3 rounded-full bg-[#c9c9d2]" />
              No bucket
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/** Inline-editable single sentence that wraps instead of truncating. Enter commits (no line breaks). */
export function AutoText({
  value,
  onChange,
  label,
  maxLength = 120,
  className = '',
}: {
  value: string
  onChange: (v: string) => void
  label: string
  maxLength?: number
  className?: string
}) {
  return (
    <div className={`grid min-w-0 flex-1 ${className}`}>
      <span aria-hidden className="invisible [grid-area:1/1] break-words whitespace-pre-wrap">
        {value || ' '}
      </span>
      <textarea
        rows={1}
        value={value}
        maxLength={maxLength}
        aria-label={label}
        onChange={(e) => onChange(e.target.value.replace(/\n/g, ' '))}
        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), e.currentTarget.blur())}
        className="[grid-area:1/1] resize-none overflow-hidden bg-transparent [font:inherit] [color:inherit] [text-decoration:inherit] focus:outline-none"
      />
    </div>
  )
}
