export default function AttributionFooter({ meta }) {
  return (
    <footer className="mt-10 border-t border-slate-800 pt-6 text-xs leading-relaxed text-slate-400">
      <p className="font-medium text-slate-300">This project makes use of ATT&CK®. © The MITRE Corporation.</p>
      <p className="mt-1">
        Educational use only. Control-to-technique mappings are a simplified, curated teaching aid and are not a
        security assessment, certification or guarantee of protection. Not affiliated with or endorsed by MITRE.
      </p>
      {meta && (
        <p className="mt-1">ATT&CK Enterprise v{meta.attack_version} · data generated {meta.generated_at.slice(0, 10)}</p>
      )}
    </footer>
  )
}
