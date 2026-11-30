<?php

declare(strict_types=1);

namespace App\Validators;

use Respect\Validation\ValidatorBuilder as v;

final class PasswordValidator
{
    public function validateCambio(array $data): array
    {
        $errores = [];
        $actual = $data['password_actual'] ?? null;
        $nueva = $data['password_nueva'] ?? null;

        if (v::stringType()->notBlank()->validate($actual)->hasFailed()) {
            $errores['password_actual'] = 'La contraseña actual es obligatoria.';
        }
        if (!$this->esValida($nueva)) {
            $errores['password_nueva'] = 'La contraseña nueva debe tener de 8 a 64 caracteres.';
        } elseif ($nueva === $actual) {
            $errores['password_nueva'] = 'La contraseña nueva debe ser distinta de la actual.';
        }
        if (($data['password_confirmacion'] ?? null) !== $nueva) {
            $errores['password_confirmacion'] = 'La confirmación no coincide con la contraseña nueva.';
        }

        return $errores;
    }

    public function validateReset(array $data): array
    {
        return $this->esValida($data['password_temporal'] ?? null)
            ? []
            : ['password_temporal' => 'La contraseña temporal debe tener de 8 a 64 caracteres.'];
    }

    private function esValida(mixed $password): bool
    {
        return !v::stringType()->notBlank()->length(v::between(8, 64))->validate($password)->hasFailed();
    }
}