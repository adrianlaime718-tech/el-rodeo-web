import PageHeader from '../../../components/ui/PageHeader'

interface DashboardWelcomeProps {
  userName: string
  roleLabel: string
}

function DashboardWelcome({
  userName,
  roleLabel,
}: DashboardWelcomeProps) {
  const currentDate = new Date().toLocaleDateString('es-BO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <PageHeader
      variant="dashboard"
      eyebrow="RESTAURANTE EL RODEO"
      title={`Bienvenido, ${userName}`}
      description={`${roleLabel} · Resumen general de la actividad del restaurante.`}
      action={
        <div className="dashboard-date">
          <span>Hoy</span>
          <strong>{currentDate}</strong>
        </div>
      }
    />
  )
}

export default DashboardWelcome
