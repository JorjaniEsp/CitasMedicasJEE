# Supuestos

## Usuarios de prueba (contraseña: Prueba1234)
- admin (Administrador)
- medico (Médico)
- paciente, paciente2 (Paciente)

## Decisiones
- Las fechas pasadas se calculan con la hora de Costa Rica (America/Costa_Rica).
- El equivalente en Data de GET /api/citas/mis-citas es GET /api/citas/usuario/{id}.
- El admin puede pasar una cita a Completada o Cancelada; el médico solo a Completada.