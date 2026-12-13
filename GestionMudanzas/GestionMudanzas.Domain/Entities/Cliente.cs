using GestionMudanzas.Domain.Core;
namespace GestionMudanzas.Domain.Entities
{
    public class Cliente : BaseEntity
    {
        public string NombreCompleto { get; set; } = "";
        public string Telefono { get; set; } = "";
        public string CorreoElectronico { get; set; } = "";
        public string Direccion { get; set; } = "";

        public Cliente() { }
        public Cliente(string nombre, string telefono, string correo, string direccion)
        { NombreCompleto = nombre; Telefono = telefono; CorreoElectronico = correo; Direccion = direccion; }

        public override string ObtenerDescripcion() => $"Cliente: {NombreCompleto} - {Telefono}";
    }
}
