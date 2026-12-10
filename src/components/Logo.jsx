export default function Logo({ className = "" }) {
  return (
    <span className={`flex items-center gap-2 font-display text-lg font-bold ${className}`}>
      <img src="/favicon.svg" alt="" className="size-7" />
      TaskFlow
    </span>
  )
}
