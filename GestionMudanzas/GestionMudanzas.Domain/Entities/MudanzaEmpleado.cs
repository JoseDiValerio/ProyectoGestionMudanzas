namespace GestionMudanzas.Domain.Entities
{
    // Entidad intermedia para la relación muchos a muchos entre empleados y mudanzas.
    public class MudanzaEmpleado
    {
        public int MudanzaId { get; set; }
        public Mudanza? Mudanza { get; set; }
        public int EmpleadoId { get; set; }
        public Empleado? Empleado { get; set; }

        public MudanzaEmpleado() { }
        public MudanzaEmpleado(int mudanzaId, int empleadoId)
        { MudanzaId = mudanzaId; EmpleadoId = empleadoId; }
    }
}
