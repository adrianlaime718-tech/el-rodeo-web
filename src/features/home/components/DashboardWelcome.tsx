interface DashboardWelcomeProps {
  userName: string
  roleLabel: string
}

function DashboardWelcome({
  userName,
  roleLabel,
}: DashboardWelcomeProps) {
  return (
    <div className="dashboard-welcome">
      <div>
        <span className="dashboard-eyebrow">
          RESTAURANTE EL RODEO
        </span>

        <h1>Bienvenido, {userName}</h1>

        <p>
          {roleLabel} · Resumen general de la actividad del restaurante.
        </p>
      </div>

      <div className="dashboard-date">
        <span>Hoy</span>
        <strong>
          {new Date().toLocaleDateString('es-BO', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </strong>
      </div>
    </div>
  )
}

export default DashboardWelcome
