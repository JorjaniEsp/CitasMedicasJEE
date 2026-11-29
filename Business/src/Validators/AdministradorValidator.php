<?php

declare(strict_types=1);

namespace App\Validators;

use Respect\Validation\ValidatorBuilder as v;

final class AdministradorValidator
{
    public function validate(array $data, bool $esNuevo = true): array
    {
        $reglas = [
            'nombre_completo' => [
                v::stringType()->notBlank()->length(v::between(3, 150)),
                'El nombre completo es obligatorio (de 3 a 150 caracteres).',
            ],
            'username' => [
                v::stringType()->regex('/^[a-z0-9]{4,50}$/'),
                'El usuario es obligatorio: de 4 a 50 letras minúsculas o números.',
            ],
        ];
        if ($esNuevo) {
            $reglas['password'] = [
                v::stringType()->notBlank()->length(v::between(8, 64)),
                'La contraseña debe tener al menos 8 caracteres.',
            ];
        }

        $errores = [];
        foreach ($reglas as $campo => [$regla, $mensaje]) {
            if ($regla->validate($data[$campo] ?? null)->hasFailed()) {
                $errores[$campo] = $mensaje;
            }
        }

        return $errores;
    }
}