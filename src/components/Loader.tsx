export const Loader = ({ label = 'Chargement...' }: { label?: string }) => (
  <div className="flex items-center justify-center py-12">
    <div className="flex items-center gap-3 rounded-full border border-slate-800 bg-slate-900 px-5 py-3 shadow-inner">
      <span className="h-3 w-3 animate-ping rounded-full bg-sky-400" />
      <span className="text-sm font-medium text-slate-200">{label}</span>
    </div>
  </div>
)

export default Loader


