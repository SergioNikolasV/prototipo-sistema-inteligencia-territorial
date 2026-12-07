import Link from "next/link"
import { formatDay, formatMoney, formatNumber, formatPercent } from "@/shared/lib/format"
import { GovChartPieIcon, GovCheckCircleIcon, GovDollarCircleIcon, GovUsersIcon } from "@/shared/ui/govco-icons"
import { MetricCard } from "@/shared/ui/metric-card"
import { PageHeading } from "@/shared/ui/page-heading"
import { PrivacyFootnote } from "@/shared/ui/privacy-footnote"
import type { BreachLevelDto, GapIndicatorDto, MunicipalityProfileDto } from "../../application/dto/territory.dto"
import { breachColor, breachLabel } from "../view-models/breach-palette.view-model"
import { ProfileActions } from "./profile-actions"
import { TrendPanel } from "./trend-panel"

type Column = { title: string; value: (item: GapIndicatorDto) => React.ReactNode }

function Level({ level }: { level: BreachLevelDto | null }) {
  return (
    <span className="level-tag">
      <i style={{ background: breachColor(level) }} aria-hidden="true" /> {breachLabel(level)}
    </span>
  )
}

const GAP: Column[] = [
  { title: "Brecha", value: (item) => formatPercent(item.gap) },
  { title: "Nivel", value: (item) => <Level level={item.level} /> },
]

const PROGRAM_COLUMNS: Column[] = [
  { title: "Necesidad", value: (item) => formatNumber(item.need) },
  { title: "Cupos", value: (item) => formatNumber(item.slots) },
  { title: "Sin cubrir", value: (item) => (item.gap === null ? "Sin dato" : formatNumber(item.uncovered)) },
  ...GAP,
  { title: "Asignado", value: (item) => formatMoney(item.assigned) },
  { title: "Ejecutado", value: (item) => formatMoney(item.executed) },
]

const EVENT_COLUMNS: Column[] = [{ title: "Personas", value: (item) => formatNumber(item.persons ?? 0) }, ...GAP]

function Table({ title, first, items, columns }: { title: string; first: string; items: GapIndicatorDto[]; columns: Column[] }) {
  return (
    <section className="panel profile-panel">
      <div className="panel-header"><h2>{title}</h2></div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">{first}</th>
              {columns.map((column) => <th scope="col" key={column.title}>{column.title}</th>)}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={`${item.code}-${item.name}`}>
                <th scope="row">{item.name}</th>
                {columns.map((column) => <td key={column.title}>{column.value(item)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function MunicipalityProfileView({ profile, isDemo }: { profile: MunicipalityProfileDto; isDemo: boolean }) {
  const { code, name, department, year, cutoff, summary } = profile
  const executedShare = summary.assigned > 0 ? (100 * summary.executed) / summary.assigned : null
  return (
    <div className="municipality-profile">
      <PageHeading
        eyebrow="FICHA MUNICIPAL"
        title={name}
        description={`${department} · DIVIPOLA ${code} · Año ${year} · Corte ${formatDay(cutoff)} · ${isDemo ? "Datos sintéticos de demostración" : "Fuente: RNI"}`}
        right={<ProfileActions profile={profile} />}
      />
      <nav className="profile-nav" aria-label="Navegación de la ficha">
        <Link href={`/mapa?anio=${year}&municipio=${code}`}>← Volver al mapa</Link>
        <span>
          Año:{" "}
          {profile.trend.map((item) => (
            <Link key={item.code} href={`/mapa/municipio/${code}?anio=${item.code}`} aria-current={item.code === year ? "true" : undefined}>
              {item.code}
            </Link>
          ))}
        </span>
      </nav>
      <div className="metrics-grid profile-metrics">
        <MetricCard icon={GovUsersIcon} indicator={{ label: "Personas caracterizadas", value: formatNumber(summary.persons ?? 0), note: "Agregado municipal", tone: "blue" }} />
        <MetricCard icon={GovChartPieIcon} indicator={{ label: "Brecha no cubierta", value: formatPercent(summary.gap), note: `Nivel: ${breachLabel(summary.level).toLowerCase()}`, tone: "red" }} />
        <MetricCard icon={GovCheckCircleIcon} indicator={{ label: "Cupos asignados", value: formatNumber(summary.slots), note: `Frente a ${formatNumber(summary.need)} necesidades`, tone: "amber" }} />
        <MetricCard icon={GovDollarCircleIcon} indicator={{ label: "Recursos asignados", value: formatMoney(summary.assigned), note: executedShare === null ? "Sin recursos informados" : `${formatPercent(executedShare)} ejecutado`, tone: "green" }} />
      </div>
      <Table title="Por programa" first="Programa" items={profile.byProgram} columns={PROGRAM_COLUMNS} />
      <Table title="Por hecho victimizante" first="Hecho" items={profile.byEvent} columns={EVENT_COLUMNS} />
      <div className="analytics-grid">
        <Table title="Contexto" first="Territorio" items={[summary, profile.departmentSummary, profile.nation]} columns={GAP} />
        <TrendPanel trend={profile.trend} year={year} />
      </div>
      <PrivacyFootnote message="Ficha construida solo con cifras agregadas. No incluye datos individuales ni identificadores personales." action="Metodología" />
    </div>
  )
}
