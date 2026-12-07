import {
  GovArrowUpRightIcon,
  GovBookIcon,
  GovCalculatorIcon,
  GovClipboardCheckIcon,
  GovFileCodeIcon,
  type GovIcon,
} from "@/shared/ui/govco-icons"
import { MetricCard } from "@/shared/ui/metric-card"
import { PageHeading } from "@/shared/ui/page-heading"
import type { QualityDashboardDto, QualityDimensionId } from "../../application/dto/quality.dto"
import { DIMENSION_COPY, formatPercent } from "../view-models/quality.view-model"
import { AuditTable } from "./audit-table"
import { ExportReportButton } from "./export-report-button"
import { QualityOverviewPanel } from "./quality-overview-panel"

const DIMENSION_ICONS: Record<QualityDimensionId, GovIcon> = {
  completeness: GovClipboardCheckIcon,
  consistency: GovBookIcon,
  validity: GovFileCodeIcon,
}

export function QualityDashboard({ data }: { data: QualityDashboardDto }) {
  return (
    <>
      <PageHeading
        eyebrow="OBSERVABILIDAD DE FUENTES"
        title="Calidad de datos"
        description="Indicadores de completitud, consistencia y validez por fuente integrada."
        right={<ExportReportButton />}
      />
      <QualityOverviewPanel data={data} />
      <div className="quality-dimensions">
        {data.dimensions.map(({ id, score, trend }) => (
          <MetricCard key={id} indicator={{ ...DIMENSION_COPY[id], value: `${formatPercent(score)}%`, trend }} icon={DIMENSION_ICONS[id]} />
        ))}
      </div>
      <AuditTable sources={data.sources} />
      <section className="quality-method-note">
        <div>
          <GovCalculatorIcon size={17} />
          <strong>¿Cómo se calcula el índice?</strong>
        </div>
        <p>
          Promedio ponderado de completitud (40%), consistencia DIVIPOLA (35%) y validez sintáctica (25%). Los valores
          son demostrativos y no representan una evaluación oficial.
        </p>
        <button type="button">
          Ver metodología <GovArrowUpRightIcon size={13} />
        </button>
      </section>
    </>
  )
}
