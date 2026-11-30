<div align="center">

# 🏥 CitasMedicas

**Sistema para administrar las citas de un centro médico**

![PHP](https://img.shields.io/badge/PHP-8.5-777BB4?logo=php&logoColor=white)
![Slim](https://img.shields.io/badge/Slim-4-719E40)
![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-9.7-4479A1?logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

Examen práctico · Desarrollo de Aplicaciones IV · UCR · II ciclo 2026

</div>

---

##  Arquitectura

```mermaid
flowchart LR
    P["Presentation<br/>Angular · :4200"] --> B["Business<br/>Slim 4 + JWT · :9090"]
    B --> D["Data<br/>Slim 4 + Eloquent · :8080"]
    D --> M[("MySQL · :3307")]
```

##  Funciones por rol

| Rol | Puede hacer |
|---|---|
| **Administrador** | Gestionar citas, médicos, pacientes y administrativos, y restablecer contraseñas |
| **Médico** | Ver sus citas y marcarlas como atendidas |
| **Paciente** | Ver sus citas y cancelarlas con la anticipación mínima |
| **Todos** | Cambiar su propia contraseña |

## Puesta en marcha

### Requisitos
- Docker Desktop
- Node.js compatible con Angular 22
- pnpm

### 1. Configuración
Desde la raíz del proyecto (PowerShell):

```powershell
Copy-Item db_password.example.txt db_password.txt
Copy-Item Data/.env.example Data/.env
Copy-Item Business/.env.example Business/.env
```

> [!IMPORTANT]
> La contraseña de `db_password.txt` debe ser igual a `DB_PASSW` en `Data/.env`.
> En `Business/.env`, `KEY` y `KEY_REF` deben tener al menos 32 caracteres.

### 2. Backend

```powershell
docker compose up -d --build
```

La primera vez, MySQL tarda un momento en crear la base con `db_dump/scripts.sql`.

### 3. Frontend

```powershell
cd Presentation
pnpm install
pnpm start
```

Abrir **http://localhost:4200**

## Usuarios de prueba

Los usuarios y contraseñas están en [SUPUESTOS.md](SUPUESTOS.md).

## Variables de entorno

| Variable (`Business/.env`) | Descripción |
|---|---|
| `CITAS_HORAS_MIN_CANCELACION` | Horas mínimas de anticipación para que un paciente cancele (por defecto 24) |

Después de cambiar un `.env`, ejecutar `docker compose up -d --build`.

## Pruebas

```powershell
docker exec web_negocio vendor/bin/phpunit
```

## Recrear la base de datos

`scripts.sql` solo se ejecuta cuando la base no existe.

> [!WARNING]
> Estos comandos **borran todos los datos locales**.

```powershell
docker compose down
Remove-Item -Recurse -Force .\mysql
docker compose up -d
```