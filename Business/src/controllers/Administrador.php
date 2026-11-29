<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use App\Validators\AdministradorValidator;
use GuzzleHttp\Exception\ConnectException;
use GuzzleHttp\Exception\RequestException;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Administrador
{
    public function __construct(private ContainerInterface $container) {}

    public function read(Request $request, Response $response, array $args): Response
    {
        $path = isset($args['id']) ? 'administradores/' . (int) $args['id'] : 'administradores';
        return $this->reenviar($response, fn (DataService $data) => $data->get($path));
    }

    public function filter(Request $request, Response $response, array $args): Response
    {
        $path = 'administradores/filter/' . rawurlencode($args['offset']) . '/' . rawurlencode($args['limit']);
        return $this->reenviar($response, fn (DataService $data) => $data->get($path, $request->getQueryParams()));
    }

    public function create(Request $request, Response $response, array $args): Response
    {
        $body = (array) $request->getParsedBody();
        $errors = (new AdministradorValidator())->validate($body);
        if ($errors !== []) {
            return $this->json($response, ['errors' => $errors], 422);
        }
        return $this->reenviar($response,
            fn (DataService $data) => $data->post('administradores', json_encode($body, JSON_THROW_ON_ERROR)));
    }

    public function update(Request $request, Response $response, array $args): Response
    {
        $body = (array) $request->getParsedBody();
        $errors = (new AdministradorValidator())->validate($body, false);
        if ($errors !== []) {
            return $this->json($response, ['errors' => $errors], 422);
        }
        return $this->reenviar($response, fn (DataService $data) =>
            $data->put('administradores/' . (int) $args['id'], json_encode($body, JSON_THROW_ON_ERROR)));
    }

    public function delete(Request $request, Response $response, array $args): Response
    {
        $path = 'administradores/' . (int) $args['id'];
        try {
            $service = $this->container->get(DataService::class);
            $consulta = $service->get($path);
            if ($consulta->getStatusCode() !== 200) {
                return $this->proxy($response, $consulta);
            }
            $admin = json_decode((string) $consulta->getBody(), true)['data'];
            if ((int) $admin['usuario_id'] === (int) $request->getAttribute('token')['sub']) {
                return $this->json($response, ['error' => 'No puede eliminarse a sí mismo.'], 403);
            }
            return $this->proxy($response, $service->delete($path));
        } catch (ConnectException | RequestException) {
            return $this->json($response, ['error' => 'No se pudo consultar el servicio de datos.'], 502);
        }
    }

    private function reenviar(Response $response, \Closure $peticion): Response
    {
        try {
            return $this->proxy($response, $peticion($this->container->get(DataService::class)));
        } catch (ConnectException | RequestException) {
            return $this->json($response, ['error' => 'No se pudo consultar el servicio de datos.'], 502);
        }
    }

    private function proxy(Response $response, Response $upstream): Response
    {
        $response->getBody()->write((string) $upstream->getBody());
        return $response
            ->withHeader('Content-Type', $upstream->getHeaderLine('Content-Type') ?: 'application/json; charset=utf-8')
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