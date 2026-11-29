<?php

declare(strict_types=1);

namespace App\controllers;

use App\Models\Administrador as AdministradorModel;
use App\Models\User;
use Illuminate\Database\QueryException;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class Administrador {
    public function __construct(private ContainerInterface $container)  {  }

    public function read(Request $request, Response $response, array $args): Response
    {
        $this->container->get('eloquent');
        if (!isset($args['id'])) {
            return $this->json($response, ['data' => $this->consulta()->get()->toArray()], 200);
        }

        $admin = $this->consulta()->where('administradores.id', $args['id'])->first();
        if ($admin === null) {
            return $this->json($response, ['error' => 'Administrador no encontrado.'], 404);
        }
        return $this->json($response, ['data' => $admin->toArray()], 200);
    }

    public function filter(Request $request, Response $response, array $args): Response
    {
        $this->container->get('eloquent');
        $offset = filter_var($args['offset'] ?? 0, FILTER_VALIDATE_INT);
        $limit = filter_var($args['limit'] ?? 20, FILTER_VALIDATE_INT);

        if ($offset === false || $offset < 0 || $limit === false || $limit < 1 || $limit > 100) {
            return $this->json($response,
                ['error' => 'El offset debe ser mayor o igual a 0 y el límite debe estar entre 1 y 100'], 422);
        }

        $query = $this->consulta();
        $nombre = trim((string) ($request->getQueryParams()['nombre'] ?? ''));
        if ($nombre !== '') {
            $query->where('administradores.nombre_completo', 'like', "%{$nombre}%");
        }

        $total = (clone $query)->count('administradores.id');
        $data = $query->orderBy('administradores.nombre_completo')
            ->offset($offset)->limit($limit)->get()->toArray();

        return $this->json($response, [
            'data' => $data,
            'pagination' => ['offset' => $offset, 'limit' => $limit, 'total' => $total],
        ], 200);
    }

    public function create(Request $request, Response $response, array $args): Response
    {
        $eloquent = $this->container->get('eloquent');
        $data = (array) $request->getParsedBody();
        $nombre = trim((string) ($data['nombre_completo'] ?? ''));
        $username = trim((string) ($data['username'] ?? ''));
        $password = (string) ($data['password'] ?? '');

        if ($nombre === '' || $username === '' || mb_strlen($password) < 8) {
            return $this->json($response, ['error' => 'Datos incompletos o inválidos.'], 422);
        }

        $rolId = $eloquent->table('roles')->where('nombre', 'Administrador')->value('id');

        try {
            $admin = $eloquent->connection()->transaction(
                static function () use ($nombre, $username, $password, $rolId): AdministradorModel {
                    $usuario = User::create([
                        'username' => $username,
                        'password' => password_hash($password, PASSWORD_DEFAULT),
                        'rol_id' => $rolId,
                        'activo' => true,
                    ]);
                    return AdministradorModel::create([
                        'usuario_id' => $usuario->id,
                        'nombre_completo' => $nombre,
                    ]);
                }
            );
        } catch (QueryException $exception) {
            return $this->errorDuplicado($response, $exception);
        }

        return $this->json($response, ['data' => $admin->toArray()], 201);
    }

    public function update(Request $request, Response $response, array $args): Response
    {
        $eloquent = $this->container->get('eloquent');
        $admin = AdministradorModel::find($args['id']);
        if ($admin === null) {
            return $this->json($response, ['error' => 'Administrador no encontrado.'], 404);
        }

        $data = (array) $request->getParsedBody();
        $nombre = trim((string) ($data['nombre_completo'] ?? $admin->nombre_completo));
        $username = trim((string) ($data['username'] ?? ''));

        try {
            $eloquent->connection()->transaction(static function () use ($admin, $nombre, $username): void {
                $admin->update(['nombre_completo' => $nombre]);
                if ($username !== '') {
                    User::find($admin->usuario_id)?->update(['username' => $username]);
                }
            });
        } catch (QueryException $exception) {
            return $this->errorDuplicado($response, $exception);
        }

        return $this->json($response, ['data' => $admin->toArray()], 200);
    }

    public function delete(Request $request, Response $response, array $args): Response
    {
        $eloquent = $this->container->get('eloquent');
        $admin = AdministradorModel::find($args['id']);
        if ($admin === null) {
            return $this->json($response, ['error' => 'Administrador no encontrado.'], 404);
        }

        $eloquent->connection()->transaction(static function () use ($admin): void {
            $usuarioId = $admin->usuario_id;
            $admin->delete();
            User::find($usuarioId)?->delete();
        });

        return $this->json($response, ['message' => 'Administrador eliminado.'], 200);
    }

    private function consulta()
    {
        return AdministradorModel::query()
            ->select(['administradores.id', 'administradores.usuario_id',
                'administradores.nombre_completo', 'usuarios.username'])
            ->join('usuarios', 'administradores.usuario_id', '=', 'usuarios.id');
    }

    private function errorDuplicado(Response $response, QueryException $exception): Response
    {
        if ((int) ($exception->errorInfo[1] ?? 0) !== 1062) {
            throw $exception;
        }
        return $this->json($response, ['error' => 'El nombre de usuario ya está registrado.'], 409);
    }

    private function json(Response $response, array $payload, int $status): Response
    {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
        return $response
            ->withHeader('Content-Type', 'application/json; charset=utf-8')
            ->withStatus($status);
    }
}