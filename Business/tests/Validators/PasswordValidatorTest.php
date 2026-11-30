<?php

declare(strict_types=1);

namespace App\Tests\Validators;

use App\Validators\PasswordValidator;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class PasswordValidatorTest extends TestCase
{
    private PasswordValidator $validator;

    protected function setUp(): void
    {
        $this->validator = new PasswordValidator();
    }

    public function testAcceptsAValidChange(): void
    {
        self::assertSame([], $this->validator->validateCambio($this->validChange()));
    }

    #[DataProvider('invalidFieldProvider')]
    public function testRejectsInvalidFields(string $field, mixed $value): void
    {
        $change = $this->validChange();
        $change[$field] = $value;

        self::assertArrayHasKey($field, $this->validator->validateCambio($change));
    }

    public static function invalidFieldProvider(): array
    {
        return [
            'missing current password' => ['password_actual', ''],
            'short new password' => ['password_nueva', 'Corta12'],
            'new password equal to current' => ['password_nueva', 'Prueba1234'],
            'confirmation mismatch' => ['password_confirmacion', 'OtraClave99'],
        ];
    }

    public function testAcceptsAValidTemporaryPassword(): void
    {
        self::assertSame([], $this->validator->validateReset(['password_temporal' => 'Temporal2026']));
    }

    public function testRejectsAShortTemporaryPassword(): void
    {
        self::assertArrayHasKey('password_temporal', $this->validator->validateReset(['password_temporal' => 'abc']));
    }

    private function validChange(): array
    {
        return [
            'password_actual' => 'Prueba1234',
            'password_nueva' => 'NuevaClave2026',
            'password_confirmacion' => 'NuevaClave2026',
        ];
    }
}