<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use App\Validators\PasswordValidator;
use GuzzleHttp\Exception\ConnectException;
use GuzzleHttp\Exception\RequestException;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Usuario
{
    public function __construct(private ContainerInterface $container) {}

    public function changePassword(Request $request, Response $response, array $args): Response
    {
        $body = (array) $request->getParsedBody();
        $errors = (new PasswordValidator())->validateCambio($body);
        if ($errors !== []) {
            return $this->json($response, ['errors' => $errors], 422);
        }

        // El usuario sale del token, nunca de lo que envía el cliente
        $id = (int) $request->getAttribute('token')['sub'];

        return $this->enviar($response, "usuarios/password/{$id}", [
            'password_actual' => $body['password_actual'],
            'password_nueva' => $body['password_nueva'],
        ]);
    }

    public function resetPassword(Request $request, Response $response, array $args): Response
    {
        $id = (int) $args['id'];
        if ($id === (int) $request->getAttribute('token')['sub']) {
            return $this->json($response, ['error' => 'Para su propia contraseña use la opción de cambiarla.'], 403);
        }

        $body = (array) $request->getParsedBody();
        $errors = (new PasswordValidator())->validateReset($body);
        if ($errors !== []) {
            return $this->json($response, ['errors' => $errors], 422);
        }

        return $this->enviar($response, "usuarios/reset-password/{$id}", [
            'password_temporal' => $body['password_temporal'],
        ]);
    }

    private function enviar(Response $response, string $path, array $payload): Response
    {
        try {
            $upstream = $this->container->get(DataService::class)
                ->patch($path, json_encode($payload, JSON_THROW_ON_ERROR));
        } catch (ConnectException | RequestException) {
            return $this->json($response, ['error' => 'No se pudo consultar el servicio de datos.'], 502);
        }

        $response->getBody()->write((string) $upstream->getBody());
        return $response
            ->withHeader('Content-Type', 'application/json; charset=utf-8')
            ->withStatus($upstream->getStatusCode());
    }

    private function json(Response $response, array $payload, int $status): Response
    {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
        return $response
            ->withHeader('Content-Type', 'application/json; charset=utf-8')
            ->withStatus($status);
    }
}