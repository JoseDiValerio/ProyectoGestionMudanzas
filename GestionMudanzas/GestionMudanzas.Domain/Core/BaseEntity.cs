namespace GestionMudanzas.Domain.Core
{
    // Clase abstracta: no se crea directamente; sirve como base para las entidades.
    public abstract class BaseEntity
    {
        public int Id { get; set; }

        // Cada entidad hija describe su información de manera diferente.
        public abstract string ObtenerDescripcion();
    }
}
