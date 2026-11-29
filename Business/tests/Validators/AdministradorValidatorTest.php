<?php
declare(strict_types=1);

namespace App\Tests\Validators;

use App\Validators\AdministradorValidator;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class AdministradorValidatorTest extends TestCase
{
    private AdministradorValidator $validator;

    protected function setUp(): void
    {
        $this->validator = new AdministradorValidator();
    }

    public function testAcceptsAValidAdministrator(): void
    {
        self::assertSame([], $this->validator->validate($this->validAdmin()));
    }

    public function testPasswordIsNotRequiredOnUpdate(): void
    {
        $admin = $this->validAdmin();
        unset($admin['password']);

        self::assertSame([], $this->validator->validate($admin, false));
    }

    #[DataProvider('invalidFieldProvider')]
    public function testRejectsInvalidFields(string $field, mixed $value): void
    {
        $admin = $this->validAdmin();
        $admin[$field] = $value;

        self::assertArrayHasKey($field, $this->validator->validate($admin));
    }

    public static function invalidFieldProvider(): array
    {
        return [
            'blank name' => ['nombre_completo', '   '],
            'missing username' => ['username', ''],
            'username with spaces' => ['username', 'admin dos'],
            'short password' => ['password', 'Clave12'],
        ];
    }

    private function validAdmin(): array
    {
        return ['nombre_completo' => 'Ana Mora Solís', 'username' => 'anamora', 'password' => 'Prueba1234'];
    }
}