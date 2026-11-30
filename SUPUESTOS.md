# Supuestos

## Usuarios de prueba (contraseña: Prueba1234)
- admin (Administrador)
- medico (Médico)
- paciente, paciente2 (Paciente)

## Decisiones
- Las fechas pasadas se calculan con la hora de Costa Rica (America/Costa_Rica).
- El equivalente en Data de GET /api/citas/mis-citas es GET /api/citas/usuario/{id}.
- El admin puede pasar una cita a Completada o Cancelada; el médico solo a Completada.
- El usuario de un administrador usa de 4 a 50 minúsculas o números (el admin inicial tiene 5 caracteres). 
- La contraseña no se cambia al modificar, corresponde a RF-05.
- Un paciente con citas programadas no se puede eliminar. Si no tiene, se eliminan también sus citas completadas y canceladas.
- Al modificar un paciente no se cambian el usuario ni la contraseña.
- La contraseña nueva o temporal tiene de 8 a 64 caracteres.
- El admin no puede resetear su propia contraseña; debe usar la opción de cambiarla.
- En Data, el cambio de contraseña es PATCH /api/usuarios/password/{id}; Business toma el id del token.