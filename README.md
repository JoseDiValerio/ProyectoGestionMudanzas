# Sistema de Gestión de Mudanzas

Aplicación web para administrar las operaciones de una empresa de mudanzas. Permite registrar clientes, vehículos y empleados, así como organizar los servicios de mudanza mediante fechas, direcciones, costos, estados y asignaciones de personal.

El proyecto está desarrollado como una aplicación distribuida con **C# y ASP.NET Core Web API**, **Entity Framework Core**, **SQL Server** y un frontend independiente construido con **React y Vite**.

---

## 1. Idea del proyecto

El Sistema de Gestión de Mudanzas tiene como objetivo facilitar la administración de los servicios de una empresa dedicada a realizar mudanzas residenciales y comerciales.

La aplicación centraliza la información de los clientes, vehículos y empleados, y permite registrar los servicios indicando la fecha, las direcciones de origen y destino, el costo y el estado de cada mudanza.

Sus principales objetivos son:

- Mantener organizados los datos de los clientes.
- Registrar los vehículos y conocer su disponibilidad.
- Administrar la información y el estado de los empleados.
- Programar y consultar servicios de mudanza.
- Asignar empleados a los servicios.
- Controlar fechas, costos y estados de las mudanzas.
- Evitar asignaciones incompatibles de vehículos o empleados.

## 2. Diseño preliminar

El diseño se basa en las entidades principales `Cliente`, `Vehiculo`, `Empleado` y `Mudanza`. Además, se utiliza `MudanzaEmpleado` para representar la relación entre los empleados y las mudanzas.

### Diagrama preliminar de clases

```mermaid
classDiagram
    class BaseEntity {
        <<abstract>>
        +int Id
        +string ObtenerDescripcion()
    }

    class Cliente {
        +string NombreCompleto
        +string Telefono
        +string CorreoElectronico
        +string Direccion
        +ObtenerDescripcion()
    }

    class Vehiculo {
        +string Matricula
        +string Marca
        +string Modelo
        +int CapacidadCarga
        +string Estado
        +ObtenerDescripcion()
    }

    class Empleado {
        +string NombreCompleto
        +string Telefono
        +string CorreoElectronico
        +string Cargo
        +string Estado
        +ObtenerDescripcion()
    }

    class Mudanza {
        +int ClienteId
        +int VehiculoId
        +DateTime FechaServicio
        +string DireccionOrigen
        +string DireccionDestino
        +decimal Costo
        +string Estado
        +CalcularCosto(decimal tarifaBase)
        +CalcularCosto(decimal tarifaBase, decimal recargo)
        +ObtenerDescripcion()
    }

    class MudanzaEmpleado {
        +int MudanzaId
        +int EmpleadoId
    }

    BaseEntity <|-- Cliente
    BaseEntity <|-- Vehiculo
    BaseEntity <|-- Empleado
    BaseEntity <|-- Mudanza
    Cliente "1" --> "0..*" Mudanza : solicita
    Vehiculo "1" --> "0..*" Mudanza : se utiliza en
    Mudanza "1" --> "0..*" MudanzaEmpleado
    Empleado "1" --> "0..*" MudanzaEmpleado
```

### Descripción de las relaciones

- Un cliente puede solicitar varias mudanzas.
- Cada mudanza pertenece a un cliente.
- Un vehículo puede utilizarse en diferentes mudanzas, siempre que no exista un conflicto de horario.
- Cada mudanza utiliza un vehículo.
- Una mudanza puede tener uno o varios empleados asignados.
- Un empleado puede participar en diferentes mudanzas.
- `MudanzaEmpleado` funciona como entidad intermedia para la relación de muchos a muchos entre `Mudanza` y `Empleado`.

## 3. Implementación inicial

La implementación comenzó con la creación de la solución en C# y la organización de las entidades principales del sistema.

Como punto de partida se utilizaron clases sencillas para representar los datos de clientes, vehículos, empleados y mudanzas. Posteriormente se incorporaron las operaciones para registrar, consultar, editar y eliminar información.

El proyecto se desarrolló por etapas:

1. Creación de la solución y los proyectos que representan las capas.
2. Definición de las entidades principales.
3. Configuración de la conexión con SQL Server mediante Entity Framework Core.
4. Creación del contexto de base de datos y las relaciones.
5. Desarrollo de repositorios y servicios para las operaciones de la aplicación.
6. Creación de controladores para exponer las operaciones mediante una API REST.
7. Desarrollo de la interfaz de usuario con React.
8. Conexión del frontend con el backend y realización de pruebas.

## 4. Clases normales

Las clases normales representan los elementos principales del negocio. En el proyecto se utilizan las siguientes:

### Cliente

Representa a la persona que solicita un servicio de mudanza.

**Atributos principales:**
- `Id`
- `NombreCompleto`
- `Telefono`
- `CorreoElectronico`
- `Direccion`

### Vehiculo

Representa los vehículos que utiliza la empresa para realizar los servicios.

**Atributos principales:**
- `Id`
- `Matricula`
- `Marca`
- `Modelo`
- `CapacidadCarga`
- `Estado`

### Empleado

Representa al personal que participa en los servicios de mudanza.

**Atributos principales:**
- `Id`
- `NombreCompleto`
- `Telefono`
- `CorreoElectronico`
- `Cargo`
- `Estado`

También contiene la colección de relaciones `MudanzasEmpleados`, que permite conocer las mudanzas en las que participa el empleado.

### Mudanza

Representa el servicio solicitado por un cliente.

**Atributos principales:**
- `Id`
- `ClienteId`
- `VehiculoId`
- `FechaServicio`
- `DireccionOrigen`
- `DireccionDestino`
- `Costo`
- `Estado`

También contiene las relaciones con el cliente, el vehículo y los empleados asignados.

### MudanzaEmpleado

Es la entidad intermedia que relaciona los empleados con las mudanzas.

**Atributos principales:**
- `MudanzaId`
- `EmpleadoId`

## 5. Constructores

Los constructores permiten inicializar los objetos al momento de crearlos.

Las entidades principales cuentan con un constructor vacío, necesario para facilitar el trabajo de Entity Framework Core, y constructores con parámetros para crear objetos con sus datos iniciales.

Ejemplo de creación de un cliente:

```csharp
Cliente cliente = new Cliente(
    "María Fernanda Pérez",
    "8095550101",
    "maria.perez@example.com",
    "Santo Domingo"
);
```

Ejemplo de creación de un vehículo:

```csharp
Vehiculo vehiculo = new Vehiculo(
    "A123456",
    "Hyundai",
    "HD65",
    3500
);
```

De esta manera, los objetos pueden inicializarse con la información necesaria desde el momento de su creación.

## 6. Clases abstractas

El proyecto utiliza la clase abstracta `BaseEntity`, ubicada en:

```text
GestionMudanzas.Domain/Core/BaseEntity.cs
```

Esta clase funciona como base para las entidades principales y contiene la propiedad `Id` y el método abstracto `ObtenerDescripcion()`.

```csharp
public abstract class BaseEntity
{
    public int Id { get; set; }

    public abstract string ObtenerDescripcion();
}
```

La palabra clave `abstract` indica que no se pueden crear objetos directamente de `BaseEntity`. Las clases que heredan de ella deben implementar el método `ObtenerDescripcion()`.

Las clases `Cliente`, `Vehiculo`, `Empleado` y `Mudanza` heredan de `BaseEntity` y proporcionan su propia implementación del método.

Este diseño permite compartir una estructura común y mantener una descripción específica para cada tipo de entidad.

## 7. Sobrecargas

La sobrecarga consiste en definir varios métodos con el mismo nombre, pero con diferentes parámetros.

En este proyecto se aplica en la clase `Mudanza`, mediante el método `CalcularCosto()`.

```csharp
// Calcula el costo utilizando solamente la tarifa base.
public decimal CalcularCosto(decimal tarifaBase)
{
    return tarifaBase;
}

// Calcula el costo agregando un recargo.
public decimal CalcularCosto(decimal tarifaBase, decimal recargo)
{
    return tarifaBase + recargo;
}
```

Ejemplo de utilización:

```csharp
Mudanza mudanza = new Mudanza();

// Costo sin recargo.
decimal costoNormal = mudanza.CalcularCosto(15000);

// Costo con recargo.
decimal costoConRecargo = mudanza.CalcularCosto(15000, 2500);
```

El primer método recibe la tarifa base y el segundo recibe la tarifa base más un recargo adicional. Ambos realizan una operación relacionada, pero permiten utilizar diferentes cantidades de parámetros.

## 8. Presentación del proyecto

La presentación final debe explicar la idea, el diseño y el funcionamiento del Sistema de Gestión de Mudanzas, destacando cómo se aplicaron los conceptos de programación orientada a objetos.

Se recomienda organizar la exposición de la siguiente manera:

1. **Introducción:** explicar el problema que busca resolver el sistema y sus objetivos.
2. **Diseño preliminar:** presentar las entidades y el diagrama de clases, explicando sus relaciones.
3. **Implementación inicial:** mostrar la estructura de la solución y las primeras clases creadas.
4. **Clases normales:** explicar `Cliente`, `Vehiculo`, `Empleado` y `Mudanza`, junto con sus propiedades.
5. **Constructores:** mostrar cómo se inicializan los objetos mediante constructores vacíos y parametrizados.
6. **Clases abstractas:** explicar `BaseEntity`, la herencia y la implementación de `ObtenerDescripcion()`.
7. **Sobrecargas:** demostrar las dos versiones de `CalcularCosto()` de la clase `Mudanza`.
8. **Funcionamiento:** realizar una demostración del registro y administración de clientes, vehículos, empleados y mudanzas desde React, y mostrar la persistencia de los datos en SQL Server mediante Entity Framework Core.
9. **Conclusión:** resumir los conocimientos aplicados y los resultados obtenidos.

---

# Funcionalidades del sistema

## Clientes

- Registrar clientes.
- Consultar el listado de clientes y sus detalles.
- Editar la información de un cliente.
- Eliminar clientes cuando no tengan mudanzas relacionadas.

## Vehículos

- Registrar vehículos indicando matrícula, marca, modelo y capacidad de carga.
- Consultar, editar y eliminar vehículos.
- Consultar vehículos disponibles y vehículos fuera de servicio.
- Controlar el estado del vehículo: `Disponible` o `Fuera de servicio`.

## Empleados

- Registrar empleados con nombre, teléfono, correo electrónico y cargo.
- Consultar, editar y eliminar empleados.
- Controlar el estado del empleado: `Activo` o `Inactivo`.
- Evitar eliminar empleados que tengan asignaciones registradas.

## Mudanzas

- Registrar servicios indicando cliente, vehículo, fecha y hora, dirección de origen, dirección de destino y costo.
- Consultar y editar los servicios.
- Cambiar el estado de una mudanza.
- Cancelar servicios.
- Consultar la información relacionada del cliente y del vehículo.

Estados utilizados:
- `Pendiente`
- `Programada`
- `En proceso`
- `Completada`
- `Cancelada`

## Asignación de empleados

La API permite asignar uno o varios empleados a una mudanza, consultar los empleados asignados a un servicio, consultar las mudanzas de un empleado y eliminar una asignación.

La asignación de empleados se administra mediante los endpoints de la API. El frontend React incluido ofrece la gestión de clientes, vehículos, empleados y mudanzas, pero no incluye actualmente una pantalla específica para administrar asignaciones.

## Panel principal

El frontend muestra un resumen de los registros, la cantidad de clientes, vehículos, empleados y mudanzas, además de la distribución de los servicios por estado.

---

# Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| C# | Lenguaje de programación del backend |
| .NET 10 / ASP.NET Core | Desarrollo de la API REST |
| Entity Framework Core 10 | Acceso y persistencia de datos |
| SQL Server | Sistema gestor de base de datos |
| React | Desarrollo de la interfaz de usuario |
| Vite | Herramienta de desarrollo y compilación del frontend |
| JavaScript | Lógica del frontend |
| Swagger / OpenAPI | Documentación y pruebas de la API |
| Git y GitHub | Control de versiones |

---

# Arquitectura del proyecto

La solución .NET está dividida en cuatro proyectos:

```text
ProyectoGestionMudanzas/
│
├── GestionMudanzas.slnx
│
├── GestionMudanzas/                 # API REST
│   ├── Controllers/
│   ├── DTOs/
│   ├── Migrations/
│   ├── Program.cs
│   └── appsettings.json
│
├── GestionMudanzas.Application/     # Lógica de aplicación
│   ├── Core/
│   ├── DTOs/
│   └── Services/
│
├── GestionMudanzas.Domain/          # Entidades y reglas del dominio
│   ├── Core/
│   └── Entities/
│
├── GestionMudanzas.Infrastructure/  # Acceso a datos
│   ├── Context/
│   ├── Core/
│   └── Repositories/
│
└── Frontend/
    └── sistema-mudanzas/            # Aplicación React + Vite
        ├── src/
        ├── index.html
        ├── package.json
        └── vite.config.js
```

### Responsabilidad de cada capa

- **GestionMudanzas (API):** recibe las solicitudes HTTP, expone los endpoints REST y devuelve las respuestas al cliente.
- **GestionMudanzas.Application:** contiene servicios y objetos utilizados para ejecutar operaciones de la aplicación.
- **GestionMudanzas.Domain:** contiene las entidades principales y la clase base del dominio.
- **GestionMudanzas.Infrastructure:** contiene `AppDbContext`, la configuración de Entity Framework Core y los repositorios.
- **Frontend:** contiene la interfaz React que consume los endpoints de la API mediante solicitudes HTTP.

La solución conserva la arquitectura de cuatro proyectos de la Tarea 4. En la implementación actual, Clientes y Vehículos utilizan servicios y repositorios; los controladores de Empleados, Mudanzas y Asignaciones todavía realizan algunas operaciones directamente mediante `AppDbContext`.

---

# Modelo de datos

La base de datos utilizada se llama `GestionMudanzasDB`.

| Entidad / tabla | Descripción |
|---|---|
| `Clientes` | Almacena los datos personales y de contacto de los clientes. |
| `Vehiculos` | Almacena matrícula, marca, modelo, capacidad y estado de los vehículos. |
| `Empleados` | Almacena los datos de los empleados, su cargo y estado. |
| `Mudanzas` | Registra el cliente, vehículo, fecha, direcciones, costo y estado del servicio. |
| `MudanzasEmpleados` | Tabla intermedia para relacionar empleados con mudanzas. |

Las migraciones de Entity Framework Core se encuentran en `GestionMudanzas/Migrations`.

---

# Requisitos previos

Antes de ejecutar el proyecto, se necesita instalar:

- **.NET SDK 10**
- **SQL Server** o SQL Server Express.
- **SQL Server Management Studio (SSMS)**, recomendado para administrar y consultar la base de datos.
- **Node.js y npm**
- **Visual Studio 2022** con soporte para .NET 10 o **Visual Studio Code**.

---

# Configuración y ejecución

## 1. Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
cd ProyectoGestionMudanzas
```

Cambiar a la rama de trabajo del proyecto final, si corresponde:

```bash
git checkout Entrega-Proyecto-Final
```

## 2. Configurar la conexión a SQL Server

Abrir:

```text
GestionMudanzas/appsettings.json
```

Verificar la cadena de conexión:

```json
{
  "ConnectionStrings": {
    "ConexionSQL": "Server=localhost\\SQLEXPRESS;Database=GestionMudanzasDB;Trusted_Connection=True;TrustServerCertificate=True"
  }
}
```

Ajustar el servidor según la instancia de SQL Server instalada en el equipo. La configuración mostrada utiliza autenticación de Windows y una instancia local `SQLEXPRESS`.

No publicar contraseñas ni credenciales privadas en el repositorio.

## 3. Restaurar y compilar el backend

Desde la carpeta raíz de la solución:

```powershell
dotnet restore .\GestionMudanzas.slnx
dotnet build .\GestionMudanzas.slnx
```

## 4. Crear o actualizar la base de datos

Si la base de datos todavía no existe o necesita aplicar las migraciones pendientes, ejecutar:

```powershell
dotnet ef database update --project .\GestionMudanzas\GestionMudanzas.csproj --startup-project .\GestionMudanzas\GestionMudanzas.csproj
```

Si el comando `dotnet ef` no está disponible, instalar la herramienta:

```powershell
dotnet tool install --global dotnet-ef
```

Si ya está instalada, actualizarla cuando sea necesario:

```powershell
dotnet tool update --global dotnet-ef
```

No eliminar las migraciones existentes, ya que representan la evolución del esquema de la base de datos.

## 5. Ejecutar el backend

Desde la raíz de la solución:

```powershell
dotnet run --project .\GestionMudanzas\GestionMudanzas.csproj --launch-profile http
```

La API está configurada para ejecutarse en:

```text
http://localhost:5004
```

En ambiente de desarrollo, Swagger está disponible en:

```text
http://localhost:5004/swagger
```

## 6. Configurar y ejecutar React

Abrir otra terminal y entrar a la carpeta del frontend:

```powershell
cd .\Frontend\sistema-mudanzas
```

Instalar las dependencias:

```powershell
npm install
```

La aplicación utiliza por defecto la API en `http://localhost:5004/api`.

Si se necesita cambiar la dirección de la API, crear un archivo `.env` en `Frontend/sistema-mudanzas` tomando como referencia `.env.example`:

```env
VITE_API_URL=http://localhost:5004/api
```

Iniciar el frontend:

```powershell
npm run dev
```

Abrir en el navegador:

```text
http://localhost:5173
```

Para generar la versión de producción:

```powershell
npm run build
```

Los archivos compilados se generan en la carpeta `dist`.

---

# Endpoints principales

La API utiliza el prefijo:

```text
http://localhost:5004/api
```

## Clientes — `/Clientes`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/Clientes` | Listar clientes |
| GET | `/Clientes/{id}` | Consultar un cliente |
| POST | `/Clientes` | Registrar un cliente |
| PUT | `/Clientes/{id}` | Actualizar un cliente |
| DELETE | `/Clientes/{id}` | Eliminar un cliente |

## Vehículos — `/Vehiculos`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/Vehiculos` | Listar vehículos |
| GET | `/Vehiculos/{id}` | Consultar un vehículo |
| POST | `/Vehiculos` | Registrar un vehículo |
| PUT | `/Vehiculos/{id}` | Actualizar un vehículo |
| DELETE | `/Vehiculos/{id}` | Eliminar un vehículo |
| GET | `/Vehiculos/disponibles` | Listar vehículos disponibles |
| GET | `/Vehiculos/fuera-de-servicio` | Listar vehículos fuera de servicio |

## Empleados — `/Empleados`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/Empleados` | Listar empleados |
| GET | `/Empleados/{id}` | Consultar un empleado |
| POST | `/Empleados` | Registrar un empleado |
| PUT | `/Empleados/{id}` | Actualizar un empleado |
| DELETE | `/Empleados/{id}` | Eliminar un empleado |

## Mudanzas — `/Mudanzas`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/Mudanzas` | Listar mudanzas |
| GET | `/Mudanzas/{id}` | Consultar una mudanza |
| POST | `/Mudanzas` | Registrar una mudanza |
| PUT | `/Mudanzas/{id}` | Actualizar una mudanza |
| PUT | `/Mudanzas/{id}/estado/{estado}` | Cambiar el estado |
| PUT | `/Mudanzas/{id}/cancelar` | Cancelar una mudanza |

## Asignaciones — `/Asignaciones`

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/Asignaciones` | Asignar empleados a una mudanza |
| GET | `/Asignaciones/mudanza/{mudanzaId}` | Consultar empleados de una mudanza |
| GET | `/Asignaciones/empleado/{empleadoId}` | Consultar mudanzas de un empleado |
| DELETE | `/Asignaciones/{mudanzaId}/{empleadoId}` | Eliminar una asignación |

Los endpoints pueden probarse desde Swagger mientras el backend se encuentre ejecutándose en ambiente de desarrollo.

---

# Reglas y validaciones

El backend contiene validaciones para proteger la información y evitar operaciones inconsistentes. Entre las reglas implementadas se encuentran:

- Los campos obligatorios deben contener información.
- El correo electrónico de clientes y empleados debe tener un formato básico válido.
- No se permite registrar matrículas repetidas.
- No se permite registrar correos electrónicos duplicados para empleados.
- La capacidad de carga del vehículo debe ser mayor que cero.
- El costo de una mudanza no puede ser negativo.
- La fecha de servicio debe ser futura al registrar o editar una mudanza.
- El cliente y el vehículo seleccionados deben existir.
- El vehículo debe estar disponible para programar una mudanza.
- Se comprueba que el vehículo no tenga otra mudanza en el mismo intervalo estimado de cuatro horas.
- No se pueden asignar empleados inactivos.
- No se permite repetir un empleado en una misma asignación.
- Se comprueba la disponibilidad de los empleados según sus mudanzas asignadas.
- No se pueden modificar mudanzas completadas o canceladas.
- No se pueden eliminar clientes o vehículos relacionados con mudanzas ni empleados con asignaciones registradas.

Los teléfonos se almacenan como texto (`string`) para conservar posibles ceros iniciales. La validación de diez dígitos debe aplicarse tanto en el frontend como en el backend.

---

# Pruebas

Se recomienda realizar las siguientes comprobaciones:

1. Registrar, consultar, editar y eliminar clientes.
2. Registrar vehículos y modificar su estado.
3. Registrar empleados y cambiar su estado.
4. Crear una mudanza utilizando un cliente y un vehículo disponible.
5. Intentar registrar una mudanza con costo negativo o fecha pasada.
6. Intentar utilizar un vehículo fuera de servicio.
7. Intentar programar dos mudanzas con el mismo vehículo en horarios que se superpongan.
8. Asignar empleados a una mudanza.
9. Intentar asignar un empleado inactivo o que ya esté ocupado en ese horario.
10. Cambiar el estado de una mudanza y comprobar las restricciones para servicios completados o cancelados.
11. Verificar que React refleje los cambios guardados en SQL Server.

---

# Consideraciones

- El frontend y el backend se ejecutan por separado; ambos deben estar activos para utilizar la aplicación React.
- La cadena de conexión de `appsettings.json` debe coincidir con la instancia local de SQL Server.
- La política CORS del backend permite el origen `http://localhost:5173`, que corresponde al servidor de desarrollo de Vite.
- Swagger se habilita en ambiente `Development`.
- El proyecto es una aplicación académica. Actualmente no incorpora autenticación de usuarios ni administración de roles.
- No se incluyen las carpetas generadas `bin`, `obj`, `node_modules` ni la carpeta `dist`; se generan localmente al restaurar, ejecutar o compilar el proyecto.

---

## Información del proyecto

**Proyecto:** Sistema de Gestión de Mudanzas  
**Rama de trabajo:** `Entrega-Proyecto-Final`
**Estudiante:** Jose Daniel Di Valerio Colmenarez
**Matricula:** 2025-1887