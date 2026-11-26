import { LogoMark } from '../components/ui/Logo'

export default function LoadingScreen({ label = 'Opening the front desk…' }) {
  return (
    <div className="theme-guest flex min-h-screen flex-col items-center justify-center gap-4 bg-paper">
      <div className="animate-pulse">
        <LogoMark size={40} />
      </div>
      <p className="text-xs tracking-wide text-stone-400">{label}</p>
      <div className="h-0.5 w-32 overflow-hidden rounded-full bg-stone-200">
        <div className="h-full w-1/2 animate-[loading_1.1s_ease-in-out_infinite] rounded-full bg-clay-500" />
      </div>
      <style>{`@keyframes loading{0%{transform:translateX(-100%)}100%{transform:translateX(220%)}}`}</style>
    </div>
  )
}
