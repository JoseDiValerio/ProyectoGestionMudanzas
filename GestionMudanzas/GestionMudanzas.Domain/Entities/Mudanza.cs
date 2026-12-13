using GestionMudanzas.Domain.Core;
namespace GestionMudanzas.Domain.Entities
{
    public class Mudanza : BaseEntity
    {
        public int ClienteId { get; set; }
        public Cliente? Cliente { get; set; }
        public int VehiculoId { get; set; }
        public Vehiculo? Vehiculo { get; set; }
        public DateTime FechaServicio { get; set; }
        public string DireccionOrigen { get; set; } = "";
        public string DireccionDestino { get; set; } = "";
        public decimal Costo { get; set; }
        public string Estado { get; set; } = "Pendiente";
        public ICollection<MudanzaEmpleado> MudanzasEmpleados { get; set; } = new List<MudanzaEmpleado>();

        public Mudanza() { }
        public Mudanza(int clienteId, int vehiculoId, DateTime fecha, string origen, string destino, decimal costo)
        { ClienteId = clienteId; VehiculoId = vehiculoId; FechaServicio = fecha; DireccionOrigen = origen; DireccionDestino = destino; Costo = costo; }

        // Sobrecarga: permite calcular el costo con o sin recargo adicional.
        public decimal CalcularCosto(decimal tarifaBase) => tarifaBase;
        public decimal CalcularCosto(decimal tarifaBase, decimal recargo) => tarifaBase + recargo;

        public override string ObtenerDescripcion() => $"Mudanza #{Id}: {DireccionOrigen} → {DireccionDestino} ({Estado})";
    }
}
