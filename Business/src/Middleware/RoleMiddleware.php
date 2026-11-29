<?php

declare(strict_types=1);

namespace App\Middleware;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface;

final class RoleMiddleware implements MiddlewareInterface {
    public function __construct(private array $rolesPermitidos) { }

    public function process(Request $request, RequestHandlerInterface $handler): Response {
        $token = $request->getAttribute('token');
        $rol = (int) ($token['rol_id'] ?? 0);
        if( !in_array($rol,$this->rolesPermitidos, true) ){
            $response = new \Slim\Psr7\Response(403);
            $response->getBody()
                ->write(json_encode(['error' => 'No tiene permiso para esta operación.'],JSON_UNESCAPED_UNICODE));
            return $response->withHeader('Content-Type', 'application/json; charset=utf-8');
        }
        return $handler->handle($request);
    }
}