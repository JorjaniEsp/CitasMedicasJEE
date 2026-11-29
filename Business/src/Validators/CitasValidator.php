<?php

declare(strict_types=1);

namespace App\Validators;

final class CitasValidator
{
    public function validateId(mixed $id, string $field = 'id'): array
    {
        $validatedId = filter_var($id, FILTER_VALIDATE_INT);
        if ($validatedId === false || $validatedId < 1) {
            return [$field => 'Debe ser un entero positivo.'];
        }

        return [];
    }

    public function validateCreate(array $data): array
    {
        $errors = [];
        $allowedFields = ['paciente_id', 'medico_id', 'fecha_hora', 'motivo'];

        foreach (array_diff(array_keys($data), $allowedFields) as $field) {
            $errors[$field] = 'Este campo no se puede enviar al crear una cita.';
        }

        foreach (['paciente_id', 'medico_id'] as $field) {
            $validatedId = filter_var($data[$field] ?? null, FILTER_VALIDATE_INT);
            if ($validatedId === false || $validatedId < 1) {
                $errors[$field] = 'Debe ser un entero positivo.';
            }
        }

        if (!$this->isValidDateTime($data['fecha_hora'] ?? null)) {
            $errors['fecha_hora'] = 'Debe tener el formato Y-m-d H:i:s.';
        } elseif ($this->esFechaPasada($data['fecha_hora'])){
            $errors['fecha_hora'] = 'La fecha y hora no pueden estar en el pasado.';
        }

        if (array_key_exists('motivo', $data) && $data['motivo'] !== null && !is_string($data['motivo'])) {
            $errors['motivo'] = 'El motivo debe ser texto o null.';
        } elseif( is_string($data['motivo'] ?? null) && mb_strlen($data['motivo']) > 500 ) {
            $errors['motivo'] = 'El motivo no puede superar los 500 caracteres.';
        }

        return $errors;
    }

    public function validateUpdate(array $data): array
    {
        $allowedFields = ['paciente_id', 'medico_id', 'fecha_hora', 'motivo'];
        $errors = [];

        foreach (array_diff(array_keys($data), $allowedFields) as $field) {
            $errors[$field] = 'Este campo no se puede actualizar en una cita.';
        }

        if (array_intersect(array_keys($data), $allowedFields) === []) {
            $errors['body'] = 'Debe indicar al menos un campo válido para actualizar.';
        }

        foreach (['paciente_id', 'medico_id'] as $field) {
            if (!array_key_exists($field, $data)) {
                continue;
            }

            $validatedId = filter_var($data[$field], FILTER_VALIDATE_INT);
            if ($validatedId === false || $validatedId < 1) {
                $errors[$field] = 'Debe ser un entero positivo.';
            }
        }

        if (array_key_exists('fecha_hora', $data) && !$this->isValidDateTime($data['fecha_hora'])) {
            $errors['fecha_hora'] = 'Debe tener el formato Y-m-d H:i:s.';
        } elseif (array_key_exists('fecha_hora', $data) && $this->esFechaPasada($data['fecha_hora'])) {
            $errors['fecha_hora'] = 'La fecha y hora no pueden estar en el pasado.';
        }

        if (array_key_exists('motivo', $data) && $data['motivo'] !== null && !is_string($data['motivo'])) {
            $errors['motivo'] = 'El motivo debe ser texto o null.';
        } elseif( is_string($data['motivo'] ?? null) && mb_strlen($data['motivo']) > 500 ) {
            $errors['motivo'] = 'El motivo no puede superar los 500 caracteres.';
        }

        return $errors;
    }

    public function validateEstado(array $data): array {
        if (!in_array($data['estado'] ?? null, ['Completada', 'Cancelada'], true)) {
            return ['estado' => 'El estado debe ser Completada o Cancelada.'];
        }
        return [];
    }

    public function validateFilters(array $params): array {
        $errors = [];

        $estado = $params['estado'] ?? '';
        if ($estado !== '' && !in_array($estado, ['Programada', 'Completada', 'Cancelada'], true)) {
            $errors['estado'] = 'El estado no es válido.';
        }

        foreach (['medico_id', 'paciente_id'] as $field) {
            if (($params[$field] ?? '') !== '') {
                $errors += $this->validateId($params[$field], $field);
            }
        }

        foreach (['fecha_desde', 'fecha_hasta'] as $field) {
            $value = $params[$field] ?? '';
            if ($value === '') {
                continue;
            }
            $date = is_string($value) ? \DateTimeImmutable::createFromFormat('!Y-m-d', $value) : false;
            if ($date === false || $date->format('Y-m-d') !== $value) {
                $errors[$field] = 'Debe tener el formato Y-m-d.';
            }
        }

        return $errors;
    }

    private function esFechaPasada(string $valor): bool {
        $zona = new \DateTimeZone('America/Costa_Rica');
        $ahora = new \DateTimeImmutable('now', $zona);
        $fecha = \DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', trim($valor), $zona);
        return $fecha < $ahora;
    }

    private function isValidDateTime(mixed $value): bool
    {
        if (!is_string($value)) {
            return false;
        }

        $dateTime = trim($value);
        $parsedDateTime = \DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', $dateTime);
        $dateErrors = \DateTimeImmutable::getLastErrors();

        return $parsedDateTime !== false
            && ($dateErrors === false || ($dateErrors['warning_count'] === 0 && $dateErrors['error_count'] === 0))
            && $parsedDateTime->format('Y-m-d H:i:s') === $dateTime;
    }

    public function validateCancelacion(string $fechaHora, int $horasMinimas): array {
        $zona = new \DateTimeZone('America/Costa_Rica');
        $limite = (new \DateTimeImmutable('now', $zona))->modify("+{$horasMinimas} hours");
        if (new \DateTimeImmutable($fechaHora, $zona) < $limite) {
            return ['fecha_hora' => "Solo puede cancelar con al menos {$horasMinimas} horas de anticipación."];
        }
        return [];
    }
}