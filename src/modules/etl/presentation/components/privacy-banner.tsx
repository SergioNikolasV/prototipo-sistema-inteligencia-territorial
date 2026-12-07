import { GovShieldCheckIcon } from "@/shared/ui/govco-icons"

export function PrivacyBanner({ isDemo }: { isDemo: boolean }) {
  return (
    <section className="privacy-banner" aria-label="Protección de datos personales">
      <div className="privacy-banner-icon"><GovShieldCheckIcon size={22} /></div>
      <div className="privacy-banner-copy">
        <span className="eyebrow">PROTECCIÓN DE DATOS · LEY 1581</span>
        <h2>Solo información agregada</h2>
        <p>Se aceptan únicamente las columnas del contrato de datos; cualquier otra rechaza el archivo.</p>
      </div>
      <div className="privacy-banner-status"><span className="status-pulse" /> {isDemo ? "Modo demostración" : "Validación activa"}</div>
      <div className="privacy-banner-stats">
        <div><span>Columnas admitidas</span><strong>Lista cerrada</strong></div>
        <div><span>Si llega un identificador</span><strong>Se rechaza el archivo</strong></div>
        <div><span>Archivo original</span><strong className="zero-value">No se guarda</strong></div>
      </div>
    </section>
  )
}
