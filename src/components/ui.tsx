"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = "480px",
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center py-70"
      style={{ animation: "overlayShow 200ms ease-out" }}
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="relative w-full bg-[#111] border border-[#333] rounded-xl shadow-"
        style={{
          maxWidth: `min(100%, ${maxWidth})`,
          animation: "contentShow 250ms ease-out",
        }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#222]">
          <h2 className="text-[15px] font-semibold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#666] hover:text-white hover:bg-white/[0.06] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading,
  disabled,
  children,
  className = "",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none select-none";

  const variants = {
    primary:
      "bg-white text-black hover:bg-gray-200 active:bg-gray-300 shadow-sm",
    secondary:
      "bg-transparent text-white border border-[#333] hover:border-[#555] hover:bg-white/[0.04] active:bg-white/[0.08]",
    danger:
      "bg-transparent text-[#ee0000] border border-[#333] hover:border-[#ee0000]/40 hover:bg-[#ee0000]/10 active:bg-[#ee0000]/20",
    ghost:
      "bg-transparent text-[#888] hover:text-white hover:bg-white/[0.04] active:bg-white/[0.08]",
  };

  const sizes = {
    sm: "h-8 px-3 text-[12px]",
    md: "h-9 px-4 text-[13px]",
    lg: "h-10 px-5 text-[14px]",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg
          className="w-3.5 h-3.5 animate-spin"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({
  label,
  error,
  className = "",
  id,
  ...props
}: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[13px] font-medium text-[#888]"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full h-10 px-3 bg-[#111] border border-[#333] rounded-lg text-[14px] text-white placeholder:text-[#555] transition-colors focus:outline-none focus:border-[#555] focus:bg-[#0a0a0a] ${
          error ? "border-[#ee0000]/50 focus:border-[#ee0000]" : ""
        } ${className}`}
        {...props}
      />
      {error && <p className="text-[12px] text-[#ee0000]">{error}</p>}
    </div>
  );
}

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({
  label,
  error,
  className = "",
  id,
  ...props
}: TextareaProps) {
  const textareaId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-[13px] font-medium text-[#888]"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={`w-full px-3 py-2.5 bg-[#111] border border-[#333] rounded-lg text-[14px] text-white placeholder:text-[#555] transition-colors focus:outline-none focus:border-[#555] focus:bg-[#0a0a0a] resize-none ${
          error ? "border-[#ee0000]/50 focus:border-[#ee0000]" : ""
        } ${className}`}
        {...props}
      />
      {error && <p className="text-[12px] text-[#ee0000]">{error}</p>}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function Select({
  label,
  options,
  className = "",
  id,
  ...props
}: SelectProps) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-[13px] font-medium text-[#888]"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full h-10 px-3 bg-[#111] border border-[#333] rounded-lg text-[14px] text-white transition-colors focus:outline-none focus:border-[#555] focus:bg-[#0a0a0a] appearance-none cursor-pointer ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Badge({
  children,
  variant = "default",
}: {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "error" | "info";
}) {
  const variants = {
    default: "bg-white/[0.06] text-[#888] border-[#333]",
    success: "bg-[#0ea371]/10 text-[#0ea371] border-[#0ea371]/20",
    warning: "bg-[#f5a623]/10 text-[#f5a623] border-[#f5a623]/20",
    error: "bg-[#ee0000]/10 text-[#ee0000] border-[#ee0000]/20",
    info: "bg-[#0070f3]/10 text-[#0070f3] border-[#0070f3]/20",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full border ${variants[variant]}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; variant: "success" | "warning" | "info" }> = {
    Todo: { label: "To Do", variant: "info" },
    InProgress: { label: "In Progress", variant: "warning" },
    Done: { label: "Done", variant: "success" },
  };

  const { label, variant } = config[status] || {
    label: status,
    variant: "info" as const,
  };

  return <Badge variant={variant}>{label}</Badge>;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
      <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-[#222] flex items-center justify-center text-[#555] mb-4">
        {icon}
      </div>
      <h3 className="text-[15px] font-medium text-white mb-1">{title}</h3>
      <p className="text-[13px] text-[#666] max-w-sm mb-4">{description}</p>
      {action}
    </div>
  );
}

export function Skeleton({
  className = "",
  width,
  height,
}: {
  className?: string;
  width?: string;
  height?: string;
}) {
  return (
    <div
      className={`animate-shimmer rounded-md ${className}`}
      style={{ width, height }}
    />
  );
}

export function Card({
  children,
  className = "",
  hover = false,
  ...props
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`bg-[#111] border border-[#222] rounded-xl ${
        hover
          ? "hover:border-[#333] hover:bg-[#141414] transition-all duration-200 cursor-pointer"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Toast({
  message,
  type = "info",
  onClose,
}: {
  message: string;
  type?: "info" | "success" | "error";
  onClose: () => void;
}) {
  const colors = {
    info: "border-[#0070f3]/30 bg-[#0070f3]/10",
    success: "border-[#0ea371]/30 bg-[#0ea371]/10",
    error: "border-[#ee0000]/30 bg-[#ee0000]/10",
  };

  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed bottom-6 right-6 z-[200] flex items-center gap-3 px-4 py-3 rounded-lg border ${colors[type]} shadow-lg animate-slide-in-right`}
    >
      <p className="text-[13px] text-white">{message}</p>
      <button
        onClick={onClose}
        className="text-[#666] hover:text-white transition-colors"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
