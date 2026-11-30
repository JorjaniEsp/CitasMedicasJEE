<?php

declare(strict_types=1);

namespace App\controllers;

use App\Models\User;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Usuario
{
    public function __construct(private ContainerInterface $container) {}

    public function changePassword(Request $request, Response $response, array $args): Response
    {
        $this->container->get('eloquent');
        $body = (array) $request->getParsedBody();
        $user = User::find((int) $args['id']);

        if ($user === null) {
            return $this->json($response, ['error' => 'Usuario no encontrado.'], 404);
        }
        if (!password_verify((string) ($body['password_actual'] ?? ''), $user->password)) {
            return $this->json($response, ['errors' => ['password_actual' => 'La contraseña actual no es correcta.']], 422);
        }

        return $this->guardar($response, $user, (string) ($body['password_nueva'] ?? ''));
    }

    public function resetPassword(Request $request, Response $response, array $args): Response
    {
        $this->container->get('eloquent');
        $body = (array) $request->getParsedBody();
        $user = User::find((int) $args['id']);

        if ($user === null) {
            return $this->json($response, ['error' => 'Usuario no encontrado.'], 404);
        }

        return $this->guardar($response, $user, (string) ($body['password_temporal'] ?? ''));
    }

    private function guardar(Response $response, User $user, string $password): Response
    {
        if (mb_strlen($password) < 8) {
            return $this->json($response, ['error' => 'La contraseña debe tener al menos 8 caracteres.'], 422);
        }
        $user->password = password_hash($password, PASSWORD_DEFAULT);
        $user->save();

        return $this->json($response, ['message' => 'Contraseña actualizada.'], 200);
    }

    private function json(Response $response, array $payload, int $status): Response
    {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
        return $response
            ->withHeader('Content-Type', 'application/json; charset=utf-8')
            ->withStatus($status);
    }
}